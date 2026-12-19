<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AvaliacaoFisicaFaixa extends Model
{
    protected $table = 'avaliacao_fisica_faixas';

    protected $fillable = [
        'dia_semana',
        'hora_inicio',
        'hora_fim',
    ];

    protected function casts(): array
    {
        return [
            'dia_semana' => 'integer',
        ];
    }
}
