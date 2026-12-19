<?php

namespace App\Support;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\AvaliacaoFisicaBloqueio;
use App\Models\AvaliacaoFisicaBloqueioSemana;
use App\Models\AvaliacaoFisicaFaixa;
use App\Models\User;
use Carbon\Carbon;

class AvaliacaoFisicaTela
{
    public function __construct(
        private AvaliacaoFisicaGrade $grade,
        private AvaliacaoFisicaMarcacao $marcacao,
        private AvaliacaoFisicaHorario $horario,
    ) {}

    public function faixas(): array
    {
        return AvaliacaoFisicaFaixa::query()
            ->orderBy('dia_semana')
            ->orderBy('hora_inicio')
            ->get()
            ->map(fn (AvaliacaoFisicaFaixa $faixa) => [
                'id' => $faixa->id,
                'dia_semana' => (int) $faixa->dia_semana,
                'dia' => AvaliacaoFisicaHorario::DIAS[(int) $faixa->dia_semana] ?? '',
                'hora_inicio' => $this->horario->hora($faixa->hora_inicio),
                'hora_fim' => $this->horario->hora($faixa->hora_fim),
            ])
            ->all();
    }

    public function bloqueiosSemana(): array
    {
        return AvaliacaoFisicaBloqueioSemana::query()
            ->orderBy('dia_semana')
            ->orderBy('hora_inicio')
            ->get()
            ->map(fn (AvaliacaoFisicaBloqueioSemana $bloqueio) => [
                'id' => $bloqueio->id,
                'dia_semana' => (int) $bloqueio->dia_semana,
                'dia' => AvaliacaoFisicaHorario::DIAS[(int) $bloqueio->dia_semana] ?? '',
                'hora_inicio' => $this->horario->hora($bloqueio->hora_inicio),
                'hora_fim' => $this->horario->hora($bloqueio->hora_fim),
                'motivo' => $bloqueio->motivo ?: '—',
            ])
            ->all();
    }

    public function bloqueios(): array
    {
        return AvaliacaoFisicaBloqueio::query()
            ->where('data', '>=', $this->horario->hoje()->toDateString())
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
            'hora_inicio' => $diaInteiro ? null : $this->horario->hora($bloqueio->hora_inicio),
            'hora_fim' => $diaInteiro ? null : $this->horario->hora($bloqueio->hora_fim),
            'motivo' => $bloqueio->motivo ?: '—',
        ];
    }

    public function slotsDoDia(Carbon $data): array
    {
        return array_map(fn (array $slot) => $this->slotParaTela($slot), $this->grade->slotsDoDia($data));
    }

    public function livresDoDia(Carbon $data): array
    {
        return array_map(fn (array $slot) => $this->slotParaTela($slot), $this->grade->livresDoDia($data));
    }

    /**
     * @return list<string>
     */
    public function datasComAgendamento(): array
    {
        return AvaliacaoFisicaAgendamento::query()
            ->where('status', AvaliacaoFisicaMarcacao::STATUS_AGENDADO)
            ->where('data', '>=', $this->horario->hoje()->toDateString())
            ->where('data', '<=', $this->horario->fimHorizonte()->toDateString())
            ->orderBy('data')
            ->get(['data'])
            ->map(fn (AvaliacaoFisicaAgendamento $agendamento) => $agendamento->data->toDateString())
            ->unique()
            ->values()
            ->all();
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

    public function agendamentoParaTela(?AvaliacaoFisicaAgendamento $agendamento): ?array
    {
        if (! $agendamento) {
            return null;
        }

        $agendamento->loadMissing('aluno');

        return [
            'id' => $agendamento->id,
            'aluno_id' => $agendamento->aluno_id,
            'aluno' => $agendamento->aluno?->name ?? '—',
            'data' => $agendamento->data->toDateString(),
            'data_exibicao' => $agendamento->data->format('d/m/Y'),
            'hora_inicio' => $this->horario->hora($agendamento->hora_inicio),
            'hora_fim' => $this->horario->hora($agendamento->hora_fim),
            'status' => $agendamento->status,
            'marcado_por' => $agendamento->marcado_por,
            'futuro' => $this->marcacao->futuro($agendamento),
        ];
    }

    private function slotParaTela(array $slot): array
    {
        return [
            'hora_inicio' => $slot['hora_inicio'],
            'hora_fim' => $slot['hora_fim'],
            'estado' => $slot['estado'],
            'agendamento' => $this->agendamentoParaTela($slot['agendamento']),
        ];
    }
}
