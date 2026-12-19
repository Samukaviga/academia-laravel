<?php

namespace App\Support;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AvaliacaoFisicaMarcacao
{
    public const STATUS_AGENDADO = 'agendado';

    public const STATUS_CANCELADO = 'cancelado';

    public function __construct(
        private AvaliacaoFisicaGrade $grade,
        private AvaliacaoFisicaHorario $horario,
    ) {}

    public function agendamentoFuturo(User $aluno): ?AvaliacaoFisicaAgendamento
    {
        return $this->consultaFuturo($aluno->id)->first();
    }

    public function marcar(User $aluno, string $data, string $horaInicio, string $marcadoPor): AvaliacaoFisicaAgendamento
    {
        return DB::transaction(function () use ($aluno, $data, $horaInicio, $marcadoPor) {
            $this->garantirAlunoPodeAgendar($aluno);
            $this->garantirSemFuturo($aluno);
            $slot = $this->garantirSlotLivre($data, $horaInicio);

            try {
                $agendamento = AvaliacaoFisicaAgendamento::query()->create([
                    'aluno_id' => $aluno->id,
                    'data' => $data,
                    'hora_inicio' => $this->horario->horaBanco($slot['hora_inicio']),
                    'hora_fim' => $this->horario->horaBanco($slot['hora_fim']),
                    'status' => self::STATUS_AGENDADO,
                    'marcado_por' => $marcadoPor,
                ]);
            } catch (UniqueConstraintViolationException) {
                throw ValidationException::withMessages([
                    'hora_inicio' => 'Este horário já está ocupado.',
                ]);
            }

            app(PushAvisos::class)->avaliacaoMarcada($agendamento, $marcadoPor);

            return $agendamento;
        });
    }

    public function cancelar(AvaliacaoFisicaAgendamento $agendamento): void
    {
        DB::transaction(function () use ($agendamento) {
            $atual = AvaliacaoFisicaAgendamento::query()->lockForUpdate()->findOrFail($agendamento->id);

            if ($atual->status !== self::STATUS_AGENDADO || $this->horario->jaComecou($atual->data->toDateString(), $this->horario->hora($atual->hora_inicio))) {
                throw ValidationException::withMessages([
                    'agendamento' => 'Esta avaliação não pode ser cancelada.',
                ]);
            }

            $atual->status = self::STATUS_CANCELADO;
            $atual->save();

            $ator = auth()->user();

            if ($ator) {
                app(PushAvisos::class)->avaliacaoCancelada($atual, $ator);
            }
        });
    }

    public function reagendar(AvaliacaoFisicaAgendamento $agendamento, string $data, string $horaInicio): void
    {
        DB::transaction(function () use ($agendamento, $data, $horaInicio) {
            $atual = AvaliacaoFisicaAgendamento::query()->lockForUpdate()->findOrFail($agendamento->id);

            if ($atual->status !== self::STATUS_AGENDADO || $this->horario->jaComecou($atual->data->toDateString(), $this->horario->hora($atual->hora_inicio))) {
                throw ValidationException::withMessages([
                    'agendamento' => 'Esta avaliação não pode ser reagendada.',
                ]);
            }

            $slot = $this->garantirSlotLivre($data, $horaInicio, $atual->id);

            $atual->data = $data;
            $atual->hora_inicio = $this->horario->horaBanco($slot['hora_inicio']);
            $atual->hora_fim = $this->horario->horaBanco($slot['hora_fim']);

            try {
                $atual->save();
            } catch (UniqueConstraintViolationException) {
                throw ValidationException::withMessages([
                    'hora_inicio' => 'Este horário já está ocupado.',
                ]);
            }

            app(PushAvisos::class)->avaliacaoReagendada($atual);
        });
    }

    public function futuro(AvaliacaoFisicaAgendamento $agendamento): bool
    {
        return $agendamento->status === self::STATUS_AGENDADO
            && ! $this->horario->jaComecou($agendamento->data->toDateString(), $this->horario->hora($agendamento->hora_inicio));
    }

    public function consultaFuturo(int $alunoId)
    {
        return $this->consultaFuturos()->where('aluno_id', $alunoId);
    }

    public function consultaFuturos()
    {
        $agora = now();

        return AvaliacaoFisicaAgendamento::query()
            ->with('aluno')
            ->where('status', self::STATUS_AGENDADO)
            ->where(function ($consulta) use ($agora) {
                $consulta->where('data', '>', $agora->toDateString())
                    ->orWhere(function ($mesmoDia) use ($agora) {
                        $mesmoDia->where('data', $agora->toDateString())
                            ->where('hora_inicio', '>', $agora->format('H:i:s'));
                    });
            })
            ->orderBy('data')
            ->orderBy('hora_inicio');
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
        $horaInicio = $this->horario->hora($horaInicio);
        $dia = $this->horario->dataConsulta($data);

        if ($dia->toDateString() !== $data) {
            throw ValidationException::withMessages([
                'data' => 'Escolha uma data dentro do período de agendamento.',
            ]);
        }

        if ($this->horario->jaComecou($data, $horaInicio)) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este horário já começou.',
            ]);
        }

        $slot = collect($this->grade->horariosGerados($dia))->firstWhere('hora_inicio', $horaInicio);

        if (! $slot) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este horário não está disponível.',
            ]);
        }

        if ($this->grade->horarioBloqueado($slot['hora_inicio'], $slot['hora_fim'], $this->grade->bloqueiosDoDia($dia))) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este horário está bloqueado.',
            ]);
        }

        if ($this->grade->agendamentosSobrepostos($data, $slot['hora_inicio'], $slot['hora_fim'], $ignorarAgendamentoId)) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este horário já está ocupado.',
            ]);
        }

        return $slot;
    }
}
