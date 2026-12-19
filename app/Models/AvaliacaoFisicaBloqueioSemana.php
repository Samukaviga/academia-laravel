<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AvaliacaoFisicaBloqueioSemana extends Model
{
    protected $table = 'avaliacao_fisica_bloqueios_semana';

    protected $fillable = [
        'dia_semana',
        'hora_inicio',
        'hora_fim',
        'motivo',
    ];

    protected function casts(): array
    {
        return [
            'dia_semana' => 'integer',
        ];
    }

    public function diaInteiro(): bool
    {
        return false;
    }
}
