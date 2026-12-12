<?php

namespace Tests\Feature;

use App\Models\Agrupamento;
use App\Models\Exercicio;
use App\Models\Treino;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TreinoProntoTest extends TestCase
{
    use RefreshDatabase;

    public function test_aplicar_modelo_substitui_somente_o_tipo_escolhido(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $supino = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $agachamento = Exercicio::query()->create([
            'agrupamento' => 'Perna',
            'nome' => 'Agachamento',
            'ativo' => true,
        ]);

        $treinoA = Treino::query()->create([
            'serie' => '3x',
            'tipo' => 'A',
            'id_exercicio' => $supino->id,
            'id_user' => $aluno->id,
            'concluido' => 0,
            'ordem' => 1,
        ]);
        $treinoB = Treino::query()->create([
            'serie' => '4x',
            'tipo' => 'B',
            'id_exercicio' => $agachamento->id,
            'id_user' => $aluno->id,
            'concluido' => 0,
            'ordem' => 1,
        ]);
        $treinoC = Treino::query()->create([
            'serie' => '3x',
            'tipo' => 'C',
            'id_exercicio' => $agachamento->id,
            'id_user' => $aluno->id,
            'concluido' => 0,
            'ordem' => 1,
        ]);

        Agrupamento::query()->create([
            'serie' => '5x',
            'repeticao' => '8',
            'tipo' => 'A',
            'nivel' => '1',
            'id_exercicio' => $supino->id,
            'ordem' => 1,
        ]);

        $this->actingAs($professor)
            ->post('/professor/agrupamento/treino', [
                'nivel' => '1',
                'tipo' => 'A',
                'id_aluno' => $aluno->id,
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('treino', ['id' => $treinoA->id]);
        $this->assertDatabaseHas('treino', [
            'id_user' => $aluno->id,
            'tipo' => 'A',
            'serie' => '5x',
            'repeticao' => '8',
        ]);
        $this->assertDatabaseHas('treino', ['id' => $treinoB->id, 'tipo' => 'B', 'serie' => '4x']);
        $this->assertDatabaseHas('treino', ['id' => $treinoC->id, 'tipo' => 'C', 'serie' => '3x']);
    }

    public function test_modelo_vazio_nao_apaga_o_treino_atual(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $treino = Treino::query()->create([
            'serie' => '3x',
            'tipo' => 'A',
            'id_exercicio' => $exercicio->id,
            'id_user' => $aluno->id,
            'concluido' => 0,
            'ordem' => 1,
        ]);

        $this->actingAs($professor)
            ->from("/professor/{$aluno->id}/aluno/treino/A")
            ->post('/professor/agrupamento/treino', [
                'nivel' => '1',
                'tipo' => 'A',
                'id_aluno' => $aluno->id,
            ])
            ->assertSessionHasErrors('mensagem.erro');

        $this->assertDatabaseHas('treino', ['id' => $treino->id]);
    }
}
