<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE avaliacao_fisica_agendamentos
            ADD COLUMN chave_agendado VARCHAR(40)
            GENERATED ALWAYS AS (
                CASE
                    WHEN status = 'agendado' THEN CONCAT(`data`, ' ', `hora_inicio`)
                    ELSE NULL
                END
            ) STORED
        ");

        DB::statement('
            CREATE UNIQUE INDEX avaliacao_fisica_agendamentos_chave_agendado_unique
            ON avaliacao_fisica_agendamentos (chave_agendado)
        ');
    }

    public function down(): void
    {
        Schema::table('avaliacao_fisica_agendamentos', function ($table) {
            $table->dropUnique('avaliacao_fisica_agendamentos_chave_agendado_unique');
            $table->dropColumn('chave_agendado');
        });
    }
};
