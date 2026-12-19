<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->scoped(\App\Support\AvaliacaoFisicaHorario::class);
        $this->app->scoped(\App\Support\AvaliacaoFisicaGrade::class);
        $this->app->scoped(\App\Support\AvaliacaoFisicaMarcacao::class);
        $this->app->scoped(\App\Support\AvaliacaoFisicaTela::class);
        $this->app->bind(\App\Support\PushCliente::class, \App\Support\WebPushCliente::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
