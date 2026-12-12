<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('planos', function (Blueprint $table) {
            $table->id();
            $table->string('nome', 50)->unique();
            $table->boolean('padrao')->default(false);
            $table->timestamps();
        });

        $agora = now();

        DB::table('planos')->insert([
            ['nome' => 'Básico', 'padrao' => true, 'created_at' => $agora, 'updated_at' => $agora],
            ['nome' => 'Pro', 'padrao' => false, 'created_at' => $agora, 'updated_at' => $agora],
        ]);

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('plano_id')->nullable()->constrained('planos')->restrictOnDelete();
        });

        \App\Models\Plano::vincularAlunosSemPlano();
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('plano_id');
        });

        Schema::dropIfExists('planos');
    }
};
