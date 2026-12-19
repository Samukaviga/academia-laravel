<?php

namespace Tests\Support;

use App\Support\PushCliente;

class FakePushCliente implements PushCliente
{
    /** @var list<array{endpoint: string, payload: array<string, mixed>}> */
    public array $enviados = [];

    public function enviar(string $endpoint, string $p256dh, string $auth, string $payload): string
    {
        $dados = json_decode($payload, true);

        $this->enviados[] = [
            'endpoint' => $endpoint,
            'payload' => is_array($dados) ? $dados : [],
        ];

        return 'ok';
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function payloads(): array
    {
        return array_column($this->enviados, 'payload');
    }

    public function quantidade(): int
    {
        return count($this->enviados);
    }
}
