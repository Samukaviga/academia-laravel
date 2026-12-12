<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('treino', function (Blueprint $table) {
            $table->string('repeticao', 50)->nullable()->after('serie');
        });

        Schema::table('agrupamento', function (Blueprint $table) {
            $table->string('repeticao', 50)->nullable()->after('serie');
        });
    }

    public function down(): void
    {
        Schema::table('treino', function (Blueprint $table) {
            $table->dropColumn('repeticao');
        });

        Schema::table('agrupamento', function (Blueprint $table) {
            $table->dropColumn('repeticao');
        });
    }
};
