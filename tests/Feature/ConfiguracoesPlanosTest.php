<?php

namespace Tests\Feature;

use App\Models\Plano;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ConfiguracoesPlanosTest extends TestCase
{
    use RefreshDatabase;

    public function test_tela_lista_basico_padrao_e_pro_sem_alunos(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        User::factory()->count(2)->create(['tipo_usuario' => 0]);

        $this->actingAs($professor)
            ->get('/professor/configuracoes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/Configuracoes')
                ->has('planos', 2)
                ->where('planos.0.nome', 'Básico')
                ->where('planos.0.padrao', true)
                ->where('planos.0.alunos', 2)
                ->where('planos.1.nome', 'Pro')
                ->where('planos.1.padrao', false)
                ->where('planos.1.alunos', 0));
    }

    public function test_professor_inclui_e_renomeia_plano(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $basico = Plano::query()->where('nome', 'Básico')->firstOrFail();

        $this->actingAs($professor)
            ->post('/professor/configuracoes/planos', ['nome' => ' Premium '])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Plano incluído.');

        $this->assertDatabaseHas('planos', ['nome' => 'Premium', 'padrao' => false]);

        $this->actingAs($professor)
            ->put('/professor/configuracoes/planos/'.$basico->id, ['nome' => 'Essencial'])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Plano atualizado.');

        $this->assertDatabaseHas('planos', [
            'id' => $basico->id,
            'nome' => 'Essencial',
            'padrao' => true,
        ]);
    }

    public function test_professor_nao_grava_nome_vazio_ou_repetido(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->post('/professor/configuracoes/planos', ['nome' => '   '])
            ->assertSessionHasErrors('nome')
            ->assertRedirect('/professor/configuracoes');

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->post('/professor/configuracoes/planos', ['nome' => 'básico'])
            ->assertSessionHasErrors('nome')
            ->assertRedirect('/professor/configuracoes');

        $this->assertDatabaseCount('planos', 2);
    }

    public function test_tornar_padrao_deixa_so_um_plano_marcado(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $pro = Plano::query()->where('nome', 'Pro')->firstOrFail();

        $this->actingAs($professor)
            ->put('/professor/configuracoes/planos/'.$pro->id.'/padrao')
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Plano padrão atualizado.');

        $this->assertDatabaseHas('planos', ['nome' => 'Pro', 'padrao' => true]);
        $this->assertDatabaseHas('planos', ['nome' => 'Básico', 'padrao' => false]);
    }

    public function test_excluir_recusa_padrao_e_plano_com_alunos_e_apaga_plano_livre(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $basico = Plano::query()->where('nome', 'Básico')->firstOrFail();
        $pro = Plano::query()->where('nome', 'Pro')->firstOrFail();
        User::factory()->create(['tipo_usuario' => 0, 'plano_id' => $pro->id]);

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->delete('/professor/configuracoes/planos/'.$basico->id)
            ->assertSessionHasErrors(['plano' => 'O plano padrão não pode ser excluído.'])
            ->assertRedirect('/professor/configuracoes');

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->delete('/professor/configuracoes/planos/'.$pro->id)
            ->assertSessionHasErrors(['plano' => 'Este plano ainda está vinculado a alunos.'])
            ->assertRedirect('/professor/configuracoes');

        $premium = Plano::query()->create(['nome' => 'Premium', 'padrao' => false]);

        $this->actingAs($professor)
            ->delete('/professor/configuracoes/planos/'.$premium->id)
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Plano excluído.');

        $this->assertDatabaseMissing('planos', ['id' => $premium->id]);
        $this->assertDatabaseHas('planos', ['id' => $basico->id]);
        $this->assertDatabaseHas('planos', ['id' => $pro->id]);
    }

    public function test_aluno_nao_acessa_rotas_de_planos(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $pro = Plano::query()->where('nome', 'Pro')->firstOrFail();

        $this->actingAs($aluno)
            ->post('/professor/configuracoes/planos', ['nome' => 'Outro'])
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->put('/professor/configuracoes/planos/'.$pro->id, ['nome' => 'Outro'])
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->put('/professor/configuracoes/planos/'.$pro->id.'/padrao')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->delete('/professor/configuracoes/planos/'.$pro->id)
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->assertDatabaseHas('planos', ['id' => $pro->id, 'nome' => 'Pro', 'padrao' => false]);
    }

    public function test_cadastro_e_alunos_sem_plano_recebem_o_basico(): void
    {
        $basico = Plano::query()->where('nome', 'Básico')->firstOrFail();

        $this->post('/register', [
            'name' => 'Novo Aluno',
            'email' => 'novo@example.com',
            'nascimento' => '2000-01-01',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertSessionHasNoErrors();

        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'novo@example.com',
            'tipo_usuario' => 0,
            'plano_id' => $basico->id,
        ]);

        $antigo = User::factory()->create(['tipo_usuario' => 0, 'plano_id' => null, 'ativo' => false]);
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        Plano::vincularAlunosSemPlano();

        $this->assertSame($basico->id, $antigo->fresh()->plano_id);
        $this->assertNull($professor->fresh()->plano_id);
    }

    public function test_professor_troca_o_plano_do_aluno_sem_historico(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $pro = Plano::query()->where('nome', 'Pro')->firstOrFail();

        $this->actingAs($professor)
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'saude_medicamento' => '',
                'objetivo' => '',
                'data_nascimento' => '',
                'data_inicio' => '',
                'data_troca' => '',
                'plano_id' => $pro->id,
                'categoria' => 'academia',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/'.$aluno->id.'/aluno')
            ->assertSessionHas('mensagem.sucesso', 'Dados do aluno atualizado com sucesso');

        $this->assertSame($pro->id, $aluno->fresh()->plano_id);
        $this->assertDatabaseCount('treino_alteracao', 0);

        $this->actingAs($professor)
            ->get('/professor/'.$aluno->id.'/aluno')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('aluno.plano', 'Pro')
                ->where('aluno.plano_id', $pro->id));

        $this->actingAs($professor)
            ->from('/professor/'.$aluno->id.'/aluno/editar')
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'plano_id' => 9999,
                'categoria' => 'academia',
            ])
            ->assertSessionHasErrors('plano_id');
    }

    public function test_lista_e_home_mostram_o_plano(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'name' => 'Aluno Basico']);

        $this->actingAs($professor)
            ->get('/professor/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('alunos.data.0.plano', 'Básico')
                ->where('alunos.data.0.name', 'Aluno Basico'));

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('aluno.plano', 'Básico'));
    }

    public function test_lista_filtra_por_plano(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $basico = Plano::query()->where('nome', 'Básico')->firstOrFail();
        $pro = Plano::query()->where('nome', 'Pro')->firstOrFail();
        User::factory()->create(['tipo_usuario' => 0, 'name' => 'No Basico', 'plano_id' => $basico->id]);
        User::factory()->create(['tipo_usuario' => 0, 'name' => 'No Pro', 'plano_id' => $pro->id]);
        User::factory()->create(['tipo_usuario' => 0, 'name' => 'Sem Plano', 'plano_id' => null]);

        $this->actingAs($professor)
            ->get('/professor/alunos?plano='.$pro->id)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('plano', (string) $pro->id)
                ->has('planos', 2)
                ->has('alunos.data', 1)
                ->where('alunos.data.0.name', 'No Pro')
                ->where('contadores.total', 3));

        $this->actingAs($professor)
            ->get('/professor/alunos?plano=sem')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('plano', 'sem')
                ->has('alunos.data', 1)
                ->where('alunos.data.0.name', 'Sem Plano'));

        $this->actingAs($professor)
            ->get('/professor/alunos?plano=9999')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('plano', '')
                ->has('alunos.data', 3));

        $this->actingAs($professor)
            ->post('/professor/pesquisar', ['plano' => (string) $pro->id])
            ->assertRedirect('/professor/alunos?plano='.$pro->id);
    }
}
