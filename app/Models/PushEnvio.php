<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PushEnvio extends Model
{
    protected $table = 'push_envios';

    public $timestamps = false;

    protected $fillable = [
        'chave',
        'enviado_em',
    ];

    protected function casts(): array
    {
        return [
            'enviado_em' => 'datetime',
        ];
    }
}
