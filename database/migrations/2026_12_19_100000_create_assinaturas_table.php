<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assinaturas', function (Blueprint $table) {
            $table->id();
            $table->string('nome', 50)->unique();
            $table->timestamps();
        });

        $agora = now();

        DB::table('assinaturas')->insert([
            ['nome' => 'Wellhub', 'created_at' => $agora, 'updated_at' => $agora],
            ['nome' => 'TotalPass', 'created_at' => $agora, 'updated_at' => $agora],
        ]);

        Schema::table('users', function (Blueprint $table) {
            $table->string('categoria', 20)->nullable();
            $table->foreignId('assinatura_id')->nullable()->constrained('assinaturas')->restrictOnDelete();
        });

        DB::table('users')->where('tipo_usuario', 0)->update([
            'categoria' => 'academia',
            'assinatura_id' => null,
        ]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('assinatura_id');
            $table->dropColumn('categoria');
        });

        Schema::dropIfExists('assinaturas');
    }
};
