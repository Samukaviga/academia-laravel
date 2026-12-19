<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MensalidadePagamento extends Model
{
    protected $table = 'mensalidade_pagamentos';

    protected $fillable = [
        'user_id',
        'competencia',
        'valor',
    ];

    protected function casts(): array
    {
        return [
            'valor' => 'decimal:2',
        ];
    }

    public function aluno(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
