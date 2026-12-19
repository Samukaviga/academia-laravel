<?php

namespace App\Support;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\User;
use Carbon\Carbon;

class PushAvisos
{
    public function __construct(
        private PushEnvio $envio,
        private AlertasTroca $alertasTroca,
        private Mensalidade $mensalidade,
        private AvaliacaoFisicaAgenda $agenda,
        private AvaliacaoFisicaHorario $horario,
    ) {}

    public function avaliacaoMarcada(AvaliacaoFisicaAgendamento $agendamento, string $marcadoPor): void
    {
        $agendamento->loadMissing('aluno');
        $aluno = $agendamento->aluno;

        if (! $aluno) {
            return;
        }

        $quando = $this->quandoAvaliacao($agendamento);

        if ($marcadoPor === 'aluno') {
            $this->envio->paraProfessores(
                'Avaliação física',
                $aluno->name.' agendou '.$quando.'.',
                '/professor/avaliacao-fisica?data='.$agendamento->data->toDateString(),
                'avaliacao-'.$agendamento->id,
            );

            return;
        }

        $this->envio->paraUsuario(
            $aluno,
            'Avaliação física',
            'Sua avaliação ficou para '.$quando.'.',
            '/alunos/avaliacao-fisica',
            'avaliacao-'.$agendamento->id,
        );
    }

    public function avaliacaoCancelada(AvaliacaoFisicaAgendamento $agendamento, User $ator): void
    {
        $agendamento->loadMissing('aluno');
        $aluno = $agendamento->aluno;

        if (! $aluno) {
            return;
        }

        $quando = $this->quandoAvaliacao($agendamento);

        if ((int) $ator->tipo_usuario === 0) {
            $this->envio->paraProfessores(
                'Avaliação física',
                $aluno->name.' cancelou a avaliação de '.$quando.'.',
                '/professor/avaliacao-fisica?data='.$agendamento->data->toDateString(),
                'avaliacao-'.$agendamento->id,
            );

            return;
        }

        $this->envio->paraUsuario(
            $aluno,
            'Avaliação física',
            'Sua avaliação de '.$quando.' foi cancelada.',
            '/alunos/avaliacao-fisica',
            'avaliacao-'.$agendamento->id,
        );
    }

    public function avaliacaoReagendada(AvaliacaoFisicaAgendamento $agendamento): void
    {
        $agendamento->loadMissing('aluno');
        $aluno = $agendamento->aluno;

        if (! $aluno) {
            return;
        }

        $this->envio->paraUsuario(
            $aluno,
            'Avaliação física',
            'Sua avaliação foi reagendada para '.$this->quandoAvaliacao($agendamento).'.',
            '/alunos/avaliacao-fisica',
            'avaliacao-'.$agendamento->id,
        );
    }

    public function mensalidadeQuitada(User $aluno, bool $estavaAtrasada): void
    {
        if (! $estavaAtrasada || $this->mensalidade->atrasada($aluno->fresh() ?? $aluno)) {
            return;
        }

        $this->envio->paraUsuario(
            $aluno,
            'Mensalidade',
            'Sua mensalidade foi registrada.',
            '/alunos',
            'mensalidade-'.$aluno->id,
        );
    }

    public function trocaGravada(User $aluno, bool $estavaNaJanela): void
    {
        $aluno = $aluno->fresh() ?? $aluno;

        if ($estavaNaJanela || ! $this->alertasTroca->alunoNaJanela($aluno)) {
            return;
        }

        $this->avisarTroca($aluno);
    }

    public function diario(): void
    {
        $hoje = Carbon::today()->toDateString();
        $competencia = $this->mensalidade->competenciaAtual();

        foreach ($this->mensalidade->listaAtrasadas() as $item) {
            $chave = 'atraso:'.$item['id'].':'.$competencia;

            if ($this->envio->jaEnviou($chave)) {
                continue;
            }

            $aluno = User::query()->find($item['id']);

            if (! $aluno) {
                continue;
            }

            $this->envio->paraUsuario(
                $aluno,
                'Mensalidade atrasada',
                'Mensalidade atrasada. Vencimento '.$item['vencimento'].'.',
                '/alunos',
                'mensalidade-'.$aluno->id,
            );
            $this->envio->paraProfessores(
                'Mensalidade atrasada',
                $item['nome'].' está com mensalidade atrasada. Vencimento '.$item['vencimento'].'.',
                '/professor/'.$item['id'].'/aluno',
                'mensalidade-'.$item['id'],
            );
            $this->envio->registrar($chave);
        }

        foreach ($this->alertasTroca->lista() as $item) {
            $aluno = User::query()->find($item['id']);

            if (! $aluno) {
                continue;
            }

            $this->avisarTroca($aluno);
        }

        User::query()
            ->where('tipo_usuario', 1)
            ->orderBy('id')
            ->get()
            ->each(fn (User $professor) => $this->lembreteProfessor($professor, $hoje));

        User::query()
            ->where('tipo_usuario', 0)
            ->orderBy('id')
            ->get()
            ->each(fn (User $aluno) => $this->lembreteAluno($aluno, $hoje));
    }

    private function avisarTroca(User $aluno): void
    {
        $data = Carbon::parse($aluno->data_troca)->toDateString();
        $chave = 'troca:'.$aluno->id.':'.$data;

        if ($this->envio->jaEnviou($chave)) {
            return;
        }

        $item = collect($this->alertasTroca->lista())->firstWhere('id', $aluno->id);

        if (! $item) {
            return;
        }

        $this->envio->paraProfessores(
            'Troca de treino',
            $item['nome'].' · Troca '.$item['data_troca'].' · '.$item['rotulo'],
            '/professor/'.$aluno->id.'/aluno',
            'troca-'.$aluno->id,
        );
        $this->envio->registrar($chave);
    }

    private function lembreteProfessor(User $professor, string $hoje): void
    {
        $chave = 'lembrete:'.$professor->id.':'.$hoje;

        if ($this->envio->jaEnviou($chave)) {
            return;
        }

        $trocas = count($this->alertasTroca->lista());
        $avaliacoes = count($this->agenda->avisosProfessor($professor));
        $mensalidades = count($this->mensalidade->listaAtrasadas());
        $total = $trocas + $avaliacoes + $mensalidades;

        if ($total === 0) {
            return;
        }

        $partes = [];

        if ($trocas > 0) {
            $partes[] = $trocas === 1 ? '1 troca de treino' : $trocas.' trocas de treino';
        }

        if ($avaliacoes > 0) {
            $partes[] = $avaliacoes === 1 ? '1 avaliação física' : $avaliacoes.' avaliações físicas';
        }

        if ($mensalidades > 0) {
            $partes[] = $mensalidades === 1 ? '1 mensalidade atrasada' : $mensalidades.' mensalidades atrasadas';
        }

        $this->envio->paraUsuario(
            $professor,
            'Lembrete FocusFit',
            implode(', ', $partes).'.',
            '/professor',
            'lembrete-'.$hoje,
        );
        $this->envio->registrar($chave);
    }

    private function lembreteAluno(User $aluno, string $hoje): void
    {
        $chave = 'lembrete:'.$aluno->id.':'.$hoje;

        if ($this->envio->jaEnviou($chave)) {
            return;
        }

        $avaliacao = $this->agenda->avisoAluno($aluno);
        $mensalidade = $this->mensalidade->avisoAluno($aluno);

        if (! $avaliacao && ! $mensalidade) {
            return;
        }

        $partes = [];

        if ($avaliacao) {
            $partes[] = 'Avaliação física em '.$avaliacao['data_exibicao'].' às '.$avaliacao['hora_inicio'];
        }

        if ($mensalidade) {
            $partes[] = 'Mensalidade atrasada. Vencimento '.$mensalidade['vencimento'];
        }

        $url = $avaliacao && ! $mensalidade ? '/alunos/avaliacao-fisica' : '/alunos';

        $this->envio->paraUsuario(
            $aluno,
            'Lembrete FocusFit',
            implode('. ', $partes).'.',
            $url,
            'lembrete-'.$hoje,
        );
        $this->envio->registrar($chave);
    }

    private function quandoAvaliacao(AvaliacaoFisicaAgendamento $agendamento): string
    {
        return $agendamento->data->format('d/m/Y').' '.$this->horario->hora($agendamento->hora_inicio).'–'.$this->horario->hora($agendamento->hora_fim);
    }
}
