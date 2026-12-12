<?php

namespace Tests\Feature;

use App\Models\Exercicio;
use App\Models\Treino;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EditarExercicioTreinoTest extends TestCase
{
    use RefreshDatabase;

    public function test_lista_expoe_observacao_e_editar_permanece_no_treino(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $outro = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $treino = $this->linha($exercicio, $aluno, '3x10', 'devagar');
        $copia = $this->linha($exercicio, $outro, '3x10', 'devagar');

        $this->actingAs($professor)
            ->get("/professor/{$aluno->id}/aluno/treino/A")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/TreinoAluno')
                ->where('treinos.0.id', $treino->id)
                ->where('treinos.0.serie', '3x10')
                ->where('treinos.0.obs', 'devagar'));

        $this->actingAs($professor)
            ->post("/professor/aluno/editarDadosExercicio/{$treino->id}", [
                'serie' => '4x12',
                'obs' => 'pausa no fim',
                'voltar' => 'lista',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect("/professor/{$aluno->id}/aluno/treino/A")
            ->assertSessionHas('mensagem.sucesso', 'Treino atualizado com sucesso');

        $this->assertDatabaseHas('treino', [
            'id' => $treino->id,
            'serie' => '4x12',
            'obs' => 'pausa no fim',
            'id_exercicio' => $exercicio->id,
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
        $this->assertDatabaseHas('treino_alteracao', [
            'id_aluno' => $aluno->id,
            'acao' => 'alterou',
            'tipo' => 'A',
        ]);
        $this->assertDatabaseMissing('treino_alteracao', [
            'id_aluno' => $outro->id,
        ]);
    }

    public function test_editar_sem_serie_nao_grava(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $treino = $this->linha($exercicio, $aluno, '3x10', 'devagar');

        $this->actingAs($professor)
            ->from("/professor/{$aluno->id}/aluno/treino/A")
            ->post("/professor/aluno/editarDadosExercicio/{$treino->id}", [
                'serie' => '',
                'obs' => 'nova',
                'voltar' => 'lista',
            ])
            ->assertSessionHasErrors('serie')
            ->assertRedirect("/professor/{$aluno->id}/aluno/treino/A");

        $this->assertDatabaseHas('treino', [
            'id' => $treino->id,
            'serie' => '3x10',
            'obs' => 'devagar',
        ]);
    }

    public function test_editar_pela_pagina_do_gif_volta_ao_gif(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $treino = $this->linha($exercicio, $aluno, '3x10', null);

        $this->actingAs($professor)
            ->post("/professor/aluno/editarDadosExercicio/{$treino->id}", [
                'serie' => '4x8',
                'obs' => '',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect("/professor/aluno/gif/{$treino->id}");

        $this->assertDatabaseHas('treino', [
            'id' => $treino->id,
            'serie' => '4x8',
            'obs' => null,
        ]);
    }

    public function test_gravar_os_mesmos_dados_nao_cria_historico(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $treino = $this->linha($exercicio, $aluno, '3x10', 'devagar');

        $this->actingAs($professor)
            ->post("/professor/aluno/editarDadosExercicio/{$treino->id}", [
                'serie' => '3x10',
                'obs' => 'devagar',
                'voltar' => 'lista',
            ])
            ->assertRedirect("/professor/{$aluno->id}/aluno/treino/A");

        $this->assertDatabaseCount('treino_alteracao', 0);
    }

    private function linha(Exercicio $exercicio, User $aluno, string $serie, ?string $obs): Treino
    {
        return Treino::query()->create([
            'serie' => $serie,
            'tipo' => 'A',
            'id_exercicio' => $exercicio->id,
            'id_user' => $aluno->id,
            'obs' => $obs,
            'concluido' => 0,
            'ordem' => 1,
        ]);
    }
}
