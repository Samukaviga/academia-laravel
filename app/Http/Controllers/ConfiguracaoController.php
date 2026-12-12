<?php

namespace App\Http\Controllers;

use App\Support\AlertasTroca;
use Illuminate\Http\Request;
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
}
