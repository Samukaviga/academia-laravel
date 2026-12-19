<?php

namespace App\Support;

use App\Models\PushInscricao as PushInscricaoModel;
use App\Models\User;

class PushInscricao
{
    public function gravar(User $usuario, string $endpoint, string $p256dh, string $auth): void
    {
        PushInscricaoModel::query()->updateOrCreate(
            ['endpoint' => $endpoint],
            [
                'user_id' => $usuario->id,
                'p256dh' => $p256dh,
                'auth' => $auth,
            ],
        );
    }

    public function apagar(User $usuario, string $endpoint): void
    {
        PushInscricaoModel::query()
            ->where('user_id', $usuario->id)
            ->where('endpoint', $endpoint)
            ->delete();
    }

    public function chavePublica(): ?string
    {
        $chave = trim((string) config('services.vapid.public_key'));

        return $chave !== '' ? $chave : null;
    }
}
