<?php

namespace Tests\Feature;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\AvaliacaoFisicaFaixa;
use App\Models\User;
use App\Support\AvaliacaoFisicaAgenda;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AvaliacaoFisicaTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_professor_ve_duracao_e_intervalo_padrao(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/AvaliacaoFisica')
                ->where('duracao', 60)
                ->where('intervalo', 0)
                ->where('data', '2026-12-21')
                ->where('datasComAgendamento', []));
    }

    public function test_config_grava_e_recusa_fora_da_faixa(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->put('/professor/avaliacao-fisica/config', [
                'duracao_minutos' => 45,
                'intervalo_minutos' => 15,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/avaliacao-fisica')
            ->assertSessionHas('mensagem.sucesso', 'Duração e intervalo atualizados.');

        $this->assertDatabaseHas('avaliacao_fisica_config', [
            'duracao_minutos' => 45,
            'intervalo_minutos' => 15,
        ]);

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->put('/professor/avaliacao-fisica/config', [
                'duracao_minutos' => 10,
                'intervalo_minutos' => 0,
            ])
            ->assertSessionHasErrors('duracao_minutos');
    }

    public function test_faixa_gera_slots_e_recusa_sobreposta(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/faixas', [
                'dia_semana' => 1,
                'hora_inicio' => '08:00',
                'hora_fim' => '12:00',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Faixa incluída.');

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('slots', 4)
                ->where('slots.0.hora_inicio', '08:00')
                ->where('slots.0.estado', 'disponivel')
                ->where('slots.3.hora_inicio', '11:00'));

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->post('/professor/avaliacao-fisica/faixas', [
                'dia_semana' => 1,
                'hora_inicio' => '11:00',
                'hora_fim' => '13:00',
            ])
            ->assertSessionHasErrors('hora_inicio');
    }

    public function test_aluno_marca_e_horario_fica_ocupado(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($aluno)
            ->get('/alunos/avaliacao-fisica?data=2026-12-21')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/AvaliacaoFisica')
                ->has('slots', 4)
                ->where('agendamento', null));

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Avaliação agendada.');

        $this->assertDatabaseHas('avaliacao_fisica_agendamentos', [
            'aluno_id' => $aluno->id,
            'data' => '2026-12-21',
            'status' => AvaliacaoFisicaAgenda::STATUS_AGENDADO,
            'marcado_por' => 'aluno',
        ]);

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.0.estado', 'ocupado')
                ->where('slots.0.agendamento.aluno', $aluno->name));

        $this->actingAs($aluno)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '09:00',
            ])
            ->assertSessionHasErrors('aluno_id');
    }

    public function test_aluno_inativo_e_horario_ocupado_nao_gravam(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $inativo = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 0]);
        $outro = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($inativo)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '09:00',
            ])
            ->assertSessionHasErrors('aluno_id');

        $this->actingAs($outro)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasErrors('hora_inicio');
    }

    public function test_bloqueio_recusa_horario_ocupado_e_impede_marcacao(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->post('/professor/avaliacao-fisica/bloqueios', [
                'data' => '2026-12-21',
                'dia_inteiro' => false,
                'hora_inicio' => '08:00',
                'hora_fim' => '09:00',
            ])
            ->assertSessionHasErrors('data');

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/bloqueios', [
                'data' => '2026-12-21',
                'dia_inteiro' => false,
                'hora_inicio' => '09:00',
                'hora_fim' => '10:00',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Bloqueio incluído.');

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.1.estado', 'bloqueado'));

        $outro = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);

        $this->actingAs($outro)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '09:00',
            ])
            ->assertSessionHasErrors('hora_inicio');
    }

    public function test_professor_marca_cancela_e_reagendar(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1, 'name' => 'Ana']);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $aluno->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Avaliação agendada.');

        $agendamento = AvaliacaoFisicaAgendamento::query()->firstOrFail();

        $this->actingAs($professor)
            ->put('/professor/avaliacao-fisica/agendamentos/'.$agendamento->id.'/reagendar', [
                'data' => '2026-12-21',
                'hora_inicio' => '10:00',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Avaliação reagendada.');

        $this->assertDatabaseHas('avaliacao_fisica_agendamentos', [
            'id' => $agendamento->id,
            'status' => AvaliacaoFisicaAgenda::STATUS_AGENDADO,
        ]);

        $agendamento->refresh();
        $this->assertSame('10:00', substr((string) $agendamento->hora_inicio, 0, 5));

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Avaliação cancelada.');

        $this->assertDatabaseHas('avaliacao_fisica_agendamentos', [
            'id' => $agendamento->id,
            'status' => AvaliacaoFisicaAgenda::STATUS_CANCELADO,
        ]);

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.2.estado', 'disponivel')
                ->where('datasComAgendamento', []));
    }

    public function test_calendario_marca_dia_com_agendamento_e_ignora_cancelado(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica')
            ->assertInertia(fn (Assert $page) => $page
                ->where('datasComAgendamento', []));

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $aluno->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('datasComAgendamento', ['2026-12-21']));

        $agendamento = AvaliacaoFisicaAgendamento::query()->firstOrFail();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('datasComAgendamento', []));
    }

    public function test_aluno_cancela_o_proprio_e_nao_o_de_outro(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $outro = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $agendamento = AvaliacaoFisicaAgendamento::query()->firstOrFail();

        $this->actingAs($outro)
            ->post('/alunos/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertNotFound();

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertSessionHas('mensagem.sucesso', 'Avaliação cancelada.');

        $this->assertDatabaseHas('avaliacao_fisica_agendamentos', [
            'id' => $agendamento->id,
            'status' => AvaliacaoFisicaAgenda::STATUS_CANCELADO,
        ]);
    }

    public function test_aluno_nao_abre_rota_de_professor_e_professor_volta_da_rota_do_aluno(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->get('/professor/avaliacao-fisica')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($professor)
            ->get('/alunos/avaliacao-fisica')
            ->assertRedirect('/professor');
    }

    public function test_intervalo_altera_a_grade(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->put('/professor/avaliacao-fisica/config', [
                'duracao_minutos' => 60,
                'intervalo_minutos' => 15,
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->has('slots', 3)
                ->where('slots.0.hora_inicio', '08:00')
                ->where('slots.1.hora_inicio', '09:15')
                ->where('slots.2.hora_inicio', '10:30'));
    }

    private function criarFaixaSegunda(): void
    {
        AvaliacaoFisicaFaixa::query()->create([
            'dia_semana' => 1,
            'hora_inicio' => '08:00:00',
            'hora_fim' => '12:00:00',
        ]);
    }
}
