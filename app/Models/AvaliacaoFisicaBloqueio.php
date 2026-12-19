<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AvaliacaoFisicaBloqueio extends Model
{
    protected $table = 'avaliacao_fisica_bloqueios';

    protected $fillable = [
        'data',
        'hora_inicio',
        'hora_fim',
        'motivo',
    ];

    protected function casts(): array
    {
        return [
            'data' => 'date',
        ];
    }

    public function diaInteiro(): bool
    {
        return $this->hora_inicio === null || $this->hora_fim === null;
    }
}
