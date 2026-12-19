<?php

namespace Tests\Feature;

use App\Models\Assinatura;
use App\Models\Plano;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ConfiguracoesAssinaturasTest extends TestCase
{
    use RefreshDatabase;

    public function test_tela_lista_wellhub_e_totalpass(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        User::factory()->create([
            'tipo_usuario' => 0,
            'categoria' => 'assinante',
            'assinatura_id' => $wellhub->id,
        ]);

        $this->actingAs($professor)
            ->get('/professor/configuracoes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/Configuracoes')
                ->has('assinaturas', 2)
                ->where('assinaturas.0.nome', 'TotalPass')
                ->where('assinaturas.0.alunos', 0)
                ->where('assinaturas.1.nome', 'Wellhub')
                ->where('assinaturas.1.alunos', 1));
    }

    public function test_professor_inclui_e_renomeia_assinatura(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();

        $this->actingAs($professor)
            ->post('/professor/configuracoes/assinaturas', ['nome' => ' Gympass '])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Assinatura incluída.');

        $this->assertDatabaseHas('assinaturas', ['nome' => 'Gympass']);

        $this->actingAs($professor)
            ->put('/professor/configuracoes/assinaturas/'.$wellhub->id, ['nome' => 'Wellhub Plus'])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Assinatura atualizada.');

        $this->assertDatabaseHas('assinaturas', [
            'id' => $wellhub->id,
            'nome' => 'Wellhub Plus',
        ]);
    }

    public function test_professor_nao_grava_nome_vazio_ou_repetido(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->post('/professor/configuracoes/assinaturas', ['nome' => '   '])
            ->assertSessionHasErrors('nome')
            ->assertRedirect('/professor/configuracoes');

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->post('/professor/configuracoes/assinaturas', ['nome' => 'wellhub'])
            ->assertSessionHasErrors('nome')
            ->assertRedirect('/professor/configuracoes');

        $this->assertDatabaseCount('assinaturas', 2);
    }

    public function test_excluir_recusa_assinatura_com_alunos_e_apaga_assinatura_livre(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        $totalpass = Assinatura::query()->where('nome', 'TotalPass')->firstOrFail();
        User::factory()->create([
            'tipo_usuario' => 0,
            'categoria' => 'assinante',
            'assinatura_id' => $wellhub->id,
        ]);

        $this->actingAs($professor)
            ->from('/professor/configuracoes')
            ->delete('/professor/configuracoes/assinaturas/'.$wellhub->id)
            ->assertSessionHasErrors(['assinatura' => 'Esta assinatura ainda está vinculada a alunos.'])
            ->assertRedirect('/professor/configuracoes');

        $this->actingAs($professor)
            ->delete('/professor/configuracoes/assinaturas/'.$totalpass->id)
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/configuracoes')
            ->assertSessionHas('mensagem.sucesso', 'Assinatura excluída.');

        $this->assertDatabaseMissing('assinaturas', ['id' => $totalpass->id]);
        $this->assertDatabaseHas('assinaturas', ['id' => $wellhub->id]);
    }

    public function test_aluno_nao_acessa_rotas_de_assinaturas(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();

        $this->actingAs($aluno)
            ->post('/professor/configuracoes/assinaturas', ['nome' => 'Outra'])
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->put('/professor/configuracoes/assinaturas/'.$wellhub->id, ['nome' => 'Outra'])
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->delete('/professor/configuracoes/assinaturas/'.$wellhub->id)
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->assertDatabaseHas('assinaturas', ['id' => $wellhub->id, 'nome' => 'Wellhub']);
    }

    public function test_cadastro_grava_academia_sem_assinatura(): void
    {
        $this->post('/register', [
            'name' => 'Novo Aluno',
            'email' => 'novo-categoria@example.com',
            'nascimento' => '2000-01-01',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertSessionHasNoErrors();

        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'novo-categoria@example.com',
            'tipo_usuario' => 0,
            'categoria' => 'academia',
            'assinatura_id' => null,
        ]);
    }

    public function test_professor_grava_categoria_e_assinatura_sem_historico(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $plano = Plano::padrao();
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();

        $this->actingAs($professor)
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'saude_medicamento' => '',
                'objetivo' => '',
                'data_nascimento' => '',
                'data_inicio' => '',
                'data_troca' => '',
                'plano_id' => $plano->id,
                'categoria' => 'assinante',
                'assinatura_id' => $wellhub->id,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/'.$aluno->id.'/aluno')
            ->assertSessionHas('mensagem.sucesso', 'Dados do aluno atualizado com sucesso');

        $aluno->refresh();
        $this->assertSame('assinante', $aluno->categoria);
        $this->assertSame($wellhub->id, $aluno->assinatura_id);
        $this->assertDatabaseCount('treino_alteracao', 0);

        $this->actingAs($professor)
            ->get('/professor/'.$aluno->id.'/aluno')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('aluno.categoria', 'Wellhub')
                ->where('aluno.categoria_valor', 'assinante')
                ->where('aluno.assinatura_id', $wellhub->id));

        $this->actingAs($professor)
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'plano_id' => $plano->id,
                'categoria' => 'academia',
                'assinatura_id' => $wellhub->id,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/'.$aluno->id.'/aluno');

        $aluno->refresh();
        $this->assertSame('academia', $aluno->categoria);
        $this->assertNull($aluno->assinatura_id);
        $this->assertDatabaseCount('treino_alteracao', 0);
    }

    public function test_assinante_sem_assinatura_nao_grava(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($professor)
            ->from('/professor/'.$aluno->id.'/aluno/editar')
            ->put('/professor/'.$aluno->id.'/aluno/editar', [
                'name' => $aluno->name,
                'plano_id' => Plano::padrao()->id,
                'categoria' => 'assinante',
                'assinatura_id' => '',
            ])
            ->assertSessionHasErrors('assinatura_id');

        $this->assertSame('academia', $aluno->fresh()->categoria);
        $this->assertNull($aluno->fresh()->assinatura_id);
    }

    public function test_lista_e_home_mostram_a_categoria(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Aluno Wellhub',
            'categoria' => 'assinante',
            'assinatura_id' => $wellhub->id,
        ]);

        $this->actingAs($professor)
            ->get('/professor/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('alunos.data.0.categoria', 'Wellhub')
                ->where('alunos.data.0.name', 'Aluno Wellhub')
                ->has('assinaturas', 2));

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('aluno.categoria', 'Wellhub'));
    }

    public function test_lista_filtra_por_categoria(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        $totalpass = Assinatura::query()->where('nome', 'TotalPass')->firstOrFail();
        User::factory()->create(['tipo_usuario' => 0, 'name' => 'Da Academia']);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'No Wellhub',
            'categoria' => 'assinante',
            'assinatura_id' => $wellhub->id,
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'No TotalPass',
            'categoria' => 'assinante',
            'assinatura_id' => $totalpass->id,
        ]);

        $this->actingAs($professor)
            ->get('/professor/alunos?categoria=academia')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('categoria', 'academia')
                ->has('alunos.data', 1)
                ->where('alunos.data.0.name', 'Da Academia')
                ->where('contadores.total', 3));

        $this->actingAs($professor)
            ->get('/professor/alunos?categoria=assinantes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('categoria', 'assinantes')
                ->has('alunos.data', 2));

        $this->actingAs($professor)
            ->get('/professor/alunos?categoria='.$wellhub->id)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('categoria', (string) $wellhub->id)
                ->has('alunos.data', 1)
                ->where('alunos.data.0.name', 'No Wellhub'));

        $this->actingAs($professor)
            ->get('/professor/alunos?categoria=9999')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('categoria', '')
                ->has('alunos.data', 3));

        $this->actingAs($professor)
            ->post('/professor/pesquisar', ['categoria' => 'academia'])
            ->assertRedirect('/professor/alunos?categoria=academia');
    }

    public function test_aluno_nao_altera_categoria_pelo_proprio_formulario(): void
    {
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->from('/alunos')
            ->put("/alunos/{$aluno->id}/atualizar", [
                'name' => $aluno->name,
                'data_nascimento' => '2000-01-15',
                'saude_medicamento' => '',
                'objetivo' => '',
                'categoria' => 'assinante',
                'assinatura_id' => $wellhub->id,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/alunos');

        $aluno->refresh();
        $this->assertSame('academia', $aluno->categoria);
        $this->assertNull($aluno->assinatura_id);
    }
}
