<?php

namespace App\Http\Middleware;

use App\Support\AlertasTroca;
use App\Support\AvaliacaoFisicaAgenda;
use App\Support\Mensalidade;
use App\Support\PushInscricao;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'tipo_usuario' => (int) $user->tipo_usuario,
                    'treino_adicional' => (bool) $user->treino_adicional,
                ] : null,
            ],
            'flash' => [
                'mensagemSucesso' => fn () => $request->session()->get('mensagem.sucesso')
                    ?: $request->session()->get('mensagemSucesso'),
                'status' => fn () => $request->session()->get('status'),
            ],
            'alertasTroca' => fn () => ($user && (int) $user->tipo_usuario === 1)
                ? app(AlertasTroca::class)->listaVisivel(
                    (array) $request->session()->get(AlertasTroca::SESSAO_OCULTOS, []),
                )
                : [],
            'agendamentoAvaliacao' => fn () => app(AvaliacaoFisicaAgenda::class)->avisoAluno($user),
            'mensalidadeAtrasada' => fn () => ($user && (int) $user->tipo_usuario === 0)
                ? app(Mensalidade::class)->avisoAluno($user)
                : null,
            'alertasMensalidade' => fn () => ($user && (int) $user->tipo_usuario === 1)
                ? app(Mensalidade::class)->listaAtrasadas()
                : [],
            'alertasAvaliacao' => fn () => app(AvaliacaoFisicaAgenda::class)->avisosProfessor($user),
            'vapidPublicKey' => fn () => $user ? app(PushInscricao::class)->chavePublica() : null,
        ];
    }
}
