<?php

namespace App\Console\Commands;

use App\Support\PushAvisos;
use Illuminate\Console\Command;

class PushDiarioCommand extends Command
{
    protected $signature = 'academia:push-diario';

    protected $description = 'Envia avisos de virada do dia e o lembrete do sino';

    public function handle(PushAvisos $avisos): int
    {
        $avisos->diario();

        return self::SUCCESS;
    }
}
