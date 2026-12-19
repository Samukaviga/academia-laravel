<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AvaliacaoFisicaAgendamento extends Model
{
    protected $table = 'avaliacao_fisica_agendamentos';

    protected $fillable = [
        'aluno_id',
        'data',
        'hora_inicio',
        'hora_fim',
        'status',
        'marcado_por',
    ];

    protected function casts(): array
    {
        return [
            'data' => 'date',
        ];
    }

    public function aluno(): BelongsTo
    {
        return $this->belongsTo(User::class, 'aluno_id');
    }
}
