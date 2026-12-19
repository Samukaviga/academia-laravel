<?php

namespace Tests\Feature;

use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\AvaliacaoFisicaBloqueio;
use App\Models\AvaliacaoFisicaBloqueioSemana;
use App\Models\AvaliacaoFisicaConfig;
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
                ->where('datasComAgendamento', [])
                ->missing('livresHorizonte'));
    }

    public function test_get_sem_config_nao_grava_linha(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        AvaliacaoFisicaConfig::query()->delete();
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('duracao', 60)
                ->where('intervalo', 0));

        $this->assertDatabaseCount('avaliacao_fisica_config', 0);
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

    public function test_bloqueio_semanal_fecha_horario_em_toda_ocorrencia_do_dia(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/bloqueios-semana', [
                'dia_semana' => 1,
                'hora_inicio' => '09:00',
                'hora_fim' => '10:00',
                'motivo' => 'Reunião',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Bloqueio semanal incluído.');

        $this->assertDatabaseHas('avaliacao_fisica_bloqueios_semana', [
            'dia_semana' => 1,
            'motivo' => 'Reunião',
        ]);

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->has('bloqueiosSemana', 1)
                ->where('bloqueiosSemana.0.hora_inicio', '09:00')
                ->where('bloqueiosSemana.0.hora_fim', '10:00')
                ->where('slots.1.hora_inicio', '09:00')
                ->where('slots.1.estado', 'bloqueado')
                ->where('slots.0.estado', 'disponivel'));

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-28')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.1.hora_inicio', '09:00')
                ->where('slots.1.estado', 'bloqueado'));

        $this->actingAs($aluno)
            ->get('/alunos/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->has('slots', 3)
                ->where('slots.0.hora_inicio', '08:00')
                ->where('slots.1.hora_inicio', '10:00'));

        $this->actingAs($aluno)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-28',
                'hora_inicio' => '09:00',
            ])
            ->assertSessionHasErrors('hora_inicio');
    }

    public function test_bloqueio_semanal_recusa_fim_invalido_fora_da_faixa_e_horario_ocupado(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->post('/professor/avaliacao-fisica/bloqueios-semana', [
                'dia_semana' => 1,
                'hora_inicio' => '10:00',
                'hora_fim' => '10:00',
            ])
            ->assertSessionHasErrors('hora_fim');

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->post('/professor/avaliacao-fisica/bloqueios-semana', [
                'dia_semana' => 1,
                'hora_inicio' => '13:00',
                'hora_fim' => '14:00',
            ])
            ->assertSessionHasErrors('hora_inicio');

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->post('/professor/avaliacao-fisica/bloqueios-semana', [
                'dia_semana' => 1,
                'hora_inicio' => '08:00',
                'hora_fim' => '09:00',
            ])
            ->assertSessionHasErrors('hora_inicio');

        $this->assertDatabaseCount('avaliacao_fisica_bloqueios_semana', 0);
    }

    public function test_remover_bloqueio_semanal_libera_horario(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/bloqueios-semana', [
                'dia_semana' => 1,
                'hora_inicio' => '09:00',
                'hora_fim' => '10:00',
            ])
            ->assertSessionHasNoErrors();

        $bloqueio = AvaliacaoFisicaBloqueioSemana::query()->firstOrFail();

        $this->actingAs($professor)
            ->delete('/professor/avaliacao-fisica/bloqueios-semana/'.$bloqueio->id)
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Bloqueio semanal removido.');

        $this->assertDatabaseMissing('avaliacao_fisica_bloqueios_semana', ['id' => $bloqueio->id]);

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.1.hora_inicio', '09:00')
                ->where('slots.1.estado', 'disponivel'));
    }

    public function test_aluno_nao_inclui_nem_remove_bloqueio_semanal(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $bloqueio = AvaliacaoFisicaBloqueioSemana::query()->create([
            'dia_semana' => 1,
            'hora_inicio' => '09:00:00',
            'hora_fim' => '10:00:00',
        ]);

        $this->actingAs($aluno)
            ->post('/professor/avaliacao-fisica/bloqueios-semana', [
                'dia_semana' => 1,
                'hora_inicio' => '10:00',
                'hora_fim' => '11:00',
            ])
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->delete('/professor/avaliacao-fisica/bloqueios-semana/'.$bloqueio->id)
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->assertDatabaseCount('avaliacao_fisica_bloqueios_semana', 1);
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

    public function test_mudanca_de_duracao_nao_libera_horario_sobreposto(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1, 'name' => 'Ana']);
        $outro = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $aluno->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->put('/professor/avaliacao-fisica/config', [
                'duracao_minutos' => 30,
                'intervalo_minutos' => 0,
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.0.hora_inicio', '08:00')
                ->where('slots.0.hora_fim', '09:00')
                ->where('slots.0.estado', 'ocupado')
                ->where('slots.0.agendamento.aluno', 'Ana')
                ->where('slots.0.agendamento.hora_inicio', '08:00')
                ->where('slots.0.agendamento.hora_fim', '09:00')
                ->where('slots.0.agendamento.futuro', true)
                ->where('slots.1.hora_inicio', '09:00')
                ->where('slots.1.estado', 'disponivel'));

        $this->actingAs($outro)
            ->get('/alunos/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->has('slots', 6)
                ->where('slots.0.hora_inicio', '09:00')
                ->where('slots.1.hora_inicio', '09:30'));

        $this->actingAs($outro)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:30',
            ])
            ->assertSessionHasErrors('hora_inicio');

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $outro->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:30',
            ])
            ->assertSessionHasErrors('hora_inicio');
    }

    public function test_avaliacao_iniciada_nao_expoe_acoes_e_recusa_cancelar(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $aluno->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $agendamento = AvaliacaoFisicaAgendamento::query()->firstOrFail();

        Carbon::setTestNow('2026-12-21 08:00:00');

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.0.estado', 'ocupado')
                ->where('slots.0.agendamento.futuro', false));

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->post('/professor/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertSessionHasErrors('agendamento');

        $this->assertDatabaseHas('avaliacao_fisica_agendamentos', [
            'id' => $agendamento->id,
            'status' => AvaliacaoFisicaAgenda::STATUS_AGENDADO,
        ]);
    }

    public function test_banco_recusa_dois_agendados_no_mesmo_horario(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $outro = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);

        AvaliacaoFisicaAgendamento::query()->create([
            'aluno_id' => $aluno->id,
            'data' => '2026-12-21',
            'hora_inicio' => '08:00:00',
            'hora_fim' => '09:00:00',
            'status' => AvaliacaoFisicaAgenda::STATUS_AGENDADO,
            'marcado_por' => 'professor',
        ]);

        $this->expectException(\Illuminate\Database\UniqueConstraintViolationException::class);

        AvaliacaoFisicaAgendamento::query()->create([
            'aluno_id' => $outro->id,
            'data' => '2026-12-21',
            'hora_inicio' => '08:00:00',
            'hora_fim' => '09:00:00',
            'status' => AvaliacaoFisicaAgenda::STATUS_AGENDADO,
            'marcado_por' => 'aluno',
        ]);
    }

    public function test_reagendar_carrega_horarios_livres_do_horizonte(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $this->criarFaixaSegunda();

        $versao = $this->actingAs($professor)
            ->withHeaders(['X-Inertia' => 'true'])
            ->get('/professor/avaliacao-fisica')
            ->headers
            ->get('X-Inertia-Version');

        $this->actingAs($professor)
            ->withHeaders([
                'X-Inertia' => 'true',
                'X-Inertia-Version' => (string) $versao,
                'X-Inertia-Partial-Component' => 'Professor/AvaliacaoFisica',
                'X-Inertia-Partial-Data' => 'livresHorizonte',
            ])
            ->get('/professor/avaliacao-fisica')
            ->assertOk()
            ->assertJsonPath('props.livresHorizonte.0.data', '2026-12-21')
            ->assertJsonPath('props.livresHorizonte.0.hora_inicio', '08:00');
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

    public function test_intervalo_com_agendamento_nao_libera_horario_sobreposto(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1, 'name' => 'Ana']);
        $outro = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $aluno->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->put('/professor/avaliacao-fisica/config', [
                'duracao_minutos' => 60,
                'intervalo_minutos' => 15,
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.0.hora_inicio', '08:00')
                ->where('slots.0.hora_fim', '09:00')
                ->where('slots.0.estado', 'ocupado')
                ->where('slots.0.agendamento.hora_inicio', '08:00')
                ->where('slots.0.agendamento.hora_fim', '09:00')
                ->where('slots.1.hora_inicio', '09:15')
                ->where('slots.1.estado', 'disponivel'));

        $this->actingAs($outro)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasErrors('hora_inicio');
    }

    public function test_agendamento_fora_da_grade_continua_ocupado(): void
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
            ->assertSessionHasNoErrors();

        $faixa = AvaliacaoFisicaFaixa::query()->firstOrFail();

        $this->actingAs($professor)
            ->put('/professor/avaliacao-fisica/faixas/'.$faixa->id, [
                'dia_semana' => 1,
                'hora_inicio' => '09:00',
                'hora_fim' => '12:00',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Faixa atualizada.');

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.0.estado', 'ocupado')
                ->where('slots.0.hora_inicio', '08:00')
                ->where('slots.0.hora_fim', '09:00')
                ->where('slots.0.agendamento.hora_inicio', '08:00')
                ->where('slots.0.agendamento.hora_fim', '09:00')
                ->where('slots.0.agendamento.aluno', 'Ana')
                ->where('slots.1.hora_inicio', '09:00')
                ->where('slots.1.estado', 'disponivel'));

        $this->assertDatabaseHas('avaliacao_fisica_agendamentos', [
            'aluno_id' => $aluno->id,
            'data' => '2026-12-21',
            'status' => AvaliacaoFisicaAgenda::STATUS_AGENDADO,
        ]);
    }

    public function test_avaliacao_iniciada_recusa_reagendar_e_cancelar_do_aluno(): void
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

        $agendamento = AvaliacaoFisicaAgendamento::query()->firstOrFail();

        Carbon::setTestNow('2026-12-21 08:00:00');

        $this->actingAs($aluno)
            ->get('/alunos/avaliacao-fisica?data=2026-12-21')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('agendamento', null)
                ->has('slots', 3)
                ->where('slots.0.hora_inicio', '09:00'));

        $this->actingAs($professor)
            ->from('/professor/avaliacao-fisica')
            ->put('/professor/avaliacao-fisica/agendamentos/'.$agendamento->id.'/reagendar', [
                'data' => '2026-12-21',
                'hora_inicio' => '10:00',
            ])
            ->assertSessionHasErrors('agendamento');

        $this->actingAs($aluno)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertSessionHasErrors('agendamento');

        $agendamento->refresh();
        $this->assertSame(AvaliacaoFisicaAgenda::STATUS_AGENDADO, $agendamento->status);
        $this->assertSame('08:00', substr((string) $agendamento->hora_inicio, 0, 5));
        $this->assertSame('2026-12-21', $agendamento->data->toDateString());
    }

    public function test_editar_e_remover_faixa_e_remover_bloqueio(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();
        $faixa = AvaliacaoFisicaFaixa::query()->firstOrFail();

        $this->actingAs($professor)
            ->put('/professor/avaliacao-fisica/faixas/'.$faixa->id, [
                'dia_semana' => 1,
                'hora_inicio' => '08:00',
                'hora_fim' => '10:00',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Faixa atualizada.');

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->has('slots', 2)
                ->where('slots.0.hora_inicio', '08:00')
                ->where('slots.1.hora_inicio', '09:00'));

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $aluno->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->delete('/professor/avaliacao-fisica/faixas/'.$faixa->id)
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Faixa removida.');

        $this->assertDatabaseMissing('avaliacao_fisica_faixas', ['id' => $faixa->id]);
        $this->assertDatabaseHas('avaliacao_fisica_agendamentos', [
            'aluno_id' => $aluno->id,
            'status' => AvaliacaoFisicaAgenda::STATUS_AGENDADO,
        ]);

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->has('slots', 1)
                ->where('slots.0.estado', 'ocupado')
                ->where('slots.0.agendamento.hora_inicio', '08:00')
                ->where('slots.0.agendamento.hora_fim', '09:00'));

        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/bloqueios', [
                'data' => '2026-12-21',
                'dia_inteiro' => false,
                'hora_inicio' => '09:00',
                'hora_fim' => '10:00',
            ])
            ->assertSessionHasNoErrors();

        $bloqueio = AvaliacaoFisicaBloqueio::query()->firstOrFail();

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.1.estado', 'bloqueado'));

        $this->actingAs($professor)
            ->delete('/professor/avaliacao-fisica/bloqueios/'.$bloqueio->id)
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensagem.sucesso', 'Bloqueio removido.');

        $this->assertDatabaseMissing('avaliacao_fisica_bloqueios', ['id' => $bloqueio->id]);

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->where('slots.1.hora_inicio', '09:00')
                ->where('slots.1.estado', 'disponivel'));
    }

    public function test_data_invalida_ou_fora_do_horizonte_abre_hoje(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);

        foreach (['nao-e-data', '2026-13-40', '2026-12-20', '2027-02-20'] as $data) {
            $this->actingAs($professor)
                ->get('/professor/avaliacao-fisica?data='.$data)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('data', '2026-12-21')
                    ->where('dataMin', '2026-12-21')
                    ->where('dataMax', '2027-02-19'));

            $this->actingAs($aluno)
                ->get('/alunos/avaliacao-fisica?data='.$data)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('data', '2026-12-21')
                    ->where('dataMin', '2026-12-21')
                    ->where('dataMax', '2027-02-19'));
        }

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2027-02-19')
            ->assertInertia(fn (Assert $page) => $page->where('data', '2027-02-19'));
    }

    public function test_horario_que_ja_comecou_fica_encerrado(): void
    {
        Carbon::setTestNow('2026-12-21 09:30:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($professor)
            ->get('/professor/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->has('slots', 4)
                ->where('slots.0.hora_inicio', '08:00')
                ->where('slots.0.estado', 'encerrado')
                ->where('slots.1.hora_inicio', '09:00')
                ->where('slots.1.estado', 'encerrado')
                ->where('slots.2.hora_inicio', '10:00')
                ->where('slots.2.estado', 'disponivel'));

        $this->actingAs($aluno)
            ->get('/alunos/avaliacao-fisica?data=2026-12-21')
            ->assertInertia(fn (Assert $page) => $page
                ->has('slots', 2)
                ->where('slots.0.hora_inicio', '10:00')
                ->where('slots.1.hora_inicio', '11:00'));

        $this->actingAs($aluno)
            ->from('/alunos/avaliacao-fisica')
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '09:00',
            ])
            ->assertSessionHasErrors('hora_inicio');
    }

    public function test_home_e_sino_do_aluno_mostram_agendamento_futuro(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/Index')
                ->where('agendamentoAvaliacao', null)
                ->has('alertasAvaliacao', 0));

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/Index')
                ->where('agendamentoAvaliacao.data_exibicao', '21/12/2026')
                ->where('agendamentoAvaliacao.hora_inicio', '08:00')
                ->where('agendamentoAvaliacao.hora_fim', '09:00'));

        $this->actingAs($aluno)
            ->get('/alunos/avaliacao-fisica')
            ->assertInertia(fn (Assert $page) => $page
                ->where('agendamentoAvaliacao.data_exibicao', '21/12/2026')
                ->where('agendamentoAvaliacao.hora_inicio', '08:00'));

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->where('agendamentoAvaliacao', null)
                ->has('alertasAvaliacao', 1)
                ->where('alertasAvaliacao.0.nome', $aluno->name)
                ->where('alertasAvaliacao.0.data', '2026-12-21')
                ->where('alertasAvaliacao.0.data_exibicao', '21/12/2026')
                ->where('alertasAvaliacao.0.hora_inicio', '08:00')
                ->where('alertasAvaliacao.0.hora_fim', '09:00'));

        $agendamento = AvaliacaoFisicaAgendamento::query()->firstOrFail();

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos/'.$agendamento->id.'/cancelar')
            ->assertSessionHasNoErrors();

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertInertia(fn (Assert $page) => $page
                ->where('agendamentoAvaliacao', null));

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasAvaliacao', 0));

        $this->actingAs($aluno)
            ->post('/alunos/avaliacao-fisica/agendamentos', [
                'data' => '2026-12-21',
                'hora_inicio' => '09:00',
            ])
            ->assertSessionHasNoErrors();

        Carbon::setTestNow('2026-12-21 09:00:00');

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertInertia(fn (Assert $page) => $page
                ->where('agendamentoAvaliacao', null));

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasAvaliacao', 0));
    }

    public function test_sino_do_professor_lista_avaliacoes_futuras_na_ordem(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $bruno = User::factory()->create(['name' => 'Bruno Tarde', 'tipo_usuario' => 0, 'ativo' => 1]);
        $ana = User::factory()->create(['name' => 'Ana Cedo', 'tipo_usuario' => 0, 'ativo' => 1]);
        $carla = User::factory()->create(['name' => 'Carla Depois', 'tipo_usuario' => 0, 'ativo' => 1]);
        $this->criarFaixaSegunda();
        AvaliacaoFisicaFaixa::query()->create([
            'dia_semana' => 2,
            'hora_inicio' => '08:00:00',
            'hora_fim' => '12:00:00',
        ]);

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $bruno->id,
                'data' => '2026-12-21',
                'hora_inicio' => '09:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $ana->id,
                'data' => '2026-12-21',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->post('/professor/avaliacao-fisica/agendamentos', [
                'aluno_id' => $carla->id,
                'data' => '2026-12-22',
                'hora_inicio' => '08:00',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasAvaliacao', 3)
                ->where('alertasAvaliacao.0.nome', 'Ana Cedo')
                ->where('alertasAvaliacao.0.hora_inicio', '08:00')
                ->where('alertasAvaliacao.1.nome', 'Bruno Tarde')
                ->where('alertasAvaliacao.1.hora_inicio', '09:00')
                ->where('alertasAvaliacao.2.nome', 'Carla Depois')
                ->where('alertasAvaliacao.2.data', '2026-12-22'));

        $this->actingAs($ana)
            ->get('/alunos')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasAvaliacao', 0)
                ->where('agendamentoAvaliacao.hora_inicio', '08:00'));
    }

    public function test_aluno_inativo_abre_a_tela_sem_horarios(): void
    {
        Carbon::setTestNow('2026-12-21 07:00:00');
        $inativo = User::factory()->create(['tipo_usuario' => 0, 'ativo' => 0]);
        $this->criarFaixaSegunda();

        $this->actingAs($inativo)
            ->get('/alunos/avaliacao-fisica?data=2026-12-21')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/AvaliacaoFisica')
                ->where('ativo', false)
                ->where('agendamento', null)
                ->has('slots', 0));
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
