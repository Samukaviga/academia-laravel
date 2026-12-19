<?php

namespace App\Support;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\AvaliacaoFisicaBloqueio;
use App\Models\AvaliacaoFisicaBloqueioSemana;
use App\Models\AvaliacaoFisicaConfig;
use App\Models\AvaliacaoFisicaFaixa;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class AvaliacaoFisicaGrade
{
    public const DURACAO_PADRAO = 60;

    public const INTERVALO_PADRAO = 0;

    public const DURACAO_MIN = 15;

    public const DURACAO_MAX = 180;

    public const INTERVALO_MIN = 0;

    public const INTERVALO_MAX = 60;

    public const STATUS_AGENDADO = 'agendado';

    private AvaliacaoFisicaConfig|false|null $configCache = false;

    private ?int $duracaoCache = null;

    private ?int $intervaloCache = null;

    private ?Collection $faixasCache = null;

    private ?Collection $bloqueiosCache = null;

    private ?Collection $bloqueiosSemanaCache = null;

    private ?Collection $agendamentosCache = null;

    public function __construct(private AvaliacaoFisicaHorario $horario) {}

    public function duracao(): int
    {
        if ($this->duracaoCache !== null) {
            return $this->duracaoCache;
        }

        $duracao = $this->config()?->duracao_minutos;

        return $this->duracaoCache = $duracao ?: self::DURACAO_PADRAO;
    }

    public function intervalo(): int
    {
        if ($this->intervaloCache !== null) {
            return $this->intervaloCache;
        }

        $intervalo = $this->config()?->intervalo_minutos;

        return $this->intervaloCache = $intervalo === null ? self::INTERVALO_PADRAO : (int) $intervalo;
    }

    public function definirConfig(int $duracao, int $intervalo): void
    {
        $config = $this->config() ?? new AvaliacaoFisicaConfig;
        $config->duracao_minutos = $duracao;
        $config->intervalo_minutos = $intervalo;
        $config->save();

        $this->configCache = $config;
        $this->duracaoCache = $duracao;
        $this->intervaloCache = $intervalo;
    }

    public function faixaSobrepoe(int $diaSemana, string $inicio, string $fim, ?int $ignorarId = null): bool
    {
        $inicioMin = $this->horario->minutos($inicio);
        $fimMin = $this->horario->minutos($fim);

        return AvaliacaoFisicaFaixa::query()
            ->where('dia_semana', $diaSemana)
            ->when($ignorarId !== null, fn ($consulta) => $consulta->where('id', '!=', $ignorarId))
            ->get()
            ->contains(function (AvaliacaoFisicaFaixa $faixa) use ($inicioMin, $fimMin) {
                $outraInicio = $this->horario->minutos($this->horario->hora($faixa->hora_inicio));
                $outraFim = $this->horario->minutos($this->horario->hora($faixa->hora_fim));

                return $inicioMin < $outraFim && $outraInicio < $fimMin;
            });
    }

    public function slotsDoDia(Carbon $data): array
    {
        $gerados = $this->horariosGerados($data);
        $agendamentos = $this->agendamentosDoDia($data);
        $bloqueios = $this->bloqueiosDoDia($data);
        $slots = [];

        foreach ($gerados as $horario) {
            if ($this->agendamentoSobreposto($horario['hora_inicio'], $horario['hora_fim'], $agendamentos)) {
                continue;
            }

            $slots[] = $this->montarSlot($data, $horario['hora_inicio'], $horario['hora_fim'], null, $bloqueios, true);
        }

        foreach ($agendamentos as $agendamento) {
            $slots[] = $this->montarSlot(
                $data,
                $this->horario->hora($agendamento->hora_inicio),
                $this->horario->hora($agendamento->hora_fim),
                $agendamento,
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

    public function livresHorizonte(): array
    {
        $this->carregarHorizonte();

        $livres = [];
        $cursor = $this->horario->hoje()->copy();
        $fim = $this->horario->fimHorizonte();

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

    public function bloqueioCobreAgendamento(string $data, ?string $horaInicio, ?string $horaFim): bool
    {
        $agendamentos = AvaliacaoFisicaAgendamento::query()
            ->where('data', $data)
            ->where('status', self::STATUS_AGENDADO)
            ->get();

        if ($horaInicio === null || $horaFim === null) {
            return $agendamentos->isNotEmpty();
        }

        return $agendamentos->contains(function (AvaliacaoFisicaAgendamento $agendamento) use ($horaInicio, $horaFim) {
            return $this->horario->intervalosSobrepoem(
                $horaInicio,
                $horaFim,
                $this->horario->hora($agendamento->hora_inicio),
                $this->horario->hora($agendamento->hora_fim),
            );
        });
    }

    public function bloqueioSemanaCobreAgendamento(int $diaSemana, string $horaInicio, string $horaFim): bool
    {
        return AvaliacaoFisicaAgendamento::query()
            ->where('status', self::STATUS_AGENDADO)
            ->where('data', '>=', $this->horario->hoje()->toDateString())
            ->get()
            ->contains(function (AvaliacaoFisicaAgendamento $agendamento) use ($diaSemana, $horaInicio, $horaFim) {
                if ($agendamento->data->isoWeekday() !== $diaSemana) {
                    return false;
                }

                if ($this->horario->jaComecou(
                    $agendamento->data->toDateString(),
                    $this->horario->hora($agendamento->hora_inicio),
                )) {
                    return false;
                }

                return $this->horario->intervalosSobrepoem(
                    $horaInicio,
                    $horaFim,
                    $this->horario->hora($agendamento->hora_inicio),
                    $this->horario->hora($agendamento->hora_fim),
                );
            });
    }

    public function horariosGerados(Carbon $data): array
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
            $inicio = $this->horario->minutos($this->horario->hora($faixa->hora_inicio));
            $fimFaixa = $this->horario->minutos($this->horario->hora($faixa->hora_fim));

            while ($inicio + $duracao <= $fimFaixa) {
                $horarios[] = [
                    'hora_inicio' => $this->horario->horaDeMinutos($inicio),
                    'hora_fim' => $this->horario->horaDeMinutos($inicio + $duracao),
                ];
                $inicio += $passo;
            }
        }

        return $horarios;
    }

    public function bloqueiosDoDia(Carbon $data): Collection
    {
        $bloqueios = $this->bloqueiosCache
            ? $this->bloqueiosCache
                ->filter(fn (AvaliacaoFisicaBloqueio $bloqueio) => $bloqueio->data->toDateString() === $data->toDateString())
                ->values()
            : AvaliacaoFisicaBloqueio::query()
                ->where('data', $data->toDateString())
                ->get();

        $semana = $this->bloqueiosSemanaCache
            ? $this->bloqueiosSemanaCache
                ->filter(fn (AvaliacaoFisicaBloqueioSemana $bloqueio) => (int) $bloqueio->dia_semana === $data->isoWeekday())
                ->values()
            : AvaliacaoFisicaBloqueioSemana::query()
                ->where('dia_semana', $data->isoWeekday())
                ->get();

        return $bloqueios->concat($semana)->values();
    }

    public function horarioBloqueado(string $horaInicio, string $horaFim, Collection $bloqueios): bool
    {
        return $bloqueios->contains(function (AvaliacaoFisicaBloqueio|AvaliacaoFisicaBloqueioSemana $bloqueio) use ($horaInicio, $horaFim) {
            if ($bloqueio->diaInteiro()) {
                return true;
            }

            return $this->horario->intervalosSobrepoem(
                $horaInicio,
                $horaFim,
                $this->horario->hora($bloqueio->hora_inicio),
                $this->horario->hora($bloqueio->hora_fim),
            );
        });
    }

    public function agendamentosSobrepostos(string $data, string $horaInicio, string $horaFim, ?int $ignorarAgendamentoId = null): bool
    {
        return AvaliacaoFisicaAgendamento::query()
            ->where('data', $data)
            ->where('status', self::STATUS_AGENDADO)
            ->when($ignorarAgendamentoId !== null, fn ($consulta) => $consulta->where('id', '!=', $ignorarAgendamentoId))
            ->lockForUpdate()
            ->get()
            ->contains(function (AvaliacaoFisicaAgendamento $agendamento) use ($horaInicio, $horaFim) {
                return $this->horario->intervalosSobrepoem(
                    $horaInicio,
                    $horaFim,
                    $this->horario->hora($agendamento->hora_inicio),
                    $this->horario->hora($agendamento->hora_fim),
                );
            });
    }

    private function config(): ?AvaliacaoFisicaConfig
    {
        if ($this->configCache !== false) {
            return $this->configCache;
        }

        return $this->configCache = AvaliacaoFisicaConfig::query()->first();
    }

    private function agendamentosDoDia(Carbon $data): Collection
    {
        $lista = $this->agendamentosCache
            ? $this->agendamentosCache->filter(fn (AvaliacaoFisicaAgendamento $agendamento) => $agendamento->data->toDateString() === $data->toDateString())
            : AvaliacaoFisicaAgendamento::query()
                ->with('aluno')
                ->where('data', $data->toDateString())
                ->where('status', self::STATUS_AGENDADO)
                ->get();

        return $lista->values();
    }

    private function carregarHorizonte(): void
    {
        $this->faixasCache = AvaliacaoFisicaFaixa::query()->orderBy('hora_inicio')->get();
        $this->bloqueiosCache = AvaliacaoFisicaBloqueio::query()
            ->where('data', '>=', $this->horario->hoje()->toDateString())
            ->where('data', '<=', $this->horario->fimHorizonte()->toDateString())
            ->get();
        $this->bloqueiosSemanaCache = AvaliacaoFisicaBloqueioSemana::query()->get();
        $this->agendamentosCache = AvaliacaoFisicaAgendamento::query()
            ->with('aluno')
            ->where('status', self::STATUS_AGENDADO)
            ->where('data', '>=', $this->horario->hoje()->toDateString())
            ->where('data', '<=', $this->horario->fimHorizonte()->toDateString())
            ->get();
    }

    private function montarSlot(
        Carbon $data,
        string $horaInicio,
        string $horaFim,
        ?AvaliacaoFisicaAgendamento $agendamento,
        Collection $bloqueios,
        bool $naGrade,
    ): array {
        $comecou = $this->horario->jaComecou($data->toDateString(), $horaInicio);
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
            'agendamento' => $agendamento,
        ];
    }

    private function agendamentoSobreposto(string $horaInicio, string $horaFim, Collection $agendamentos): bool
    {
        return $agendamentos->contains(function (AvaliacaoFisicaAgendamento $agendamento) use ($horaInicio, $horaFim) {
            return $this->horario->intervalosSobrepoem(
                $horaInicio,
                $horaFim,
                $this->horario->hora($agendamento->hora_inicio),
                $this->horario->hora($agendamento->hora_fim),
            );
        });
    }
}
