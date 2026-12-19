<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('push_inscricoes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('endpoint', 500)->unique();
            $table->string('p256dh', 255);
            $table->string('auth', 255);
            $table->timestamps();
        });

        Schema::create('push_envios', function (Blueprint $table) {
            $table->id();
            $table->string('chave', 120)->unique();
            $table->timestamp('enviado_em');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('push_envios');
        Schema::dropIfExists('push_inscricoes');
    }
};
