<?php

namespace App\Http\Controllers;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\AvaliacaoFisicaBloqueio;
use App\Models\AvaliacaoFisicaBloqueioSemana;
use App\Models\AvaliacaoFisicaFaixa;
use App\Models\User;
use App\Support\AvaliacaoFisicaAgenda;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AvaliacaoFisicaController extends Controller
{
    public function professor(Request $request, AvaliacaoFisicaAgenda $agenda): Response
    {
        $data = $agenda->dataConsulta($request->query('data'));

        return Inertia::render('Professor/AvaliacaoFisica', [
            'data' => $data->toDateString(),
            'dataMin' => $agenda->hoje()->toDateString(),
            'dataMax' => $agenda->fimHorizonte()->toDateString(),
            'duracao' => fn () => $agenda->duracao(),
            'intervalo' => fn () => $agenda->intervalo(),
            'faixas' => fn () => $agenda->faixas(),
            'dias' => collect(AvaliacaoFisicaAgenda::DIAS)->map(fn (string $nome, int $id) => [
                'id' => $id,
                'nome' => $nome,
            ])->values()->all(),
            'slots' => fn () => $agenda->slotsDoDia($data),
            'bloqueios' => fn () => $agenda->bloqueios(),
            'bloqueiosSemana' => fn () => $agenda->bloqueiosSemana(),
            'alunos' => fn () => $agenda->alunosAtivos(),
            'livresHorizonte' => Inertia::optional(fn () => $agenda->livresHorizonte()),
            'datasComAgendamento' => fn () => $agenda->datasComAgendamento(),
        ]);
    }

    public function atualizarConfig(Request $request, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $dados = $request->validate([
            'duracao_minutos' => ['required', 'integer', 'min:'.AvaliacaoFisicaAgenda::DURACAO_MIN, 'max:'.AvaliacaoFisicaAgenda::DURACAO_MAX],
            'intervalo_minutos' => ['required', 'integer', 'min:'.AvaliacaoFisicaAgenda::INTERVALO_MIN, 'max:'.AvaliacaoFisicaAgenda::INTERVALO_MAX],
        ]);

        $agenda->definirConfig((int) $dados['duracao_minutos'], (int) $dados['intervalo_minutos']);

        return $this->voltarProfessor($request, 'Duração e intervalo atualizados.');
    }

    public function incluirFaixa(Request $request, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $dados = $this->validarFaixa($request, $agenda);

        AvaliacaoFisicaFaixa::query()->create($dados);

        return $this->voltarProfessor($request, 'Faixa incluída.');
    }

    public function atualizarFaixa(Request $request, AvaliacaoFisicaFaixa $faixa, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $dados = $this->validarFaixa($request, $agenda, $faixa->id);

        $faixa->fill($dados);
        $faixa->save();

        return $this->voltarProfessor($request, 'Faixa atualizada.');
    }

    public function excluirFaixa(Request $request, AvaliacaoFisicaFaixa $faixa): RedirectResponse
    {
        $faixa->delete();

        return $this->voltarProfessor($request, 'Faixa removida.');
    }

    public function incluirBloqueioSemana(Request $request, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $dados = $request->validate([
            'dia_semana' => ['required', 'integer', 'min:1', 'max:7'],
            'hora_inicio' => ['required', 'date_format:H:i'],
            'hora_fim' => ['required', 'date_format:H:i'],
            'motivo' => ['nullable', 'string', 'max:120'],
        ]);

        $inicio = $agenda->hora($dados['hora_inicio']);
        $fim = $agenda->hora($dados['hora_fim']);
        $diaSemana = (int) $dados['dia_semana'];

        if ($agenda->minutos($fim) <= $agenda->minutos($inicio)) {
            throw ValidationException::withMessages([
                'hora_fim' => 'O fim do bloqueio precisa ser depois do início.',
            ]);
        }

        if (! $agenda->faixaSobrepoe($diaSemana, $inicio, $fim)) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Este trecho não se sobrepõe a nenhuma faixa deste dia.',
            ]);
        }

        if ($agenda->bloqueioSemanaCobreAgendamento($diaSemana, $inicio, $fim)) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Há avaliação agendada neste período. Cancele ou reagende antes de bloquear.',
            ]);
        }

        AvaliacaoFisicaBloqueioSemana::query()->create([
            'dia_semana' => $diaSemana,
            'hora_inicio' => $agenda->horaBanco($inicio),
            'hora_fim' => $agenda->horaBanco($fim),
            'motivo' => trim((string) ($dados['motivo'] ?? '')) ?: null,
        ]);

        return $this->voltarProfessor($request, 'Bloqueio semanal incluído.');
    }

    public function excluirBloqueioSemana(Request $request, AvaliacaoFisicaBloqueioSemana $bloqueioSemana): RedirectResponse
    {
        $bloqueioSemana->delete();

        return $this->voltarProfessor($request, 'Bloqueio semanal removido.');
    }

    public function incluirBloqueio(Request $request, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $dados = $request->validate([
            'data' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.$agenda->hoje()->toDateString()],
            'dia_inteiro' => ['required', 'boolean'],
            'hora_inicio' => ['nullable', 'required_if:dia_inteiro,false', 'date_format:H:i'],
            'hora_fim' => ['nullable', 'required_if:dia_inteiro,false', 'date_format:H:i'],
            'motivo' => ['nullable', 'string', 'max:120'],
        ]);

        $diaInteiro = $request->boolean('dia_inteiro');
        $horaInicio = $diaInteiro ? null : $agenda->hora($dados['hora_inicio'] ?? '');
        $horaFim = $diaInteiro ? null : $agenda->hora($dados['hora_fim'] ?? '');

        if (! $diaInteiro && ($horaInicio === '' || $horaFim === '' || $agenda->minutos($horaFim) <= $agenda->minutos($horaInicio))) {
            throw ValidationException::withMessages([
                'hora_fim' => 'O fim do bloqueio precisa ser depois do início.',
            ]);
        }

        if ($agenda->bloqueioCobreAgendamento($dados['data'], $horaInicio, $horaFim)) {
            throw ValidationException::withMessages([
                'data' => 'Há avaliação agendada neste período. Cancele ou reagende antes de bloquear.',
            ]);
        }

        AvaliacaoFisicaBloqueio::query()->create([
            'data' => $dados['data'],
            'hora_inicio' => $horaInicio ? $agenda->horaBanco($horaInicio) : null,
            'hora_fim' => $horaFim ? $agenda->horaBanco($horaFim) : null,
            'motivo' => trim((string) ($dados['motivo'] ?? '')) ?: null,
        ]);

        return $this->voltarProfessor($request, 'Bloqueio incluído.');
    }

    public function excluirBloqueio(Request $request, AvaliacaoFisicaBloqueio $bloqueio): RedirectResponse
    {
        $bloqueio->delete();

        return $this->voltarProfessor($request, 'Bloqueio removido.');
    }

    public function marcarProfessor(Request $request, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $dados = $request->validate([
            'aluno_id' => ['required', 'integer'],
            'data' => ['required', 'date_format:Y-m-d'],
            'hora_inicio' => ['required', 'date_format:H:i'],
        ]);

        $aluno = User::query()->where('tipo_usuario', 0)->find($dados['aluno_id']);

        if (! $aluno) {
            throw ValidationException::withMessages([
                'aluno_id' => 'Escolha um aluno ativo.',
            ]);
        }

        $agenda->marcar($aluno, $dados['data'], $dados['hora_inicio'], 'professor');

        return $this->voltarProfessor($request, 'Avaliação agendada.');
    }

    public function cancelarProfessor(Request $request, AvaliacaoFisicaAgendamento $agendamento, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $agenda->cancelar($agendamento);

        return $this->voltarProfessor($request, 'Avaliação cancelada.');
    }

    public function reagendarProfessor(Request $request, AvaliacaoFisicaAgendamento $agendamento, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $dados = $request->validate([
            'data' => ['required', 'date_format:Y-m-d'],
            'hora_inicio' => ['required', 'date_format:H:i'],
        ]);

        $agenda->reagendar($agendamento, $dados['data'], $dados['hora_inicio']);

        return $this->voltarProfessor($request, 'Avaliação reagendada.');
    }

    public function aluno(Request $request, AvaliacaoFisicaAgenda $agenda): Response|RedirectResponse
    {
        $usuario = Auth::user();

        if ((int) $usuario->tipo_usuario === 1) {
            return redirect('/professor');
        }

        $data = $agenda->dataConsulta($request->query('data'));
        $agendamento = $agenda->agendamentoFuturo($usuario);

        return Inertia::render('Aluno/AvaliacaoFisica', [
            'data' => $data->toDateString(),
            'dataMin' => $agenda->hoje()->toDateString(),
            'dataMax' => $agenda->fimHorizonte()->toDateString(),
            'ativo' => (bool) $usuario->ativo,
            'agendamento' => $agendamento,
            'slots' => $agendamento || ! $usuario->ativo ? [] : $agenda->livresDoDia($data),
        ]);
    }

    public function marcarAluno(Request $request, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $usuario = Auth::user();

        if ((int) $usuario->tipo_usuario === 1) {
            return redirect('/professor');
        }

        $dados = $request->validate([
            'data' => ['required', 'date_format:Y-m-d'],
            'hora_inicio' => ['required', 'date_format:H:i'],
        ]);

        $agenda->marcar($usuario, $dados['data'], $dados['hora_inicio'], 'aluno');

        return redirect('/alunos/avaliacao-fisica?data='.$dados['data'])->with('mensagem.sucesso', 'Avaliação agendada.');
    }

    public function cancelarAluno(AvaliacaoFisicaAgendamento $agendamento, AvaliacaoFisicaAgenda $agenda): RedirectResponse
    {
        $usuario = Auth::user();

        if ((int) $usuario->tipo_usuario === 1) {
            return redirect('/professor');
        }

        abort_unless((int) $agendamento->aluno_id === (int) $usuario->id, 404);

        $data = $agendamento->data->toDateString();

        $agenda->cancelar($agendamento);

        return redirect('/alunos/avaliacao-fisica?data='.$data)->with('mensagem.sucesso', 'Avaliação cancelada.');
    }

    private function validarFaixa(Request $request, AvaliacaoFisicaAgenda $agenda, ?int $ignorarId = null): array
    {
        $dados = $request->validate([
            'dia_semana' => ['required', 'integer', 'min:1', 'max:7'],
            'hora_inicio' => ['required', 'date_format:H:i'],
            'hora_fim' => ['required', 'date_format:H:i'],
        ]);

        $inicio = $agenda->hora($dados['hora_inicio']);
        $fim = $agenda->hora($dados['hora_fim']);

        if ($agenda->minutos($fim) <= $agenda->minutos($inicio)) {
            throw ValidationException::withMessages([
                'hora_fim' => 'O fim da faixa precisa ser depois do início.',
            ]);
        }

        if ($agenda->faixaSobrepoe((int) $dados['dia_semana'], $inicio, $fim, $ignorarId)) {
            throw ValidationException::withMessages([
                'hora_inicio' => 'Esta faixa se sobrepõe a outra do mesmo dia.',
            ]);
        }

        return [
            'dia_semana' => (int) $dados['dia_semana'],
            'hora_inicio' => $agenda->horaBanco($inicio),
            'hora_fim' => $agenda->horaBanco($fim),
        ];
    }

    private function voltarProfessor(Request $request, string $mensagem): RedirectResponse
    {
        $data = $request->input('data_agenda', $request->query('data'));
        $url = '/professor/avaliacao-fisica';

        if (is_string($data) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $data)) {
            $url .= '?data='.$data;
        }

        return redirect($url)->with('mensagem.sucesso', $mensagem);
    }
}
