<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AvaliacaoFisicaConfig extends Model
{
    protected $table = 'avaliacao_fisica_config';

    protected $fillable = [
        'duracao_minutos',
        'intervalo_minutos',
    ];

    protected function casts(): array
    {
        return [
            'duracao_minutos' => 'integer',
            'intervalo_minutos' => 'integer',
        ];
    }
}
