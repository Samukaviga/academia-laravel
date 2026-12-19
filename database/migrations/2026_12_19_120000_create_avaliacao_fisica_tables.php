<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('avaliacao_fisica_config', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('duracao_minutos')->default(60);
            $table->unsignedSmallInteger('intervalo_minutos')->default(0);
            $table->timestamps();
        });

        Schema::create('avaliacao_fisica_faixas', function (Blueprint $table) {
            $table->id();
            $table->unsignedTinyInteger('dia_semana');
            $table->time('hora_inicio');
            $table->time('hora_fim');
            $table->timestamps();
        });

        Schema::create('avaliacao_fisica_bloqueios', function (Blueprint $table) {
            $table->id();
            $table->date('data');
            $table->time('hora_inicio')->nullable();
            $table->time('hora_fim')->nullable();
            $table->string('motivo', 120)->nullable();
            $table->timestamps();
        });

        Schema::create('avaliacao_fisica_agendamentos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('aluno_id')->constrained('users')->cascadeOnDelete();
            $table->date('data');
            $table->time('hora_inicio');
            $table->time('hora_fim');
            $table->string('status', 20);
            $table->string('marcado_por', 20);
            $table->timestamps();

            $table->index(['data', 'hora_inicio', 'status']);
            $table->index(['aluno_id', 'status']);
        });

        $agora = now();

        DB::table('avaliacao_fisica_config')->insert([
            'duracao_minutos' => 60,
            'intervalo_minutos' => 0,
            'created_at' => $agora,
            'updated_at' => $agora,
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('avaliacao_fisica_agendamentos');
        Schema::dropIfExists('avaliacao_fisica_bloqueios');
        Schema::dropIfExists('avaliacao_fisica_faixas');
        Schema::dropIfExists('avaliacao_fisica_config');
    }
};
