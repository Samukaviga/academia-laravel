<?php

namespace App\Support;

use App\Models\PushEnvio as PushEnvioModel;
use App\Models\PushInscricao;
use App\Models\User;
use Illuminate\Support\Carbon;

class PushEnvio
{
    public function __construct(
        private PushCliente $cliente,
    ) {}

    public function paraUsuario(User $usuario, string $titulo, string $corpo, string $url, string $tag): void
    {
        $payload = json_encode([
            'title' => $titulo,
            'body' => $corpo,
            'url' => $url,
            'tag' => $tag,
        ], JSON_UNESCAPED_UNICODE);

        if (! is_string($payload)) {
            return;
        }

        $inscricoes = PushInscricao::query()->where('user_id', $usuario->id)->get();

        foreach ($inscricoes as $inscricao) {
            $resultado = $this->cliente->enviar(
                $inscricao->endpoint,
                $inscricao->p256dh,
                $inscricao->auth,
                $payload,
            );

            if ($resultado === 'expirada') {
                $inscricao->delete();
            }
        }
    }

    public function paraProfessores(string $titulo, string $corpo, string $url, string $tag): void
    {
        User::query()
            ->where('tipo_usuario', 1)
            ->orderBy('id')
            ->get()
            ->each(fn (User $professor) => $this->paraUsuario($professor, $titulo, $corpo, $url, $tag));
    }

    public function jaEnviou(string $chave): bool
    {
        return PushEnvioModel::query()->where('chave', $chave)->exists();
    }

    public function registrar(string $chave): void
    {
        PushEnvioModel::query()->firstOrCreate(
            ['chave' => $chave],
            ['enviado_em' => Carbon::now()],
        );
    }
}
