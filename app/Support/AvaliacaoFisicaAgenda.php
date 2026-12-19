<?php

namespace App\Support;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\User;
use Carbon\Carbon;

class AvaliacaoFisicaAgenda
{
    public const DURACAO_PADRAO = AvaliacaoFisicaGrade::DURACAO_PADRAO;

    public const INTERVALO_PADRAO = AvaliacaoFisicaGrade::INTERVALO_PADRAO;

    public const DURACAO_MIN = AvaliacaoFisicaGrade::DURACAO_MIN;

    public const DURACAO_MAX = AvaliacaoFisicaGrade::DURACAO_MAX;

    public const INTERVALO_MIN = AvaliacaoFisicaGrade::INTERVALO_MIN;

    public const INTERVALO_MAX = AvaliacaoFisicaGrade::INTERVALO_MAX;

    public const HORIZONTE_DIAS = AvaliacaoFisicaHorario::HORIZONTE_DIAS;

    public const STATUS_AGENDADO = AvaliacaoFisicaMarcacao::STATUS_AGENDADO;

    public const STATUS_CANCELADO = AvaliacaoFisicaMarcacao::STATUS_CANCELADO;

    public const DIAS = AvaliacaoFisicaHorario::DIAS;

    public function __construct(
        private AvaliacaoFisicaGrade $grade,
        private AvaliacaoFisicaMarcacao $marcacao,
        private AvaliacaoFisicaTela $tela,
        private AvaliacaoFisicaHorario $horario,
    ) {}

    public function duracao(): int
    {
        return $this->grade->duracao();
    }

    public function intervalo(): int
    {
        return $this->grade->intervalo();
    }

    public function definirConfig(int $duracao, int $intervalo): void
    {
        $this->grade->definirConfig($duracao, $intervalo);
    }

    public function hoje(): Carbon
    {
        return $this->horario->hoje();
    }

    public function fimHorizonte(): Carbon
    {
        return $this->horario->fimHorizonte();
    }

    public function dataConsulta(?string $data): Carbon
    {
        return $this->horario->dataConsulta($data);
    }

    public function hora(mixed $valor): string
    {
        return $this->horario->hora($valor);
    }

    public function minutos(string $hora): int
    {
        return $this->horario->minutos($hora);
    }

    public function horaDeMinutos(int $minutos): string
    {
        return $this->horario->horaDeMinutos($minutos);
    }

    public function horaBanco(string $hora): string
    {
        return $this->horario->horaBanco($hora);
    }

    public function faixas(): array
    {
        return $this->tela->faixas();
    }

    public function faixaSobrepoe(int $diaSemana, string $inicio, string $fim, ?int $ignorarId = null): bool
    {
        return $this->grade->faixaSobrepoe($diaSemana, $inicio, $fim, $ignorarId);
    }

    public function bloqueios(): array
    {
        return $this->tela->bloqueios();
    }

    public function bloqueiosSemana(): array
    {
        return $this->tela->bloqueiosSemana();
    }

    public function slotsDoDia(Carbon $data): array
    {
        return $this->tela->slotsDoDia($data);
    }

    public function livresDoDia(Carbon $data): array
    {
        return $this->tela->livresDoDia($data);
    }

    public function datasComAgendamento(): array
    {
        return $this->tela->datasComAgendamento();
    }

    public function livresHorizonte(): array
    {
        return $this->grade->livresHorizonte();
    }

    public function alunosAtivos(): array
    {
        return $this->tela->alunosAtivos();
    }

    public function agendamentoFuturo(User $aluno): ?array
    {
        return $this->tela->agendamentoParaTela($this->marcacao->agendamentoFuturo($aluno));
    }

    /**
     * @return array{id: int, data: string, data_exibicao: string, hora_inicio: string, hora_fim: string}|null
     */
    public function avisoAluno(?User $usuario): ?array
    {
        if (! $usuario || (int) $usuario->tipo_usuario !== 0) {
            return null;
        }

        $agendamento = $this->agendamentoFuturo($usuario);

        if (! $agendamento) {
            return null;
        }

        return [
            'id' => $agendamento['id'],
            'data' => $agendamento['data'],
            'data_exibicao' => $agendamento['data_exibicao'],
            'hora_inicio' => $agendamento['hora_inicio'],
            'hora_fim' => $agendamento['hora_fim'],
        ];
    }

    /**
     * @return array<int, array{id: int, aluno_id: int, nome: string, data: string, data_exibicao: string, hora_inicio: string, hora_fim: string}>
     */
    public function avisosProfessor(?User $usuario): array
    {
        if (! $usuario || (int) $usuario->tipo_usuario !== 1) {
            return [];
        }

        return $this->marcacao->consultaFuturos()
            ->get()
            ->sort(function (AvaliacaoFisicaAgendamento $a, AvaliacaoFisicaAgendamento $b) {
                $cmp = $a->data <=> $b->data;

                if ($cmp !== 0) {
                    return $cmp;
                }

                $cmp = strcmp($this->hora($a->hora_inicio), $this->hora($b->hora_inicio));

                if ($cmp !== 0) {
                    return $cmp;
                }

                return strcasecmp($a->aluno?->name ?? '', $b->aluno?->name ?? '');
            })
            ->values()
            ->map(fn (AvaliacaoFisicaAgendamento $agendamento) => [
                'id' => $agendamento->id,
                'aluno_id' => $agendamento->aluno_id,
                'nome' => $agendamento->aluno?->name ?? '—',
                'data' => $agendamento->data->toDateString(),
                'data_exibicao' => $agendamento->data->format('d/m/Y'),
                'hora_inicio' => $this->hora($agendamento->hora_inicio),
                'hora_fim' => $this->hora($agendamento->hora_fim),
            ])
            ->all();
    }

    public function marcar(User $aluno, string $data, string $horaInicio, string $marcadoPor): AvaliacaoFisicaAgendamento
    {
        return $this->marcacao->marcar($aluno, $data, $horaInicio, $marcadoPor);
    }

    public function cancelar(AvaliacaoFisicaAgendamento $agendamento): void
    {
        $this->marcacao->cancelar($agendamento);
    }

    public function reagendar(AvaliacaoFisicaAgendamento $agendamento, string $data, string $horaInicio): void
    {
        $this->marcacao->reagendar($agendamento, $data, $horaInicio);
    }

    public function bloqueioCobreAgendamento(string $data, ?string $horaInicio, ?string $horaFim): bool
    {
        return $this->grade->bloqueioCobreAgendamento($data, $horaInicio, $horaFim);
    }

    public function bloqueioSemanaCobreAgendamento(int $diaSemana, string $horaInicio, string $horaFim): bool
    {
        return $this->grade->bloqueioSemanaCobreAgendamento($diaSemana, $horaInicio, $horaFim);
    }

    public function futuro(AvaliacaoFisicaAgendamento $agendamento): bool
    {
        return $this->marcacao->futuro($agendamento);
    }
}
