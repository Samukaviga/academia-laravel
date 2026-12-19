<?php

namespace App\Support;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\AvaliacaoFisicaBloqueio;
use App\Models\AvaliacaoFisicaConfig;
use App\Models\AvaliacaoFisicaFaixa;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AvaliacaoFisicaAgenda
{
    public const DURACAO_PADRAO = 60;

    public const INTERVALO_PADRAO = 0;

    public const DURACAO_MIN = 15;

    public const DURACAO_MAX = 180;

    public const INTERVALO_MIN = 0;

    public const INTERVALO_MAX = 60;

    public const HORIZONTE_DIAS = 60;

    public const STATUS_AGENDADO = 'agendado';

    public const STATUS_CANCELADO = 'cancelado';

    private ?Collection $faixasCache = null;

    private ?Collection $bloqueiosCache = null;

    private ?Collection $agendamentosCache = null;

    /** @var list<string> */
    public const DIAS = [
        1 => 'Segunda',
        2 => 'Terça',
        3 => 'Quarta',
        4 => 'Quinta',
        5 => 'Sexta',
        6 => 'Sábado',
        7 => 'Domingo',
    ];

    public function duracao(): int
    {
        return $this->config()->duracao_minutos ?: self::DURACAO_PADRAO;
    }

    public function intervalo(): int
    {
        $intervalo = $this->config()->intervalo_minutos;

        return $intervalo === null ? self::INTERVALO_PADRAO : (int) $intervalo;
    }

    public function definirConfig(int $duracao, int $intervalo): void
    {
        $config = $this->config();
        $config->duracao_minutos = $duracao;
        $config->intervalo_minutos = $intervalo;
        $config->save();
    }

    public function hoje(): Carbon
    {
        return Carbon::today();
    }

    public function fimHorizonte(): Carbon
    {
        return $this->hoje()->copy()->addDays(self::HORIZONTE_DIAS);
    }

    public function dataConsulta(?string $data): Carbon
    {
        $hoje = $this->hoje();

        if (! is_string($data) || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $data)) {
            return $hoje;
        }

        try {
            $escolhida = Carbon::createFromFormat('Y-m-d', $data)->startOfDay();
        } catch (\Throwable) {
            return $hoje;
        }

        if ($escolhida->lt($hoje) || $escolhida->gt($this->fimHorizonte())) {
            return $hoje;
        }

        return $escolhida;
    }

    public function hora(mixed $valor): string
    {
        if ($valor instanceof Carbon) {
            return $valor->format('H:i');
        }

        $texto = substr((string) $valor, 0, 5);

        return preg_match('/^\d{2}:\d{2}$/', $texto) ? $texto : '';
    }

    public function minutos(string $hora): int
    {
        [$h, $m] = array_map('intval', explode(':', $hora));

        return ($h * 60) + $m;
    }

    public function horaDeMinutos(int $minutos): string
    {
        return sprintf('%02d:%02d', intdiv($minutos, 60), $minutos % 60);
    }

    public function horaBanco(string $hora): string
    {
        return $this->hora($hora).':00';
    }

    public function faixas(): array
    {
        return AvaliacaoFisicaFaixa::query()
            ->orderBy('dia_semana')
            ->orderBy('hora_inicio')
            ->get()
            ->map(fn (AvaliacaoFisicaFaixa $faixa) => [
                'id' => $faixa->id,
                'dia_semana' => (int) $faixa->dia_semana,
                'dia' => self::DIAS[(int) $faixa->dia_semana] ?? '',
                'hora_inicio' => $this->hora($faixa->hora_inicio),
                'hora_fim' => $this->hora($faixa->hora_fim),
            ])
            ->all();
    }

    public function faixaSobrepoe(int $diaSemana, string $inicio, string $fim, ?int $ignorarId = null): bool
    {
        $inicioMin = $this->minutos($inicio);
        $fimMin = $this->minutos($fim);

        return AvaliacaoFisicaFaixa::query()
            ->where('dia_semana', $diaSemana)
            ->when($ignorarId !== null, fn ($consulta) => $consulta->where('id', '!=', $ignorarId))
            ->get()
            ->contains(function (AvaliacaoFisicaFaixa $faixa) use ($inicioMin, $fimMin) {
                $outraInicio = $this->minutos($this->hora($faixa->hora_inicio));
                $outraFim = $this->minutos($this->hora($faixa->hora_fim));

                return $inicioMin < $outraFim && $outraInicio < $fimMin;
            });
    }

    public function bloqueios(): array
    {
        return AvaliacaoFisicaBloqueio::query()
            ->whereDate('data', '>=', $this->hoje()->toDateString())
            ->orderBy('data')
            ->orderBy('hora_inicio')
            ->get()
            ->map(fn (AvaliacaoFisicaBloqueio $bloqueio) => $this->bloqueioParaTela($bloqueio))
            ->all();
    }

    public function bloqueioParaTela(AvaliacaoFisicaBloqueio $bloqueio): array
    {
        $diaInteiro = $bloqueio->diaInteiro();

        return [
            'id' => $bloqueio->id,
            'data' => $bloqueio->data->toDateString(),
            'data_exibicao' => $bloqueio->data->format('d/m/Y'),
            'dia_inteiro' => $diaInteiro,
            'hora_inicio' => $diaInteiro ? null : $this->hora($bloqueio->hora_inicio),
            'hora_fim' => $diaInteiro ? null : $this->hora($bloqueio->hora_fim),
            'motivo' => $bloqueio->motivo ?: '—',
        ];
    }

    public function slotsDoDia(Carbon $data): array
    {
        $gerados = $this->horariosGerados($data);
        $agendamentos = $this->agendamentosDoDia($data);
        $bloqueios = $this->bloqueiosDoDia($data);
        $vistos = [];
        $slots = [];

        foreach ($gerados as $horario) {
            $chave = $horario['hora_inicio'];
            $vistos[$chave] = true;
            $slots[] = $this->montarSlot($data, $horario['hora_inicio'], $horario['hora_fim'], $agendamentos, $bloqueios, true);
        }

        foreach ($agendamentos as $agendamento) {
            $inicio = $this->hora($agendamento->hora_inicio);

            if (isset($vistos[$inicio])) {
                continue;
            }

            $slots[] = $this->montarSlot(
                $data,
                $inicio,
                $this->hora($agendamento->hora_fim),
                $agendamentos,
                $bloqueios,
                false,
            );
        }

        usort($slots, fn (array $a, array $b) => strcmp($a['hora_inicio'], $b['hora_inicio']));

        return $slots;
    }

    public function livresDoDia(Carbon $data): array
    {
        return array_values(array_filter(
            $this->slotsDoDia($data),
            fn (array $slot) => $slot['estado'] === 'disponivel',
        ));
    }

    /**
     * @return list<string>
     */
    public function datasComAgendamento(): array
    {
        return AvaliacaoFisicaAgendamento::query()
            ->where('status', self::STATUS_AGENDADO)
            ->whereDate('data', '>=', $this->hoje()->toDateString())
            ->whereDate('data', '<=', $this->fimHorizonte()->toDateString())
            ->orderBy('data')
            ->get(['data'])
            ->map(fn (AvaliacaoFisicaAgendamento $agendamento) => $agendamento->data->toDateString())
            ->unique()
            ->values()
            ->all();
    }

    public function livresHorizonte(): array
    {
        $this->carregarHorizonte();

        $livres = [];
        $cursor = $this->hoje()->copy();
        $fim = $this->fimHorizonte();

        while ($cursor->lte($fim)) {
            foreach ($this->livresDoDia($cursor) as $slot) {
                $livres[] = [
                    'data' => $cursor->toDateString(),
                    'hora_inicio' => $slot['hora_inicio'],
                    'hora_fim' => $slot['hora_fim'],
                ];
            }

            $cursor->addDay();
        }

        return $livres;
    }

    public function alunosAtivos(): array
    {
        return User::query()
            ->where('tipo_usuario', 0)
            ->where('ativo', 1)
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (User $aluno) => [
                'id' => $aluno->id,
                'nome' => $aluno->name,
            ])
            ->all();
    }

    public function agendamentoFuturo(User $aluno): ?array
    {
        $agendamento = $this->consultaFuturo($aluno->id)->first();

        return $agendamento ? $this->agendamentoParaTela($agendamento) : null;
    }

    public function agendamentoParaTela(AvaliacaoFisicaAgendamento $agendamento): array
    {
        $agendamento->loadMissing('aluno');

        return [
            'id' => $agendamento->id,
            'aluno_id' => $agendamento->aluno_id,
            'aluno' => $agendamento->aluno?->name ?? '—',
            'data' => $agendamento->data->toDateString(),
            'data_exibicao' => $agendamento->data->format('d/m/Y'),
            'hora_inicio' => $this->hora($agendamento->hora_inicio),
            'hora_fim' => $this->hora($agendamento->hora_fim),
            'status' => $agendamento->status,
            'marcado_por' => $agendamento->marcado_por,
        ];
    }

    public function marcar(User $aluno, string $data, string $horaInicio, string $marcadoPor): AvaliacaoFisicaAgendamento
    {
        return DB::transaction(function () use ($aluno, $data, $horaInicio, $marcadoPor) {
            $this->garantirAlunoPodeAgendar($aluno);
            $this->garantirSemFuturo($aluno);
            $slot = $this->garantirSlotLivre($data, $horaInicio);

            return AvaliacaoFisicaAgendamento::query()->create([
                'aluno_id' => $aluno->id,
                'data' => $data,
                'hora_inicio' => $this->horaBanco($slot['hora_inicio']),
                'hora_fim' => $this->horaBanco($slot['hora_fim']),
                'status' => self::STATUS_AGENDADO,
                'marcado_por' => $marcadoPor,
            ]);
        });
    }

    public function cancelar(AvaliacaoFisicaAgendamento $agendamento): void
    {
        DB::transaction(function () use ($agendamento) {
            $atual = AvaliacaoFisicaAgendamento::query()->lockForUpdate()->findOrFail($agendamento->id);

            if ($atual->status !== self::STATUS_AGENDADO || $this->jaComecou($atual->data->toDateString(), $this->hora($atual->hora_inicio))) {
                throw ValidationException::withMessages([
                    'agendamento' => 'Esta avaliação não pode ser cancelada.',
                ]);
            }

            $atual->status = self::STATUS_CANCELADO;
            $atual->save();
        });
    }

    public function reagendar(AvaliacaoFisicaAgendamento $agendamento, string $data, string $horaInicio): void
    {
        DB::transaction(function () use ($agendamento, $data, $horaInicio) {
            $atual = AvaliacaoFisicaAgendamento::query()->lockForUpdate()->findOrFail($agendamento->id);

            if ($atual->status !== self::STATUS_AGENDADO || $this->jaComecou($atual->data->toDateString(), $this->hora($atual->hora_inicio))) {
                throw ValidationException::withMessages([
                    'agendamento' => 'Esta avaliação não pode ser reagendada.',
                ]);
            }

            $slot = $this->garantirSlotLivre($data, $horaInicio, $atual->id);

            $atual->data = $data;
            $atual->hora_inicio = $this->horaBanco($slot['hora_inicio']);
            $atual->hora_fim = $this->horaBanco($slot['hora_fim']);
            $atual->save();
        });
    }

    public function bloqueioCobreAgendamento(string $data, ?string $horaInicio, ?string $horaFim): bool
    {
        $agendamentos = AvaliacaoFisicaAgendamento::query()
            ->whereDate('data', $data)
            ->where('status', self::STATUS_AGENDADO)
            ->get();

        if ($horaInicio === null || $horaFim === null) {
            return $agendamentos->isNotEmpty();
        }

        $bloqueioInicio = $this->minutos($horaInicio);
        $bloqueioFim = $this->minutos($horaFim);

        return $agendamentos->contains(function (AvaliacaoFisicaAgendamento $agendamento) use ($bloqueioInicio, $bloqueioFim) {
            $inicio = $this->minutos($this->hora($agendamento->hora_inicio));
            $fim = $this->minutos($this->hora($agendamento->hora_fim));

            return $inicio < $bloqueioFim && $bloqueioInicio < $fim;
        });
    }

    public function futuro(AvaliacaoFisicaAgendamento $agendamento): bool
    {
        return $agendamento->status === self::STATUS_AGENDADO
            && ! $this->jaComecou($agendamento->data->toDateString(), $this->hora($agendamento->hora_inicio));
    }

    private function config(): AvaliacaoFisicaConfig
    {
        $config = AvaliacaoFisicaConfig::query()->first();

        if ($config) {
            return $config;
        }

        return AvaliacaoFisicaConfig::query()->create([
            'duracao_minutos' => self::DURACAO_PADRAO,
            'intervalo_minutos' => self::INTERVALO_PADRAO,
        ]);
    }

    private function horariosGerados(Carbon $data): array
    {
        $duracao = $this->duracao();
        $passo = $duracao + $this->intervalo();
        $faixas = $this->faixasCache
            ? $this->faixasCache->where('dia_semana', $data->isoWeekday())->sortBy('hora_inicio')->values()
            : AvaliacaoFisicaFaixa::query()
                ->where('dia_semana', $data->isoWeekday())
                ->orderBy('hora_inicio')
                ->get();

        $horarios = [];

        foreach ($faixas as $faixa) {
            $inicio = $this->minutos($this->hora($faixa->hora_inicio));
            $fimFaixa = $this->minutos($this->hora($faixa->hora_fim));

            while ($inicio + $duracao <= $fimFaixa) {
                $horarios[] = [
                    'hora_inicio' => $this->horaDeMinutos($inicio),
                    'hora_fim' => $this->horaDeMinutos($inicio + $duracao),
                ];
                $inicio += $passo;
            }
        }

        return $horarios;
    }

    private function agendamentosDoDia(Carbon $data): Collection
    {
        $lista = $this->agendamentosCache
            ? $this->agendamentosCache->filter(fn (AvaliacaoFisicaAgendamento $agendamento) => $agendamento->data->toDateString() === $data->toDateString())
            : AvaliacaoFisicaAgendamento::query()
                ->with('aluno')
                ->whereDate('data', $data->toDateString())
                ->where('status', self::STATUS_AGENDADO)
                ->get();

        return $lista->keyBy(fn (AvaliacaoFisicaAgendamento $agendamento) => $this->hora($agendamento->hora_inicio));
    }

    private function bloqueiosDoDia(Carbon $data): Collection
    {
        if ($this->bloqueiosCache) {
            return $this->bloqueiosCache
                ->filter(fn (AvaliacaoFisicaBloqueio $bloqueio) => $bloqueio->data->toDateString() === $data->toDateString())
                ->values();
        }

        return AvaliacaoFisicaBloqueio::query()
            ->whereDate('data', $data->toDateString())
            ->get();
    }

    private function carregarHorizonte(): void
    {
        $this->faixasCache = AvaliacaoFisicaFaixa::query()->orderBy('hora_inicio')->get();
        $this->bloqueiosCache = AvaliacaoFisicaBloqueio::query()
            ->whereDate('data', '>=', $this->hoje()->toDateString())
            ->whereDate('data', '<=', $this->fimHorizonte()->toDateString())
            ->get();
        $this->agendamentosCache = AvaliacaoFisicaAgendamento::query()
            ->with('aluno')
            ->where('status', self::STATUS_AGENDADO)
            ->whereDate('data', '>=', $this->hoje()->toDateString())
            ->whereDate('data', '<=', $this->fimHorizonte()->toDateString())
            ->get();
    }

    private function montarSlot(
        Carbon $data,
        string $horaInicio,
        string $horaFim,
        Collection $agendamentos,
        Collection $bloqueios,
        bool $naGrade,
    ): array {
        $agendamento = $agendamentos->get($horaInicio);
        $comecou = $this->jaComecou($data->toDateString(), $horaInicio);
        $bloqueado = $this->horarioBloqueado($horaInicio, $horaFim, $bloqueios);

        if ($agendamento) {
            $estado = 'ocupado';
        } elseif ($bloqueado) {
            $estado = 'bloqueado';
        } elseif ($comecou || ! $naGrade) {
            $estado = 'encerrado';
        } else {
            $estado = 'disponivel';
        }

        return [
            'hora_inicio' => $horaInicio,
            'hora_fim' => $horaFim,
            'estado' => $estado,
            'agendamento' => $agendamento ? $this->agendamentoParaTela($agendamento) : null,
        ];
    }

    private function horarioBloqueado(string $horaInicio, string $horaFim, Collection $bloqueios): bool
    {
        $inicio = $this->minutos($horaInicio);
        $fim = $this->minutos($horaFim);

        return $bloqueios->contains(function (AvaliacaoFisicaBloqueio $bloqueio) use ($inicio, $fim) {
            if ($bloqueio->diaInteiro()) {
                return true;
            }

            $bloqueioInicio = $this->minutos($this->hora($bloqueio->hora_inicio));
            $bloqueioFim = $this->minutos($this->hora($bloqueio->hora_fim));

            return $inicio < $bloqueioFim && $bloqueioInicio < $fim;
        });
    }

    private function jaComecou(string $data, string $horaInicio): bool
    {
        return Carbon::parse($data.' '.$horaInicio)->lte(now());
    }

    private function garantirAlunoPodeAgendar(User $aluno): void
    {
        $atual = User::query()->lockForUpdate()->find($aluno->id);

        if (! $atual || (int) $atual->tipo_usuario !== 0 || ! $atual->ativo) {
            throw ValidationException::withMessages([
                'aluno_id' => 'Só aluno ativo pode agendar avaliação.',
            ]);
        }
    }

    private function garantirSemFuturo(User $aluno): void
    {
        if ($this->consultaFuturo($aluno->id)->lockForUpdate()->exists()) {
            throw ValidationException::withMessages([
                'aluno_id' => 'Este aluno já tem uma avaliação agendada.',
            ]);
        }
    }

    private function garantirSlotLivre(string $data, string $horaInicio, ?int $ignorarAgendamentoId = null): array
    {
        $horaInicio = $this->hora($horaInicio);
        $dia = $this->dataConsulta($data);

        if ($dia->toDateString() !== $data) {
            throw ValidationException::withMessages([
                'data' => 'Escolha uma data dentro do período de agendamento.',
            ]);
        }

        if ($this->jaComecou($data, $horaInicio)) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este horário já começou.',
            ]);
        }

        $slot = collect($this->horariosGerados($dia))->firstWhere('hora_inicio', $horaInicio);

        if (! $slot) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este horário não está disponível.',
            ]);
        }

        if ($this->horarioBloqueado($slot['hora_inicio'], $slot['hora_fim'], $this->bloqueiosDoDia($dia))) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este horário está bloqueado.',
            ]);
        }

        $ocupado = AvaliacaoFisicaAgendamento::query()
            ->whereDate('data', $data)
            ->where('hora_inicio', $this->horaBanco($horaInicio))
            ->where('status', self::STATUS_AGENDADO)
            ->when($ignorarAgendamentoId !== null, fn ($consulta) => $consulta->where('id', '!=', $ignorarAgendamentoId))
            ->lockForUpdate()
            ->exists();

        if ($ocupado) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este horário já está ocupado.',
            ]);
        }

        return $slot;
    }

    private function consultaFuturo(int $alunoId)
    {
        $agora = now();

        return AvaliacaoFisicaAgendamento::query()
            ->where('aluno_id', $alunoId)
            ->where('status', self::STATUS_AGENDADO)
            ->where(function ($consulta) use ($agora) {
                $consulta->whereDate('data', '>', $agora->toDateString())
                    ->orWhere(function ($mesmoDia) use ($agora) {
                        $mesmoDia->whereDate('data', $agora->toDateString())
                            ->where('hora_inicio', '>', $agora->format('H:i:s'));
                    });
            })
            ->orderBy('data')
            ->orderBy('hora_inicio');
    }
}
