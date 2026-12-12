<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EditarDadosAlunoTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_expoe_nascimento_para_o_dialogo_e_salvar_permanece_nela(): void
    {
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Ana',
            'data_nascimento' => '2000-01-15',
            'saude_medicamento' => null,
            'objetivo' => null,
        ]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/Index')
                ->where('aluno.name', 'Ana')
                ->where('aluno.data_nascimento', '15/01/2000')
                ->where('aluno.data_nascimento_input', '2000-01-15'));

        $this->actingAs($aluno)
            ->from('/alunos')
            ->put("/alunos/{$aluno->id}/atualizar", [
                'name' => 'Ana Lima',
                'data_nascimento' => '',
                'saude_medicamento' => 'Nenhum',
                'objetivo' => 'Hipertrofia',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/alunos')
            ->assertSessionHas('mensagem.sucesso', 'Seus dados foram atualizados com sucesso!');

        $aluno->refresh();
        $this->assertSame('Ana Lima', $aluno->name);
        $this->assertNull($aluno->data_nascimento);
        $this->assertSame('Nenhum', $aluno->saude_medicamento);
        $this->assertSame('Hipertrofia', $aluno->objetivo);
    }
}
