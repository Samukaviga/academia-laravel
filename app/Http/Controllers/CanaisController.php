<?php

namespace App\Http\Controllers;

use App\Support\CanaisComunicacao;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class CanaisController extends Controller
{
    public function professor(CanaisComunicacao $canais): Response
    {
        return Inertia::render('Professor/Canais', [
            'canais' => $canais->valores(),
        ]);
    }

    public function atualizar(Request $request, CanaisComunicacao $canais): RedirectResponse
    {
        $canais->gravar($canais->validar($request));

        return redirect('/professor/canais')->with('mensagem.sucesso', 'Canais atualizados.');
    }

    public function aluno(CanaisComunicacao $canais): Response|RedirectResponse
    {
        if ((int) Auth::user()->tipo_usuario === 1) {
            return redirect('/professor');
        }

        return Inertia::render('Aluno/Canais', [
            'canais' => $canais->paraAluno(),
        ]);
    }
}
