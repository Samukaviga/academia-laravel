<?php

namespace App\Http\Controllers;

use App\Support\PushInscricao;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PushInscricaoController extends Controller
{
    public function gravar(Request $request, PushInscricao $inscricao): Response
    {
        $dados = $request->validate([
            'endpoint' => ['required', 'string', 'max:500'],
            'keys' => ['required', 'array'],
            'keys.p256dh' => ['required', 'string', 'max:255'],
            'keys.auth' => ['required', 'string', 'max:255'],
        ]);

        $inscricao->gravar(
            $request->user(),
            $dados['endpoint'],
            $dados['keys']['p256dh'],
            $dados['keys']['auth'],
        );

        return response()->noContent();
    }

    public function apagar(Request $request, PushInscricao $inscricao): Response
    {
        $dados = $request->validate([
            'endpoint' => ['required', 'string', 'max:500'],
        ]);

        $inscricao->apagar($request->user(), $dados['endpoint']);

        return response()->noContent();
    }
}
