<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('treino_alteracao', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_aluno')->constrained('users')->cascadeOnDelete();
            $table->foreignId('id_professor')->nullable()->constrained('users')->nullOnDelete();
            $table->string('professor')->nullable();
            $table->string('acao', 20);
            $table->string('tipo', 8)->nullable();
            $table->text('descricao');
            $table->timestamps();

            $table->index(['id_aluno', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('treino_alteracao');
    }
};
