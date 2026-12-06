<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('treino', 'ordem')) {
            Schema::table('treino', function (Blueprint $table) {
                $table->unsignedInteger('ordem')->nullable()->after('tipo');
            });
        }

        DB::statement('
            UPDATE treino
            JOIN (
                SELECT id, ROW_NUMBER() OVER (PARTITION BY id_user, tipo ORDER BY id) AS posicao
                FROM treino
            ) AS ordem_inicial ON ordem_inicial.id = treino.id
            SET treino.ordem = ordem_inicial.posicao
        ');
    }

    public function down(): void
    {
        if (Schema::hasColumn('treino', 'ordem')) {
            Schema::table('treino', function (Blueprint $table) {
                $table->dropColumn('ordem');
            });
        }
    }
};
