<?php

namespace App\Support;

use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;
use Throwable;

class WebPushCliente implements PushCliente
{
    public function enviar(string $endpoint, string $p256dh, string $auth, string $payload): string
    {
        $publica = trim((string) config('services.vapid.public_key'));
        $privada = trim((string) config('services.vapid.private_key'));
        $assunto = trim((string) config('services.vapid.subject'));

        if ($publica === '' || $privada === '' || $assunto === '') {
            return 'falha';
        }

        $this->garantirOpenSsl();

        try {
            $webPush = new WebPush([
                'VAPID' => [
                    'subject' => $assunto,
                    'publicKey' => $publica,
                    'privateKey' => $privada,
                ],
            ]);

            $relatorio = $webPush->sendOneNotification(
                Subscription::create([
                    'endpoint' => $endpoint,
                    'keys' => [
                        'p256dh' => $p256dh,
                        'auth' => $auth,
                    ],
                ]),
                $payload,
            );

            if ($relatorio->isSuccess()) {
                return 'ok';
            }

            if ($relatorio->isSubscriptionExpired()) {
                return 'expirada';
            }

            return 'falha';
        } catch (Throwable) {
            return 'falha';
        }
    }

    private function garantirOpenSsl(): void
    {
        if (getenv('OPENSSL_CONF')) {
            return;
        }

        $candidatos = [
            dirname(PHP_BINARY).DIRECTORY_SEPARATOR.'extras'.DIRECTORY_SEPARATOR.'ssl'.DIRECTORY_SEPARATOR.'openssl.cnf',
            'C:\\php\\extras\\ssl\\openssl.cnf',
        ];

        foreach ($candidatos as $cnf) {
            if (is_file($cnf)) {
                putenv('OPENSSL_CONF='.$cnf);

                return;
            }
        }
    }
}
