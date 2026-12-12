<?php

namespace Tests\Feature;

use App\Models\Agrupamento;
use App\Models\Exercicio;
use App\Models\Treino;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EditarAgrupamentoExercicioTest extends TestCase
{
    use RefreshDatabase;

    public function test_editar_serie_e_observacao_permanece_no_modelo(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $linha = $this->modelo($exercicio, 'A', '1', '3x10', 'devagar');
        $outra = $this->modelo($exercicio, 'B', '1', '3x8', 'outra');
        $copia = Treino::query()->create([
            'serie' => '3x10',
            'tipo' => 'A',
            'id_exercicio' => $exercicio->id,
            'id_user' => $aluno->id,
            'obs' => 'devagar',
            'concluido' => 0,
            'ordem' => 1,
        ]);

        $this->actingAs($professor)
            ->get('/professor/agrupamento/A/editar/1')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/EditarAgrupamento')
                ->where('agrupamentos.0.id', $linha->id)
                ->where('agrupamentos.0.serie', '3x10')
                ->where('agrupamentos.0.obs', 'devagar'));

        $this->actingAs($professor)
            ->put("/professor/agrupamento/{$linha->id}", [
                'serie' => '4x12',
                'obs' => 'pausa no fim',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/agrupamento/A/editar/1')
            ->assertSessionHas('mensagem.sucesso', 'Agrupamento atualizado com sucesso');

        $this->assertDatabaseHas('agrupamento', [
            'id' => $linha->id,
            'serie' => '4x12',
            'obs' => 'pausa no fim',
            'tipo' => 'A',
            'nivel' => '1',
            'id_exercicio' => $exercicio->id,
        ]);
        $this->assertDatabaseHas('agrupamento', [
            'id' => $outra->id,
            'serie' => '3x8',
            'obs' => 'outra',
            'tipo' => 'B',
        ]);
        $this->assertDatabaseHas('treino', [
            'id' => $copia->id,
            'serie' => '3x10',
            'obs' => 'devagar',
        ]);
        $this->assertDatabaseHas('exercicio', [
            'id' => $exercicio->id,
            'nome' => 'Supino',
        ]);
    }

    public function test_editar_sem_serie_nao_grava(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $linha = $this->modelo($exercicio, 'A', '1', '3x10', 'devagar');

        $this->actingAs($professor)
            ->from('/professor/agrupamento/A/editar/1')
            ->put("/professor/agrupamento/{$linha->id}", [
                'serie' => '',
                'obs' => 'nova',
            ])
            ->assertSessionHasErrors('serie')
            ->assertRedirect('/professor/agrupamento/A/editar/1');

        $this->assertDatabaseHas('agrupamento', [
            'id' => $linha->id,
            'serie' => '3x10',
            'obs' => 'devagar',
        ]);
    }

    public function test_aluno_nao_edita_agrupamento(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $linha = $this->modelo($exercicio, 'A', '1', '3x10', 'devagar');

        $this->actingAs($aluno)
            ->put("/professor/agrupamento/{$linha->id}", [
                'serie' => '4x12',
                'obs' => 'nova',
            ])
            ->assertRedirect('/alunos');

        $this->assertDatabaseHas('agrupamento', [
            'id' => $linha->id,
            'serie' => '3x10',
            'obs' => 'devagar',
        ]);
    }

    private function modelo(Exercicio $exercicio, string $tipo, string $nivel, string $serie, ?string $obs): Agrupamento
    {
        return Agrupamento::query()->create([
            'serie' => $serie,
            'tipo' => $tipo,
            'nivel' => $nivel,
            'id_exercicio' => $exercicio->id,
            'obs' => $obs,
            'ordem' => 1,
        ]);
    }
}
