<?php

namespace App\Http\Controllers;

use App\Models\Assinatura;
use App\Models\Plano;
use App\Support\AlertasTroca;
use App\Support\Mensalidade;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ConfiguracaoController extends Controller
{
    public function index(AlertasTroca $alertas, Mensalidade $mensalidade): Response
    {
        return Inertia::render('Professor/Configuracoes', [
            'antecedenciaDias' => $alertas->antecedencia(),
            'mensalidadeValor' => $mensalidade->valor() ?? '',
            'planos' => Plano::query()
                ->withCount('alunos')
                ->orderBy('nome')
                ->get()
                ->map(fn (Plano $plano) => [
                    'id' => $plano->id,
                    'nome' => $plano->nome,
                    'padrao' => $plano->padrao,
                    'alunos' => (int) $plano->alunos_count,
                ])
                ->all(),
            'assinaturas' => Assinatura::query()
                ->withCount('alunos')
                ->orderBy('nome')
                ->get()
                ->map(fn (Assinatura $assinatura) => [
                    'id' => $assinatura->id,
                    'nome' => $assinatura->nome,
                    'alunos' => (int) $assinatura->alunos_count,
                ])
                ->all(),
        ]);
    }

    public function incluirPlano(Request $request): RedirectResponse
    {
        $nome = $this->validarNomePlano($request);

        Plano::query()->create([
            'nome' => $nome,
            'padrao' => false,
        ]);

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Plano incluído.');
    }

    public function atualizarPlano(Request $request, Plano $plano): RedirectResponse
    {
        $plano->nome = $this->validarNomePlano($request, $plano->id);
        $plano->save();

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Plano atualizado.');
    }

    public function definirPlanoPadrao(Plano $plano): RedirectResponse
    {
        DB::transaction(function () use ($plano) {
            Plano::query()->where('padrao', true)->update(['padrao' => false]);
            $plano->padrao = true;
            $plano->save();
        });

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Plano padrão atualizado.');
    }

    public function excluirPlano(Plano $plano): RedirectResponse
    {
        if ($plano->padrao) {
            throw ValidationException::withMessages([
                'plano' => 'O plano padrão não pode ser excluído.',
            ]);
        }

        if ($plano->alunos()->exists()) {
            throw ValidationException::withMessages([
                'plano' => 'Este plano ainda está vinculado a alunos.',
            ]);
        }

        $plano->delete();

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Plano excluído.');
    }

    private function validarNomePlano(Request $request, ?int $ignorarId = null): string
    {
        $request->merge([
            'nome' => trim((string) $request->input('nome', '')),
        ]);

        $dados = $request->validate([
            'nome' => ['required', 'string', 'max:50', Rule::unique('planos', 'nome')->ignore($ignorarId)],
        ], [
            'nome.required' => 'Informe o nome do plano.',
            'nome.max' => 'O nome do plano pode ter no máximo 50 caracteres.',
            'nome.unique' => 'Já existe um plano com esse nome.',
        ]);

        if (Plano::nomeEmUso($dados['nome'], $ignorarId)) {
            throw ValidationException::withMessages([
                'nome' => 'Já existe um plano com esse nome.',
            ]);
        }

        return $dados['nome'];
    }

    public function incluirAssinatura(Request $request): RedirectResponse
    {
        $nome = $this->validarNomeAssinatura($request);

        Assinatura::query()->create([
            'nome' => $nome,
        ]);

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Assinatura incluída.');
    }

    public function atualizarAssinatura(Request $request, Assinatura $assinatura): RedirectResponse
    {
        $assinatura->nome = $this->validarNomeAssinatura($request, $assinatura->id);
        $assinatura->save();

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Assinatura atualizada.');
    }

    public function excluirAssinatura(Assinatura $assinatura): RedirectResponse
    {
        if ($assinatura->alunos()->exists()) {
            throw ValidationException::withMessages([
                'assinatura' => 'Esta assinatura ainda está vinculada a alunos.',
            ]);
        }

        $assinatura->delete();

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Assinatura excluída.');
    }

    private function validarNomeAssinatura(Request $request, ?int $ignorarId = null): string
    {
        $request->merge([
            'nome' => trim((string) $request->input('nome', '')),
        ]);

        $dados = $request->validate([
            'nome' => ['required', 'string', 'max:50', Rule::unique('assinaturas', 'nome')->ignore($ignorarId)],
        ], [
            'nome.required' => 'Informe o nome da assinatura.',
            'nome.max' => 'O nome da assinatura pode ter no máximo 50 caracteres.',
            'nome.unique' => 'Já existe uma assinatura com esse nome.',
        ]);

        if (Assinatura::nomeEmUso($dados['nome'], $ignorarId)) {
            throw ValidationException::withMessages([
                'nome' => 'Já existe uma assinatura com esse nome.',
            ]);
        }

        return $dados['nome'];
    }

    public function atualizarMensalidade(Request $request, Mensalidade $mensalidade): RedirectResponse
    {
        $bruto = str_replace(',', '.', trim((string) $request->input('valor', '')));
        $request->merge(['valor' => $bruto === '' ? null : $bruto]);

        $dados = $request->validate([
            'valor' => ['required', 'numeric', 'gt:0', 'decimal:0,2'],
        ], [
            'valor.required' => 'Informe o valor da mensalidade.',
            'valor.numeric' => 'Informe o valor da mensalidade.',
            'valor.gt' => 'O valor da mensalidade precisa ser maior que zero.',
            'valor.decimal' => 'O valor da mensalidade pode ter no máximo duas casas.',
        ]);

        $mensalidade->definirValor((string) $dados['valor']);

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Mensalidade atualizada.');
    }

    public function atualizarAlertas(Request $request, AlertasTroca $alertas)
    {
        $dados = $request->validate([
            'antecedencia_dias' => ['required', 'integer', 'min:'.AlertasTroca::MINIMO, 'max:'.AlertasTroca::MAXIMO],
        ], [
            'antecedencia_dias.required' => 'Informe a antecedência.',
            'antecedencia_dias.integer' => 'A antecedência precisa ser um número inteiro.',
            'antecedencia_dias.min' => 'A antecedência mínima é 0 dias.',
            'antecedencia_dias.max' => 'A antecedência máxima é 90 dias.',
        ]);

        $alertas->definirAntecedencia((int) $dados['antecedencia_dias']);

        return redirect('/professor/configuracoes')->with('mensagem.sucesso', 'Antecedência dos alertas atualizada.');
    }

    public function limparAlerta(Request $request, AlertasTroca $alertas, int $id): RedirectResponse|HttpResponse
    {
        $atuais = array_column($alertas->lista(), 'id');
        abort_unless(in_array($id, $atuais, true), 404);

        $ocultos = array_map(intval(...), (array) $request->session()->get(AlertasTroca::SESSAO_OCULTOS, []));
        $ocultos[] = $id;
        $request->session()->put(AlertasTroca::SESSAO_OCULTOS, array_values(array_unique($ocultos)));

        return $this->semRecarregar($request);
    }

    public function limparAlertas(Request $request, AlertasTroca $alertas): RedirectResponse|HttpResponse
    {
        $atuais = array_column($alertas->lista(), 'id');
        $ocultos = array_map(intval(...), (array) $request->session()->get(AlertasTroca::SESSAO_OCULTOS, []));
        $request->session()->put(
            AlertasTroca::SESSAO_OCULTOS,
            array_values(array_unique([...$ocultos, ...$atuais])),
        );

        return $this->semRecarregar($request);
    }

    private function semRecarregar(Request $request): RedirectResponse|HttpResponse
    {
        if ($request->expectsJson()) {
            return response()->noContent();
        }

        return back();
    }
}
