<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\AlertasTroca;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ConfiguracoesAlertasTest extends TestCase
{
    use RefreshDatabase;

    public function test_professor_ve_antecedencia_padrao(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->get('/professor/configuracoes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/Configuracoes')
                ->where('antecedenciaDias', 7)
                ->has('alertasTroca', 0));
    }

    public function test_professor_grava_antecedencia_valida(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->put('/professor/configuracoes/alertas', ['antecedencia_dias' => 0])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Antecedência dos alertas atualizada.');

        $this->assertDatabaseHas('configuracoes', [
            'chave' => AlertasTroca::CHAVE,
            'valor' => '0',
        ]);

        $this->actingAs($professor)
            ->get('/professor/configuracoes')
            ->assertInertia(fn (Assert $page) => $page->where('antecedenciaDias', 0));
    }

    public function test_professor_nao_grava_antecedencia_fora_do_intervalo(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->put('/professor/configuracoes/alertas', ['antecedencia_dias' => 91])
            ->assertSessionHasErrors('antecedencia_dias')
            ->assertRedirect('/professor/configuracoes');

        $this->assertDatabaseMissing('configuracoes', [
            'chave' => AlertasTroca::CHAVE,
        ]);
    }

    public function test_aluno_nao_acessa_configuracoes(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->get('/professor/configuracoes')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->put('/professor/configuracoes/alertas', ['antecedencia_dias' => 3])
            ->assertRedirect('/alunos');
    }

    public function test_sino_lista_quem_esta_na_janela(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $hoje = Carbon::today();

        $atrasado = User::factory()->create([
            'name' => 'Atrasado Silva',
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => $hoje->copy()->subDays(2)->toDateString(),
        ]);
        $deHoje = User::factory()->create([
            'name' => 'Hoje Souza',
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => $hoje->toDateString(),
        ]);
        $noLimite = User::factory()->create([
            'name' => 'Limite Costa',
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => $hoje->copy()->addDays(7)->toDateString(),
        ]);
        User::factory()->create([
            'name' => 'Sem Data',
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => null,
        ]);
        User::factory()->create([
            'name' => 'Inativo',
            'tipo_usuario' => 0,
            'ativo' => false,
            'data_troca' => $hoje->copy()->subDay()->toDateString(),
        ]);
        User::factory()->create([
            'name' => 'Depois da janela',
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => $hoje->copy()->addDays(8)->toDateString(),
        ]);

        $this->actingAs($professor)
            ->get('/professor/configuracoes')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasTroca', 3)
                ->where('alertasTroca.0.id', $atrasado->id)
                ->where('alertasTroca.0.rotulo', 'Atrasado')
                ->where('alertasTroca.1.id', $deHoje->id)
                ->where('alertasTroca.1.rotulo', 'Troca hoje')
                ->where('alertasTroca.2.id', $noLimite->id)
                ->where('alertasTroca.2.rotulo', 'Em 7 dias'));
    }

    public function test_antecedencia_zero_deixa_de_fora_quem_troca_amanha(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        app(AlertasTroca::class)->definirAntecedencia(0);

        User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->addDay()->toDateString(),
        ]);
        $hoje = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->toDateString(),
        ]);

        $this->actingAs($professor)
            ->get('/professor/configuracoes')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasTroca', 1)
                ->where('alertasTroca.0.id', $hoje->id));
    }

    public function test_professor_esconde_um_alerta_ate_sair(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $hoje = Carbon::today();
        $fica = User::factory()->create([
            'name' => 'Fica na lista',
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => $hoje->toDateString(),
        ]);
        $some = User::factory()->create([
            'name' => 'Some agora',
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => $hoje->copy()->subDay()->toDateString(),
        ]);

        $this->actingAs($professor)
            ->post('/professor/notificacoes/'.$some->id.'/limpar')
            ->assertRedirect();

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasTroca', 1)
                ->where('alertasTroca.0.id', $fica->id));

        $this->post('/logout');

        $this->post('/login', [
            'email' => $professor->email,
            'password' => 'password',
        ])->assertRedirect('/professor');

        $this->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasTroca', 2)
                ->where('alertasTroca.0.id', $some->id)
                ->where('alertasTroca.1.id', $fica->id));
    }

    public function test_professor_limpa_todos_os_alertas_visiveis(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->toDateString(),
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->subDay()->toDateString(),
        ]);

        $this->actingAs($professor)
            ->from('/professor')
            ->post('/professor/notificacoes/limpar')
            ->assertRedirect('/professor');

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page->has('alertasTroca', 0));
    }

    public function test_limpar_notificacao_em_json_nao_redireciona(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->toDateString(),
        ]);

        $this->actingAs($professor)
            ->postJson('/professor/notificacoes/'.$aluno->id.'/limpar')
            ->assertNoContent();

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page->has('alertasTroca', 0));

        User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->subDay()->toDateString(),
        ]);

        $this->actingAs($professor)
            ->postJson('/professor/notificacoes/limpar')
            ->assertNoContent();

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page->has('alertasTroca', 0));
    }

    public function test_limpar_alerta_fora_da_lista_responde_404(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $fora = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->addDays(30)->toDateString(),
        ]);

        $this->actingAs($professor)
            ->post('/professor/notificacoes/'.$fora->id.'/limpar')
            ->assertNotFound();
    }

    public function test_aluno_nao_limpa_notificacoes(): void
    {
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->toDateString(),
        ]);

        $this->actingAs($aluno)
            ->post('/professor/notificacoes/limpar')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->post('/professor/notificacoes/'.$aluno->id.'/limpar')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');
    }

    public function test_aluno_recebe_lista_vazia(): void
    {
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'data_troca' => Carbon::today()->toDateString(),
        ]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasTroca', 0)
                ->has('alertasAvaliacao', 0));
    }
}
