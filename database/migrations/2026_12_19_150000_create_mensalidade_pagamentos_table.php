<?php

use Carbon\Carbon;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mensalidade_pagamentos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('competencia', 7);
            $table->decimal('valor', 10, 2)->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'competencia']);
        });

        $atual = Carbon::today()->format('Y-m');
        $proximo = Carbon::today()->startOfMonth()->addMonth()->format('Y-m');
        $valor = $this->valorAtual();
        $agora = now();

        $alunos = DB::table('users')
            ->where('tipo_usuario', 0)
            ->whereNotNull('mensalidade_paga_ate')
            ->where('mensalidade_paga_ate', '>=', $atual)
            ->get(['id', 'mensalidade_paga_ate']);

        foreach ($alunos as $aluno) {
            $this->gravar((int) $aluno->id, $atual, $valor, $agora);

            if ($aluno->mensalidade_paga_ate >= $proximo) {
                $this->gravar((int) $aluno->id, $proximo, $valor, $agora);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('mensalidade_pagamentos');
    }

    private function valorAtual(): ?string
    {
        $valor = DB::table('configuracoes')->where('chave', 'mensalidade.valor')->value('valor');
        $texto = trim((string) $valor);

        if ($valor === null || $texto === '' || ! is_numeric($texto) || (float) $texto <= 0) {
            return null;
        }

        return number_format((float) $texto, 2, '.', '');
    }

    private function gravar(int $userId, string $competencia, ?string $valor, mixed $agora): void
    {
        DB::table('mensalidade_pagamentos')->insert([
            'user_id' => $userId,
            'competencia' => $competencia,
            'valor' => $valor,
            'created_at' => $agora,
            'updated_at' => $agora,
        ]);
    }
};
