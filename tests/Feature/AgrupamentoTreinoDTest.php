<?php

namespace Tests\Feature;

use App\Models\Agrupamento;
use App\Models\Exercicio;
use App\Models\Treino;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AgrupamentoTreinoDTest extends TestCase
{
    use RefreshDatabase;

    public function test_lista_mostra_quantidade_do_modelo_d(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $exercicio = $this->exercicio('Supino');
        $this->modelo($exercicio, 'D', '1', '3x10', 1);
        $this->modelo($exercicio, 'A', '1', '3x8', 1);

        $this->actingAs($professor)
            ->get('/professor/agrupamentos')
            ->assertOk()
            ->assertInertia(function (Assert $page) {
                $page->component('Professor/Agrupamentos')
                    ->has('quantidades', 2);

                $quantidades = collect($page->toArray()['props']['quantidades']);

                $this->assertTrue($quantidades->contains(fn (array $item) => $item['tipo'] === 'A' && $item['nivel'] === '1' && $item['total'] === 1));
                $this->assertTrue($quantidades->contains(fn (array $item) => $item['tipo'] === 'D' && $item['nivel'] === '1' && $item['total'] === 1));
            });
    }

    public function test_editar_modelo_d_abre_a_mesma_pagina(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $exercicio = $this->exercicio('Supino');
        $linha = $this->modelo($exercicio, 'D', '1', '3x10', 1);

        $this->actingAs($professor)
            ->get('/professor/agrupamento/D/editar/1')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/EditarAgrupamento')
                ->where('tipo', 'D')
                ->where('nivel', '1')
                ->where('agrupamentos.0.id', $linha->id)
                ->where('agrupamentos.0.rotulo', 'D1')
                ->where('agrupamentos.0.serie', '3x10'));
    }

    public function test_incluir_editar_excluir_e_reordenar_no_d_nao_altera_copia_nem_outro_tipo(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'treino_adicional' => 1]);
        $supino = $this->exercicio('Supino');
        $remada = $this->exercicio('Remada', 'Costas');
        $primeiro = $this->modelo($supino, 'D', '1', '3x10', 1);
        $segundo = $this->modelo($remada, 'D', '1', '3x8', 2);
        $outroTipo = $this->modelo($supino, 'A', '1', '4x12', 1);
        $copia = Treino::query()->create([
            'serie' => '3x10',
            'tipo' => 'D',
            'id_exercicio' => $supino->id,
            'id_user' => $aluno->id,
            'obs' => null,
            'concluido' => 0,
            'ordem' => 1,
        ]);

        $this->actingAs($professor)
            ->post('/professor/agrupamento/adicionar', [
                'agrupamento' => 'Peito',
                'exercicio' => $supino->id,
                'serie' => '4x12',
                'repeticao' => '10',
                'obs' => 'controlado',
                'tipo' => 'D',
                'nivel' => '1',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/agrupamento/D/editar/1');

        $incluido = Agrupamento::query()
            ->where('tipo', 'D')
            ->where('nivel', '1')
            ->where('serie', '4x12')
            ->first();
        $this->assertNotNull($incluido);

        $this->actingAs($professor)
            ->put("/professor/agrupamento/{$primeiro->id}", [
                'serie' => '5x5',
                'obs' => 'pausa',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/agrupamento/D/editar/1');

        $this->actingAs($professor)
            ->patch('/professor/agrupamento/D/editar/1/ordem', [
                'ids' => [$segundo->id, $incluido->id, $primeiro->id],
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->delete('/professor/agrupamento/deletar', [
                'id' => $incluido->id,
                'agrupamento' => 'D',
                'nivel' => '1',
            ])
            ->assertRedirect('/professor/agrupamento/D/editar/1');

        $this->assertDatabaseHas('agrupamento', [
            'id' => $primeiro->id,
            'tipo' => 'D',
            'serie' => '5x5',
            'obs' => 'pausa',
            'ordem' => 3,
        ]);
        $this->assertDatabaseHas('agrupamento', [
            'id' => $segundo->id,
            'tipo' => 'D',
            'serie' => '3x8',
            'ordem' => 1,
        ]);
        $this->assertDatabaseMissing('agrupamento', ['id' => $incluido->id]);
        $this->assertDatabaseHas('agrupamento', [
            'id' => $outroTipo->id,
            'tipo' => 'A',
            'serie' => '4x12',
            'ordem' => 1,
        ]);
        $this->assertDatabaseHas('treino', [
            'id' => $copia->id,
            'serie' => '3x10',
            'tipo' => 'D',
        ]);
        $this->assertDatabaseHas('exercicio', [
            'id' => $supino->id,
            'nome' => 'Supino',
        ]);
    }

    public function test_dashboard_conta_exercicio_do_modelo_d(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $exercicio = $this->exercicio('Supino');
        $this->modelo($exercicio, 'D', '2', '3x10', 1);

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('modulos.agrupamentos.exercicios', 1));
    }

    private function exercicio(string $nome, string $agrupamento = 'Peito'): Exercicio
    {
        return Exercicio::query()->create([
            'agrupamento' => $agrupamento,
            'nome' => $nome,
            'ativo' => true,
        ]);
    }

    private function modelo(Exercicio $exercicio, string $tipo, string $nivel, string $serie, int $ordem): Agrupamento
    {
        return Agrupamento::query()->create([
            'serie' => $serie,
            'tipo' => $tipo,
            'nivel' => $nivel,
            'id_exercicio' => $exercicio->id,
            'ordem' => $ordem,
        ]);
    }
}
