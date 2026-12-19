<?php

namespace Tests\Feature;

use App\Models\Exercicio;
use App\Models\Treino;
use App\Models\TreinoAlteracao;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TreinoAdicionalTest extends TestCase
{
    use RefreshDatabase;

    public function test_professor_libera_o_treino_d_e_permanece_na_ficha(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'treino_adicional' => 0]);

        $this->actingAs($professor)
            ->from("/professor/{$aluno->id}/aluno")
            ->post("/professor/{$aluno->id}/aluno/treinoAdicional")
            ->assertRedirect("/professor/{$aluno->id}/aluno");

        $aluno->refresh();
        $this->assertTrue((bool) $aluno->treino_adicional);
        $this->assertSame(0, TreinoAlteracao::query()->count());

        $this->actingAs($professor)
            ->get("/professor/{$aluno->id}/aluno")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/DadosAluno')
                ->where('aluno.treino_adicional', true));
    }

    public function test_professor_bloqueia_o_treino_d_e_os_exercicios_permanecem(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'treino_adicional' => 1]);
        $exercicio = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        $linha = Treino::query()->create([
            'serie' => '3x10',
            'tipo' => 'D',
            'id_exercicio' => $exercicio->id,
            'id_user' => $aluno->id,
            'obs' => null,
            'concluido' => 0,
            'ordem' => 1,
        ]);

        $this->actingAs($professor)
            ->from("/professor/{$aluno->id}/aluno")
            ->delete("/professor/{$aluno->id}/aluno/treinoAdicional")
            ->assertRedirect("/professor/{$aluno->id}/aluno");

        $aluno->refresh();
        $this->assertFalse((bool) $aluno->treino_adicional);
        $this->assertTrue(Treino::query()->whereKey($linha->id)->exists());
        $this->assertSame(0, TreinoAlteracao::query()->count());

        $this->actingAs($professor)
            ->get("/professor/{$aluno->id}/aluno")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/DadosAluno')
                ->where('aluno.treino_adicional', false));

        $this->actingAs($professor)
            ->from("/professor/{$aluno->id}/aluno")
            ->post("/professor/{$aluno->id}/aluno/treinoAdicional")
            ->assertRedirect("/professor/{$aluno->id}/aluno");

        $this->actingAs($professor)
            ->get("/professor/{$aluno->id}/aluno/treino/D")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/TreinoAluno')
                ->where('treinos.0.id', $linha->id)
                ->where('treinos.0.serie', '3x10'));
    }

    public function test_id_que_nao_e_aluno_responde_404(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1, 'treino_adicional' => 0]);

        $this->actingAs($professor)
            ->post("/professor/{$professor->id}/aluno/treinoAdicional")
            ->assertNotFound();

        $this->actingAs($professor)
            ->delete("/professor/{$professor->id}/aluno/treinoAdicional")
            ->assertNotFound();

        $this->actingAs($professor)
            ->post('/professor/999999/aluno/treinoAdicional')
            ->assertNotFound();

        $professor->refresh();
        $this->assertFalse((bool) $professor->treino_adicional);
    }

    public function test_aluno_nao_usa_a_rota_de_treino_adicional(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'treino_adicional' => 0]);

        $this->actingAs($aluno)
            ->post("/professor/{$aluno->id}/aluno/treinoAdicional")
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->delete("/professor/{$aluno->id}/aluno/treinoAdicional")
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $aluno->refresh();
        $this->assertFalse((bool) $aluno->treino_adicional);
    }
}
