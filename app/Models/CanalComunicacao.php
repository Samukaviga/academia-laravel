<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CanalComunicacao extends Model
{
    protected $table = 'canais_comunicacao';

    protected $fillable = [
        'whatsapp',
        'telefone',
        'email',
        'instagram',
        'facebook',
        'tiktok',
        'youtube',
        'site',
    ];
}
