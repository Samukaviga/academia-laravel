<?php

namespace Tests\Feature;

use App\Models\Agrupamento;
use App\Models\Exercicio;
use App\Models\Treino;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RepeticaoExercicioTest extends TestCase
{
    use RefreshDatabase;

    public function test_repeticao_e_opcional_no_treino_e_no_modelo(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);

        $this->actingAs($professor)
            ->post("/professor/{$aluno->id}/aluno/treino/A", [
                'agrupamento' => 'Peito',
                'exercicio' => $exercicio->id,
                'serie' => '3x',
                'repeticao' => '12',
                'obs' => '',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect("/professor/{$aluno->id}/aluno/treino/A");

        $treino = Treino::query()->where('id_user', $aluno->id)->first();
        $this->assertNotNull($treino);
        $this->assertSame('12', $treino->repeticao);

        $this->actingAs($professor)
            ->post("/professor/{$aluno->id}/aluno/treino/A", [
                'agrupamento' => 'Peito',
                'exercicio' => $exercicio->id,
                'serie' => '4x',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('treino', [
            'id_user' => $aluno->id,
            'serie' => '4x',
            'repeticao' => null,
        ]);

        $this->actingAs($professor)
            ->get("/professor/{$aluno->id}/aluno/treino/A")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('treinos.0.repeticao', '12'));

        $this->actingAs($professor)
            ->post("/professor/aluno/editarDadosExercicio/{$treino->id}", [
                'serie' => '3x',
                'repeticao' => '15',
                'obs' => '',
                'voltar' => 'lista',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('treino', [
            'id' => $treino->id,
            'repeticao' => '15',
        ]);
        $this->assertDatabaseHas('treino_alteracao', [
            'id_aluno' => $aluno->id,
            'acao' => 'alterou',
            'descricao' => 'Supino: repetição de 12 para 15',
        ]);

        $this->actingAs($professor)
            ->post('/professor/agrupamento/adicionar', [
                'agrupamento' => 'Peito',
                'exercicio' => $exercicio->id,
                'serie' => '3x',
                'repeticao' => '10',
                'tipo' => 'A',
                'nivel' => '1',
            ])
            ->assertSessionHasNoErrors();

        $modelo = Agrupamento::query()->first();
        $this->assertNotNull($modelo);
        $this->assertSame('10', $modelo->repeticao);

        $this->actingAs($professor)
            ->get('/professor/agrupamento/A/editar/1')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('agrupamentos.0.repeticao', '10'));

        $this->actingAs($professor)
            ->put("/professor/agrupamento/{$modelo->id}", [
                'serie' => '3x',
                'repeticao' => '',
                'obs' => '',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('agrupamento', [
            'id' => $modelo->id,
            'repeticao' => null,
        ]);
        $this->assertDatabaseHas('treino', [
            'id' => $treino->id,
            'repeticao' => '15',
        ]);
    }

    public function test_aplicar_modelo_copia_a_repeticao(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        Agrupamento::query()->create([
            'serie' => '3x',
            'repeticao' => '8',
            'tipo' => 'B',
            'nivel' => '2',
            'id_exercicio' => $exercicio->id,
            'obs' => null,
            'ordem' => 1,
        ]);

        $this->actingAs($professor)
            ->post('/professor/agrupamento/treino', [
                'nivel' => '2',
                'tipo' => 'B',
                'id_aluno' => $aluno->id,
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('treino', [
            'id_user' => $aluno->id,
            'tipo' => 'B',
            'repeticao' => '8',
        ]);
    }
}
