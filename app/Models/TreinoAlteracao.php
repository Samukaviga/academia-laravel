<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TreinoAlteracao extends Model
{
    protected $table = 'treino_alteracao';

    protected $fillable = [
        'id_aluno',
        'id_professor',
        'professor',
        'acao',
        'tipo',
        'descricao',
    ];
}
