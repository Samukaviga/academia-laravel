<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Assinatura extends Model
{
    protected $table = 'assinaturas';

    protected $fillable = [
        'nome',
    ];

    public function alunos(): HasMany
    {
        return $this->hasMany(User::class, 'assinatura_id')->where('tipo_usuario', 0);
    }

    public static function nomeEmUso(string $nome, ?int $ignorarId = null): bool
    {
        $alvo = mb_strtolower($nome);

        return static::query()
            ->when($ignorarId !== null, fn ($consulta) => $consulta->where('id', '!=', $ignorarId))
            ->get(['nome'])
            ->contains(fn (self $assinatura) => mb_strtolower($assinatura->nome) === $alvo);
    }

    public static function opcoes(): array
    {
        return static::query()
            ->orderBy('nome')
            ->get(['id', 'nome'])
            ->map(fn (self $assinatura) => [
                'id' => $assinatura->id,
                'nome' => $assinatura->nome,
            ])
            ->all();
    }
}
