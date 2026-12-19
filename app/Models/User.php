<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Models\Treino;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

  
    protected $fillable = [
        'name',
        'email',
        'password',
        'id_professor',
        'objetivo',
        'data_inicio',
        'data_troca',
        'data_nascimento',
        'saude_medicamento',
        'tipo_usuario',
        'treino_adicional',
        'ativo',
        'plano_id',
        'categoria',
        'assinatura_id',
        'dia_vencimento',
        'mensalidade_paga_ate',
    ];


    protected $attributes = [
        'tipo_usuario' => 0, 
    ];

    public function treinos()
    {
        return $this->hasMany(Treino::class, 'id_user');
    }

    public function plano()
    {
        return $this->belongsTo(Plano::class, 'plano_id');
    }

    public function assinatura()
    {
        return $this->belongsTo(Assinatura::class, 'assinatura_id');
    }

    public function avaliacoesFisicas()
    {
        return $this->hasMany(AvaliacaoFisicaAgendamento::class, 'aluno_id');
    }

    public function mensalidadePagamentos()
    {
        return $this->hasMany(MensalidadePagamento::class, 'user_id');
    }

    public function rotuloCategoria(): string
    {
        if ($this->categoria === 'assinante') {
            return $this->assinatura?->nome ?? '—';
        }

        return 'Academia';
    }


    protected $hidden = [
        'password',
        'remember_token',
    ];

 
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'nascimento' => 'date',
            'ativo' => 'boolean',
            'dia_vencimento' => 'integer',
        ];
    }
}
