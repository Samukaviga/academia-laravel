<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('agrupamento', 'ordem')) {
            Schema::table('agrupamento', function (Blueprint $table) {
                $table->unsignedInteger('ordem')->nullable()->after('nivel');
            });
        }

        DB::statement('
            UPDATE agrupamento
            JOIN (
                SELECT id, ROW_NUMBER() OVER (PARTITION BY tipo, nivel ORDER BY id) AS posicao
                FROM agrupamento
            ) AS ordem_inicial ON ordem_inicial.id = agrupamento.id
            SET agrupamento.ordem = ordem_inicial.posicao
        ');
    }

    public function down(): void
    {
        if (Schema::hasColumn('agrupamento', 'ordem')) {
            Schema::table('agrupamento', function (Blueprint $table) {
                $table->dropColumn('ordem');
            });
        }
    }
};
