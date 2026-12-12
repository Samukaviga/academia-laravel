<?php

namespace App\Http\Controllers;

use App\Support\AlertasTroca;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class ConfiguracaoController extends Controller
{
    public function index(AlertasTroca $alertas): Response
    {
        return Inertia::render('Professor/Configuracoes', [
            'antecedenciaDias' => $alertas->antecedencia(),
        ]);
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
