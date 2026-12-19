<?php

namespace Tests\Feature;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\AvaliacaoFisicaFaixa;
use App\Models\PushInscricao;
use App\Models\User;
use App\Support\PushCliente;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\FakePushCliente;
use Tests\TestCase;

class PushTest extends TestCase
{
    use RefreshDatabase;

    private FakePushCliente $push;

    protected function setUp(): void
    {
        parent::setUp();

        $this->push = new FakePushCliente;
        $this->app->instance(PushCliente::class, $this->push);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_convidado_nao_grava_inscricao(): void
    {
        $this->post('/push/inscricao', $this->corpoInscricao('https://push.example/a'))
            ->assertRedirect('/login');

        $this->assertDatabaseCount('push_inscricoes', 0);
    }

    public function test_aluno_e_professor_gravam_a_propria_inscricao(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($aluno)
            ->postJson('/push/inscricao', $this->corpoInscricao('https://push.example/aluno'))
            ->assertNoContent();

        $this->actingAs($professor)
            ->postJson('/push/inscricao', $this->corpoInscricao('https://push.example/professor'))
            ->assertNoContent();

        $this->assertDatabaseHas('push_inscricoes', [
            'user_id' => $aluno->id,
            'endpoint' => 'https://push.example/aluno',
        ]);
        $this->assertDatabaseHas('push_inscricoes', [
            'user_id' => $professor->id,
            'endpoint' => 'https://push.example/professor',
        ]);
    }

    public function test_usuario_nao_apaga_inscricao_de_outro(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $outro = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->postJson('/push/inscricao', $this->corpoInscricao('https://push.example/aluno'))
            ->assertNoContent();

        $this->actingAs($outro)
            ->deleteJson('/push/inscricao', ['endpoint' => 'https://push.example/aluno'])
            ->assertNoContent();

        $this->assertDatabaseHas('push_inscricoes', [
            'user_id' => $aluno->id,
            'endpoint' => 'https://push.example/aluno',
        ]);
    }

    public function test_sair_apaga_a_inscricao_deste_aparelho(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->postJson('/push/inscricao', $this->corpoInscricao('https://push.example/aluno'))
            ->assertNoContent();

        $this->actingAs($aluno)
            ->deleteJson('/push/inscricao', ['endpoint' => 'https://push.example/aluno'])
            ->assertNoContent();

        $this->assertDatabaseMissing('push_inscricoes', [
            'endpoint' => 'https://push.example/aluno',
        ]);
    }

    public function test_pagina_autenticada_recebe_a_chave_publica(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('vapidPublicKey', config('services.vapid.public_key')));
    }

    public function test_aluno_marca_avaliacao_e_professor_recebe_o_aviso(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1, 'name' => 'Ana']);
        $this->inscrever($professor, 'https://push.example/professor');
        $this->criarFaixaSegunda();

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->assertTrue($this->contemTexto('Ana agendou'));
        $this->assertSame('https://push.example/professor', $this->push->enviados[0]['endpoint']);
    }

    public function test_aluno_cancela_avaliacao_e_professor_recebe_o_aviso(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1, 'name' => 'Ana']);
        $this->inscrever($professor, 'https://push.example/professor');
        $this->criarFaixaSegunda();

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $agendamento = AvaliacaoFisicaAgendamento::query()->firstOrFail();
        $this->push->enviados = [];

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertSessionHasNoErrors();

        $this->assertTrue($this->contemTexto('Ana cancelou'));
        $this->assertSame('https://push.example/professor', $this->push->enviados[0]['endpoint']);
    }

    public function test_professor_marca_cancela_e_reagenda_avisa_o_aluno(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1, 'name' => 'Ana']);
        $this->inscrever($aluno, 'https://push.example/aluno');
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $aluno->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->assertTrue($this->contemTexto('Sua avaliação ficou para'));

        $agendamento = AvaliacaoFisicaAgendamento::query()->firstOrFail();

        $this->actingAs($professor)
            ->put('/professor/avaliacao-fisica/agendamentos/'.$agendamento->id.'/reagendar', [
                'data' => '2026-12-21',
                'hora_inicio' => '10:00',
            ])
            ->assertSessionHasNoErrors();

        $this->assertTrue($this->contemTexto('foi reagendada'));

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertSessionHasNoErrors();

        $this->assertTrue($this->contemTexto('foi cancelada'));
        $this->assertSame(3, $this->push->quantidade());
    }

    public function test_marcar_pago_avisa_o_aluno_quando_o_atraso_sai_do_sino(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => 1,
            'dia_vencimento' => 10,
        ]);
        $this->inscrever($aluno, 'https://push.example/aluno');

        $this->actingAs($professor)
            ->post('/professor/'.$aluno->id.'/aluno/mensalidade/pagar')
            ->assertSessionHasNoErrors();

        $this->assertTrue($this->contemTexto('Sua mensalidade foi registrada.'));
    }

    public function test_gravar_data_troca_na_janela_avisa_o_professor(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => 1,
            'name' => 'Ana',
            'data_troca' => '2026-04-20',
        ]);
        $this->inscrever($professor, 'https://push.example/professor');

        $this->actingAs($professor)
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'plano_id' => $aluno->plano_id,
                'categoria' => 'academia',
                'data_troca' => '2026-03-16',
            ])
            ->assertSessionHasNoErrors();

        $this->assertTrue($this->contemTexto('Ana · Troca'));
    }

    public function test_comando_diario_avisa_atraso_troca_e_lembrete_sem_repetir(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15 08:00:00', 'America/Sao_Paulo'));
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => 1,
            'name' => 'Ana',
            'dia_vencimento' => 10,
            'data_troca' => '2026-03-16',
        ]);
        $this->inscrever($professor, 'https://push.example/professor');
        $this->inscrever($aluno, 'https://push.example/aluno');

        $this->artisan('academia:push-diario')->assertSuccessful();

        $this->assertTrue($this->contemTexto('Mensalidade atrasada'));
        $this->assertTrue($this->contemTexto('Troca 16/03/2026'));
        $this->assertTrue($this->contemTexto('Lembrete FocusFit') || $this->contemTitulo('Lembrete FocusFit'));

        $primeira = $this->push->quantidade();
        $this->assertGreaterThan(0, $primeira);

        $this->artisan('academia:push-diario')->assertSuccessful();

        $this->assertSame($primeira, $this->push->quantidade());
    }

    public function test_service_worker_trata_push_e_clique(): void
    {
        $this->get('/sw.js')->assertOk();

        $sw = (string) file_get_contents(public_path('sw.js'));

        $this->assertStringContainsString("addEventListener('push'", $sw);
        $this->assertStringContainsString("addEventListener('notificationclick'", $sw);
        $this->assertStringContainsString('showNotification', $sw);
    }

    public function test_aluno_nao_abre_rota_de_professor(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->get('/professor')
            ->assertRedirect('/alunos');
    }

    /**
     * @return array{endpoint: string, keys: array{p256dh: string, auth: string}}
     */
    private function corpoInscricao(string $endpoint): array
    {
        return [
            'endpoint' => $endpoint,
            'keys' => [
                'p256dh' => 'p256dh-teste',
                'auth' => 'auth-teste',
            ],
        ];
    }

    private function inscrever(User $usuario, string $endpoint): void
    {
        PushInscricao::query()->create([
            'user_id' => $usuario->id,
            'endpoint' => $endpoint,
            'p256dh' => 'p256dh-teste',
            'auth' => 'auth-teste',
        ]);
    }

    private function criarFaixaSegunda(): void
    {
        AvaliacaoFisicaFaixa::query()->create([
            'dia_semana' => 1,
            'hora_inicio' => '08:00:00',
            'hora_fim' => '12:00:00',
        ]);
    }

    private function contemTexto(string $trecho): bool
    {
        foreach ($this->push->payloads() as $payload) {
            if (str_contains((string) ($payload['body'] ?? ''), $trecho)) {
                return true;
            }
        }

        return false;
    }

    private function contemTitulo(string $titulo): bool
    {
        foreach ($this->push->payloads() as $payload) {
            if (($payload['title'] ?? '') === $titulo) {
                return true;
            }
        }

        return false;
    }
}
