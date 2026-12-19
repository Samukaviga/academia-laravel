<?php

require __DIR__.'/../vendor/autoload.php';

if (! getenv('OPENSSL_CONF')) {
    $candidatos = [
        dirname(PHP_BINARY).DIRECTORY_SEPARATOR.'extras'.DIRECTORY_SEPARATOR.'ssl'.DIRECTORY_SEPARATOR.'openssl.cnf',
        'C:\\php\\extras\\ssl\\openssl.cnf',
    ];

    foreach ($candidatos as $cnf) {
        if (is_file($cnf)) {
            putenv('OPENSSL_CONF='.$cnf);
            break;
        }
    }
}

$chaves = Minishlink\WebPush\VAPID::createVapidKeys();

echo $chaves['publicKey'], PHP_EOL, $chaves['privateKey'], PHP_EOL;
