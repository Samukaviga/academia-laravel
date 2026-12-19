<?php

namespace Tests\Feature;

use Tests\TestCase;

class PwaTest extends TestCase
{
    public function test_login_inclui_manifesto_e_icones_do_pwa(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertSee('rel="manifest"', false)
            ->assertSee('/manifest.webmanifest', false)
            ->assertSee('theme-color', false)
            ->assertSee('apple-touch-icon', false)
            ->assertSee('viewport-fit=cover', false)
            ->assertSee('apple-mobile-web-app-capable', false);
    }

    public function test_manifesto_declara_focusfit_standalone_e_icones(): void
    {
        $resposta = $this->get('/manifest.webmanifest');

        $resposta->assertOk();
        $this->assertStringContainsString('application/manifest+json', (string) $resposta->headers->get('Content-Type'));

        $manifesto = json_decode((string) file_get_contents(public_path('manifest.webmanifest')), true);

        $this->assertIsArray($manifesto);
        $this->assertSame('Academia FocusFit', $manifesto['name']);
        $this->assertSame('FocusFit', $manifesto['short_name']);
        $this->assertSame('standalone', $manifesto['display']);
        $this->assertSame('/', $manifesto['start_url']);
        $this->assertSame('/', $manifesto['scope']);
        $this->assertSame('pt-BR', $manifesto['lang']);

        $tamanhos = collect($manifesto['icons'])->pluck('sizes')->all();
        $this->assertContains('192x192', $tamanhos);
        $this->assertContains('512x512', $tamanhos);

        $this->assertFileExists(public_path('icons/icon-192.png'));
        $this->assertFileExists(public_path('icons/icon-512.png'));
        $this->assertFileExists(public_path('icons/icon-512-maskable.png'));
        $this->assertFileExists(public_path('icons/apple-touch-icon.png'));
    }

    public function test_service_worker_nao_cacheia_escrita_e_cai_na_pagina_offline(): void
    {
        $this->get('/sw.js')
            ->assertOk()
            ->assertHeader('Service-Worker-Allowed', '/');

        $sw = file_get_contents(public_path('sw.js'));

        $this->assertNotFalse($sw);
        $this->assertStringContainsString("pedido.method !== 'GET'", $sw);
        $this->assertStringContainsString("pedido.headers.get('X-Inertia')", $sw);
        $this->assertStringContainsString("pedido.mode === 'navigate'", $sw);
        $this->assertStringContainsString('/offline.html', $sw);
        $this->assertStringContainsString('/storage/assets/gifs/', $sw);
        $this->assertStringContainsString('/build/', $sw);
        $this->assertStringContainsString('GIF_MAX = 40', $sw);
        $this->assertStringContainsString("addEventListener('push'", $sw);
        $this->assertStringContainsString("addEventListener('notificationclick'", $sw);
    }

    public function test_pagina_offline_pede_rede_para_treino(): void
    {
        $this->get('/offline.html')->assertOk();

        $html = (string) file_get_contents(public_path('offline.html'));

        $this->assertStringContainsString('Sem conexão', $html);
        $this->assertStringContainsString('marcar exercício e concluir', $html);
        $this->assertStringContainsString('Tentar de novo', $html);
    }
}
