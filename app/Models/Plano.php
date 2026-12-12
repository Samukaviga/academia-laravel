<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Plano extends Model
{
    protected $table = 'planos';

    protected $fillable = [
        'nome',
        'padrao',
    ];

    protected function casts(): array
    {
        return [
            'padrao' => 'boolean',
        ];
    }

    public function alunos(): HasMany
    {
        return $this->hasMany(User::class, 'plano_id')->where('tipo_usuario', 0);
    }

    public static function padrao(): self
    {
        return static::query()->where('padrao', true)->firstOrFail();
    }

    public static function vincularAlunosSemPlano(): void
    {
        $basico = static::query()->where('padrao', true)->value('id');

        if ($basico === null) {
            return;
        }

        DB::table('users')->where('tipo_usuario', 0)->whereNull('plano_id')->update([
            'plano_id' => $basico,
        ]);
    }

    public static function nomeEmUso(string $nome, ?int $ignorarId = null): bool
    {
        $alvo = mb_strtolower($nome);

        return static::query()
            ->when($ignorarId !== null, fn ($consulta) => $consulta->where('id', '!=', $ignorarId))
            ->get(['nome'])
            ->contains(fn (self $plano) => mb_strtolower($plano->nome) === $alvo);
    }

    public static function opcoes(): array
    {
        return static::query()
            ->orderBy('nome')
            ->get(['id', 'nome'])
            ->map(fn (self $plano) => [
                'id' => $plano->id,
                'nome' => $plano->nome,
            ])
            ->all();
    }
}
