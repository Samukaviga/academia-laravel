<?php

namespace App\Support;

interface PushCliente
{
    /**
     * @return 'ok'|'expirada'|'falha'
     */
    public function enviar(string $endpoint, string $p256dh, string $auth, string $payload): string;
}
