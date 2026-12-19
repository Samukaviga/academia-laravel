<?php

namespace Tests\Feature;

use App\Models\Assinatura;
use App\Models\Plano;
use App\Models\User;
use App\Support\Mensalidade;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MensalidadeTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_configuracoes_gravam_o_valor_e_recusam_vazio_ou_zero(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->get('/professor/configuracoes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/Configuracoes')
                ->where('mensalidadeValor', ''));

        $this->actingAs($professor)
            ->put('/professor/configuracoes/mensalidade', ['valor' => '120,50'])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Mensalidade atualizada.');

        $this->assertDatabaseHas('configuracoes', [
            'chave' => Mensalidade::CHAVE,
            'valor' => '120.50',
        ]);

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->put('/professor/configuracoes/mensalidade', ['valor' => ''])
            ->assertSessionHasErrors('valor')
            ->assertRedirect('/professor/configuracoes');

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->put('/professor/configuracoes/mensalidade', ['valor' => '0'])
            ->assertSessionHasErrors('valor')
            ->assertRedirect('/professor/configuracoes');

        $this->assertDatabaseHas('configuracoes', [
            'chave' => Mensalidade::CHAVE,
            'valor' => '120.50',
        ]);
    }

    public function test_professor_grava_o_dia_de_vencimento_e_recusa_fora_do_intervalo(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $plano = Plano::padrao();

        $this->actingAs($professor)
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'plano_id' => $plano->id,
                'categoria' => 'academia',
                'dia_vencimento' => 10,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/'.$aluno->id.'/aluno');

        $this->assertSame(10, $aluno->fresh()->dia_vencimento);
        $this->assertDatabaseCount('treino_alteracao', 0);

        $this->actingAs($professor)
            ->from('/professor/'.$aluno->id.'/aluno/editar')
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'plano_id' => $plano->id,
                'categoria' => 'academia',
                'dia_vencimento' => 0,
            ])
            ->assertSessionHasErrors('dia_vencimento');

        $this->actingAs($professor)
            ->from('/professor/'.$aluno->id.'/aluno/editar')
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'plano_id' => $plano->id,
                'categoria' => 'academia',
                'dia_vencimento' => 32,
            ])
            ->assertSessionHasErrors('dia_vencimento');

        $this->assertSame(10, $aluno->fresh()->dia_vencimento);
    }

    public function test_sem_pagamento_o_mes_atual_e_devendo_e_marcar_pago_vira_pago(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'dia_vencimento' => 10]);

        $this->actingAs($professor)
            ->get('/professor/'.$aluno->id.'/aluno')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidade.dia', '10')
                ->where('mensalidade.valor', '—')
                ->where('mensalidade.status', 'Devendo')
                ->where('mensalidade.pago', false)
                ->where('mensalidade.pago_ate', null));

        $this->actingAs($professor)
            ->post('/professor/'.$aluno->id.'/aluno/mensalidade/pagar')
            ->assertRedirect('/professor/'.$aluno->id.'/aluno');

        $this->assertSame('2026-03', $aluno->fresh()->mensalidade_paga_ate);
        $this->assertDatabaseHas('mensalidade_pagamentos', [
            'user_id' => $aluno->id,
            'competencia' => '2026-03',
            'valor' => null,
        ]);
        $this->assertDatabaseCount('treino_alteracao', 0);

        $this->actingAs($professor)
            ->get('/professor/'.$aluno->id.'/aluno')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidade.status', 'Pago')
                ->where('mensalidade.pago', true)
                ->where('mensalidade.pago_ate', null));
    }

    public function test_marcar_pago_grava_o_valor_da_mensalidade_no_historico(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        app(Mensalidade::class)->definirValor('95.00');

        $this->actingAs($professor)
            ->post('/professor/'.$aluno->id.'/aluno/mensalidade/pagar')
            ->assertRedirect('/professor/'.$aluno->id.'/aluno');

        $this->assertDatabaseHas('mensalidade_pagamentos', [
            'user_id' => $aluno->id,
            'competencia' => '2026-03',
            'valor' => '95.00',
        ]);
    }

    public function test_na_virada_do_mes_quem_pagou_so_o_mes_anterior_volta_a_devendo(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-20', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'mensalidade_paga_ate' => '2026-03',
        ]);

        Carbon::setTestNow(Carbon::parse('2026-04-01', 'America/Sao_Paulo'));

        $this->actingAs($professor)
            ->get('/professor/'.$aluno->id.'/aluno')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidade.status', 'Devendo')
                ->where('mensalidade.pago', false));
    }

    public function test_antecipar_o_proximo_mes_mantem_pago_quando_esse_mes_chega(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-20', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'mensalidade_paga_ate' => '2026-03',
        ]);

        $this->actingAs($professor)
            ->post('/professor/'.$aluno->id.'/aluno/mensalidade/antecipar')
            ->assertRedirect('/professor/'.$aluno->id.'/aluno');

        $this->assertSame('2026-04', $aluno->fresh()->mensalidade_paga_ate);
        $this->assertDatabaseHas('mensalidade_pagamentos', [
            'user_id' => $aluno->id,
            'competencia' => '2026-04',
        ]);
        $this->assertDatabaseMissing('mensalidade_pagamentos', [
            'user_id' => $aluno->id,
            'competencia' => '2026-03',
        ]);
        $this->assertDatabaseCount('treino_alteracao', 0);

        $this->actingAs($professor)
            ->get('/professor/'.$aluno->id.'/aluno')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidade.status', 'Pago')
                ->where('mensalidade.pago_ate', '04/2026'));

        Carbon::setTestNow(Carbon::parse('2026-04-01', 'America/Sao_Paulo'));

        $this->actingAs($professor)
            ->get('/professor/'.$aluno->id.'/aluno')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidade.status', 'Pago')
                ->where('mensalidade.pago', true)
                ->where('mensalidade.pago_ate', null));
    }

    public function test_assinante_nao_recebe_as_acoes_nem_entra_no_filtro_de_pagamento(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        $academiaPago = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Academia Pago',
            'dia_vencimento' => 5,
            'mensalidade_paga_ate' => '2026-03',
        ]);
        $academiaDevendo = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Academia Devendo',
            'dia_vencimento' => 8,
        ]);
        $assinante = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'No Wellhub',
            'categoria' => 'assinante',
            'assinatura_id' => $wellhub->id,
            'dia_vencimento' => 12,
            'mensalidade_paga_ate' => '2026-03',
        ]);

        $this->actingAs($professor)
            ->get('/professor/'.$assinante->id.'/aluno')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('mensalidade', null));

        $this->actingAs($professor)
            ->post('/professor/'.$assinante->id.'/aluno/mensalidade/pagar')
            ->assertNotFound();

        $this->actingAs($professor)
            ->post('/professor/'.$assinante->id.'/aluno/mensalidade/antecipar')
            ->assertNotFound();

        $this->actingAs($professor)
            ->get('/professor/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('alunos.data', 3)
                ->where('alunos.data.0.name', 'No Wellhub')
                ->where('alunos.data.0.vencimento', '—')
                ->where('alunos.data.0.pagamento', '—')
                ->where('alunos.data.1.name', 'Academia Devendo')
                ->where('alunos.data.1.vencimento', '8')
                ->where('alunos.data.1.pagamento', 'Devendo')
                ->where('alunos.data.2.name', 'Academia Pago')
                ->where('alunos.data.2.vencimento', '5')
                ->where('alunos.data.2.pagamento', 'Pago')
                ->where('contadores.total', 3));

        $this->actingAs($professor)
            ->get('/professor/alunos?pagamento=pago')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('pagamento', 'pago')
                ->has('alunos.data', 1)
                ->where('alunos.data.0.name', 'Academia Pago')
                ->where('contadores.total', 3));

        $this->actingAs($professor)
            ->get('/professor/alunos?pagamento=devendo')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('pagamento', 'devendo')
                ->has('alunos.data', 1)
                ->where('alunos.data.0.name', 'Academia Devendo'));

        $this->actingAs($professor)
            ->post('/professor/pesquisar', ['pagamento' => 'pago'])
            ->assertRedirect('/professor/alunos?pagamento=pago');

        $this->assertSame('2026-03', $assinante->fresh()->mensalidade_paga_ate);
        $this->assertSame(12, $assinante->fresh()->dia_vencimento);
        $this->assertNotNull($academiaPago->fresh());
        $this->assertNotNull($academiaDevendo->fresh());
    }

    public function test_home_do_aluno_nao_mostra_mensalidade(): void
    {
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => 10,
            'mensalidade_paga_ate' => '2026-03',
        ]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/Index')
                ->missing('aluno.dia_vencimento')
                ->missing('aluno.mensalidade_paga_ate')
                ->missing('mensalidade')
                ->missing('aluno.mensalidade'));
    }

    public function test_aluno_autenticado_nao_abre_as_rotas_de_mensalidade(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->put('/professor/configuracoes/mensalidade', ['valor' => '99.90'])
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->post('/professor/'.$aluno->id.'/aluno/mensalidade/pagar')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->post('/professor/'.$aluno->id.'/aluno/mensalidade/antecipar')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->assertDatabaseMissing('configuracoes', ['chave' => Mensalidade::CHAVE]);
        $this->assertNull($aluno->fresh()->mensalidade_paga_ate);
    }

    public function test_aluno_nao_altera_vencimento_nem_pagamento_pelo_proprio_formulario(): void
    {
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => 10,
            'mensalidade_paga_ate' => '2026-03',
        ]);

        $this->actingAs($aluno)
            ->from('/alunos')
            ->put("/alunos/{$aluno->id}/atualizar", [
                'name' => $aluno->name,
                'data_nascimento' => '2000-01-15',
                'saude_medicamento' => '',
                'objetivo' => '',
                'dia_vencimento' => 20,
                'mensalidade_paga_ate' => '2026-12',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/alunos');

        $aluno->refresh();
        $this->assertSame(10, $aluno->dia_vencimento);
        $this->assertSame('2026-03', $aluno->mensalidade_paga_ate);
    }

    public function test_cadastro_entra_sem_dia_e_sem_pagamento(): void
    {
        $this->post('/register', [
            'name' => 'Novo Aluno',
            'email' => 'novo-mensalidade@example.com',
            'nascimento' => '2000-01-01',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('users', [
            'email' => 'novo-mensalidade@example.com',
            'categoria' => 'academia',
            'dia_vencimento' => null,
            'mensalidade_paga_ate' => null,
        ]);
    }

    public function test_trocar_para_assinante_conserva_vencimento_e_pagamento(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => 15,
            'mensalidade_paga_ate' => '2026-03',
        ]);

        $this->actingAs($professor)
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'plano_id' => Plano::padrao()->id,
                'categoria' => 'assinante',
                'assinatura_id' => $wellhub->id,
                'dia_vencimento' => 1,
            ])
            ->assertSessionHasNoErrors();

        $aluno->refresh();
        $this->assertSame('assinante', $aluno->categoria);
        $this->assertSame(15, $aluno->dia_vencimento);
        $this->assertSame('2026-03', $aluno->mensalidade_paga_ate);
    }
}
