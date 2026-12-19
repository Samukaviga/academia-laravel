<?php

namespace Tests\Feature;

use App\Models\Agrupamento;
use App\Models\Assinatura;
use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\Exercicio;
use App\Models\MensalidadePagamento;
use App\Models\User;
use App\Support\Mensalidade;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardProfessorTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_professor_abre_o_dashboard_e_aluno_e_recusado(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/Dashboard')
                ->has('modulos')
                ->has('financeiro')
                ->has('trocas')
                ->has('avaliacoes'));

        $this->actingAs($professor)
            ->get('/professor/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Professor/Index'));

        $this->actingAs($aluno)
            ->get('/professor')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->get('/professor/alunos')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');
    }

    public function test_login_do_professor_cai_no_dashboard(): void
    {
        $professor = User::factory()->create([
            'tipo_usuario' => 1,
            'email' => 'professor@academia.test',
        ]);

        $this->post('/login', [
            'email' => $professor->email,
            'password' => 'password',
        ])->assertRedirect('/professor');

        $this->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Professor/Dashboard'));
    }

    public function test_dashboard_mostra_totais_dos_modulos(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        User::factory()->create(['tipo_usuario' => 0, 'ativo' => true]);
        User::factory()->create(['tipo_usuario' => 0, 'ativo' => false]);

        $ativo = Exercicio::query()->create([
            'agrupamento' => 'Peito',
            'nome' => 'Supino',
            'ativo' => true,
        ]);
        Exercicio::query()->create([
            'agrupamento' => 'Costas',
            'nome' => 'Remada',
            'ativo' => false,
        ]);
        Agrupamento::query()->create([
            'serie' => '3x10',
            'tipo' => 'A',
            'nivel' => '1',
            'id_exercicio' => $ativo->id,
            'ordem' => 1,
        ]);

        app(Mensalidade::class)->definirValor('120.50');

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('modulos.alunos.total', 2)
                ->where('modulos.alunos.ativos', 1)
                ->where('modulos.alunos.inativos', 1)
                ->where('modulos.exercicios.total', 2)
                ->where('modulos.exercicios.ativos', 1)
                ->where('modulos.exercicios.inativos', 1)
                ->where('modulos.agrupamentos.exercicios', 1)
                ->where('modulos.canais.preenchidos', 0)
                ->where('modulos.canais.total', 8)
                ->where('modulos.mensalidade.valor', 'R$ 120,50'));
    }

    public function test_financeiro_conta_so_aluno_ativo_da_academia(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        app(Mensalidade::class)->definirValor('100.00');

        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Pago',
            'ativo' => true,
            'categoria' => 'academia',
            'dia_vencimento' => 10,
            'mensalidade_paga_ate' => '2026-03',
        ]);
        $atrasado = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Atrasado',
            'ativo' => true,
            'categoria' => 'academia',
            'dia_vencimento' => 10,
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Devendo no prazo',
            'ativo' => true,
            'categoria' => 'academia',
            'dia_vencimento' => 20,
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Inativo',
            'ativo' => false,
            'categoria' => 'academia',
            'dia_vencimento' => 5,
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Assinante',
            'ativo' => true,
            'categoria' => 'assinante',
            'assinatura_id' => $wellhub->id,
            'dia_vencimento' => 5,
        ]);

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('financeiro.valor', 'R$ 100,00')
                ->where('financeiro.pagos', 1)
                ->where('financeiro.devendo', 2)
                ->where('financeiro.atrasados', 1)
                ->where('financeiro.previsto', 'R$ 300,00')
                ->where('financeiro.recebido', 'R$ 100,00')
                ->where('financeiro.em_aberto', 'R$ 200,00')
                ->has('financeiro.lista', 1)
                ->where('financeiro.lista.0.id', $atrasado->id)
                ->where('financeiro.lista.0.nome', 'Atrasado')
                ->where('financeiro.lista.0.vencimento', '10/03/2026')
                ->where('financeiro.lista_total', 1)
                ->where('financeiro.competencia', '2026-03')
                ->where('financeiro.mes_atual', true)
                ->where('financeiro.sem_registro', false)
                ->has('financeiro.meses', 12));
    }

    public function test_financeiro_mes_anterior_sem_historico_fica_vazio(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        app(Mensalidade::class)->definirValor('100.00');

        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Pago ate marco',
            'ativo' => true,
            'categoria' => 'academia',
            'dia_vencimento' => 10,
            'mensalidade_paga_ate' => '2026-03',
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Devendo fevereiro',
            'ativo' => true,
            'categoria' => 'academia',
            'dia_vencimento' => 20,
        ]);

        $this->actingAs($professor)
            ->get('/professor?mes=2026-02')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('financeiro.competencia', '2026-02')
                ->where('financeiro.mes_atual', false)
                ->where('financeiro.sem_registro', true)
                ->where('financeiro.pagos', 0)
                ->where('financeiro.recebido', '—')
                ->has('financeiro.lista', 0)
                ->where('financeiro.lista_total', 0));

        $this->actingAs($professor)
            ->get('/professor?mes=2026-04')
            ->assertInertia(fn (Assert $page) => $page
                ->where('financeiro.competencia', '2026-03')
                ->where('financeiro.mes_atual', true));

        $this->actingAs($professor)
            ->get('/professor?mes=2025-03')
            ->assertInertia(fn (Assert $page) => $page
                ->where('financeiro.competencia', '2026-03'));

        $this->actingAs($professor)
            ->get('/professor?mes=invalido')
            ->assertInertia(fn (Assert $page) => $page
                ->where('financeiro.competencia', '2026-03'));
    }

    public function test_financeiro_mes_anterior_mostra_pagamentos_gravados(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        app(Mensalidade::class)->definirValor('100.00');

        $bruno = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Bruno',
            'ativo' => true,
            'categoria' => 'academia',
        ]);
        $ana = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Ana',
            'ativo' => false,
            'categoria' => 'academia',
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Sem historico',
            'ativo' => true,
            'categoria' => 'academia',
            'mensalidade_paga_ate' => '2026-03',
        ]);

        MensalidadePagamento::query()->create([
            'user_id' => $bruno->id,
            'competencia' => '2026-02',
            'valor' => '90.00',
        ]);
        MensalidadePagamento::query()->create([
            'user_id' => $ana->id,
            'competencia' => '2026-02',
            'valor' => '90.00',
        ]);

        $this->actingAs($professor)
            ->get('/professor?mes=2026-02')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('financeiro.competencia', '2026-02')
                ->where('financeiro.mes_atual', false)
                ->where('financeiro.sem_registro', false)
                ->where('financeiro.pagos', 2)
                ->where('financeiro.devendo', null)
                ->where('financeiro.atrasados', null)
                ->where('financeiro.previsto', '—')
                ->where('financeiro.recebido', 'R$ 180,00')
                ->where('financeiro.em_aberto', '—')
                ->has('financeiro.lista', 2)
                ->where('financeiro.lista.0.id', $ana->id)
                ->where('financeiro.lista.0.nome', 'Ana')
                ->where('financeiro.lista.1.id', $bruno->id)
                ->where('financeiro.lista_total', 2));
    }

    public function test_pagamento_do_mes_aparece_no_dashboard_quando_o_mes_fecha(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Pago em marco',
            'ativo' => true,
            'categoria' => 'academia',
        ]);
        app(Mensalidade::class)->definirValor('100.00');

        $this->actingAs($professor)
            ->post('/professor/'.$aluno->id.'/aluno/mensalidade/pagar')
            ->assertRedirect('/professor/'.$aluno->id.'/aluno');

        Carbon::setTestNow(Carbon::parse('2026-04-01', 'America/Sao_Paulo'));

        $this->actingAs($professor)
            ->get('/professor?mes=2026-03')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('financeiro.competencia', '2026-03')
                ->where('financeiro.mes_atual', false)
                ->where('financeiro.sem_registro', false)
                ->where('financeiro.pagos', 1)
                ->where('financeiro.recebido', 'R$ 100,00')
                ->where('financeiro.lista.0.id', $aluno->id));
    }

    public function test_sem_valor_de_mensalidade_os_reais_aparecem_como_traco(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => true,
            'categoria' => 'academia',
        ]);

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('financeiro.valor', '—')
                ->where('financeiro.previsto', '—')
                ->where('financeiro.recebido', '—')
                ->where('financeiro.em_aberto', '—')
                ->where('modulos.mensalidade.valor', '—'));
    }

    public function test_trocas_contam_aluno_ativo_e_ignoram_o_limpar_do_sino(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $precisa = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Precisa Trocar',
            'ativo' => true,
            'data_troca' => '2026-03-15',
        ]);
        $emBreve = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Troca em breve',
            'ativo' => true,
            'data_troca' => '2026-03-20',
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Em Dia',
            'ativo' => true,
            'data_troca' => '2026-04-20',
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Inativo Precisa',
            'ativo' => false,
            'data_troca' => '2026-03-10',
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Sem Data',
            'ativo' => true,
            'data_troca' => null,
        ]);

        $this->actingAs($professor)
            ->from('/professor')
            ->post('/professor/notificacoes/'.$precisa->id.'/limpar')
            ->assertRedirect('/professor');

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasTroca', 1)
                ->where('alertasTroca.0.id', $emBreve->id)
                ->where('trocas.precisa', 2)
                ->where('trocas.em_dia', 2)
                ->has('trocas.lista', 2)
                ->where('trocas.lista.0.id', $precisa->id)
                ->where('trocas.lista.0.nome', 'Precisa Trocar')
                ->where('trocas.lista.0.data_troca', '15/03/2026')
                ->where('trocas.lista.0.rotulo', 'Troca hoje')
                ->where('trocas.lista.1.id', $emBreve->id)
                ->where('trocas.lista_total', 2));
    }

    public function test_avaliacoes_de_hoje_e_futuras_aparecem_na_lista(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-21 09:30:00', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $hojeCedo = User::factory()->create(['tipo_usuario' => 0, 'name' => 'Hoje Cedo', 'ativo' => true]);
        $hojeTarde = User::factory()->create(['tipo_usuario' => 0, 'name' => 'Hoje Tarde', 'ativo' => true]);
        $amanha = User::factory()->create(['tipo_usuario' => 0, 'name' => 'Amanha', 'ativo' => true]);
        $cancelado = User::factory()->create(['tipo_usuario' => 0, 'name' => 'Cancelado', 'ativo' => true]);

        AvaliacaoFisicaAgendamento::query()->create([
            'aluno_id' => $hojeCedo->id,
            'data' => '2026-12-21',
            'hora_inicio' => '08:00:00',
            'hora_fim' => '09:00:00',
            'status' => 'agendado',
            'marcado_por' => 'professor',
        ]);
        $futuroHoje = AvaliacaoFisicaAgendamento::query()->create([
            'aluno_id' => $hojeTarde->id,
            'data' => '2026-12-21',
            'hora_inicio' => '10:00:00',
            'hora_fim' => '11:00:00',
            'status' => 'agendado',
            'marcado_por' => 'professor',
        ]);
        AvaliacaoFisicaAgendamento::query()->create([
            'aluno_id' => $amanha->id,
            'data' => '2026-12-22',
            'hora_inicio' => '08:00:00',
            'hora_fim' => '09:00:00',
            'status' => 'agendado',
            'marcado_por' => 'aluno',
        ]);
        AvaliacaoFisicaAgendamento::query()->create([
            'aluno_id' => $cancelado->id,
            'data' => '2026-12-22',
            'hora_inicio' => '10:00:00',
            'hora_fim' => '11:00:00',
            'status' => 'cancelado',
            'marcado_por' => 'aluno',
        ]);

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('avaliacoes.hoje', 2)
                ->where('avaliacoes.futuras', 2)
                ->where('modulos.avaliacoes.futuras', 2)
                ->has('avaliacoes.lista', 2)
                ->where('avaliacoes.lista.0.id', $futuroHoje->id)
                ->where('avaliacoes.lista.0.nome', 'Hoje Tarde')
                ->where('avaliacoes.lista.0.data', '2026-12-21')
                ->where('avaliacoes.lista.0.data_exibicao', '21/12/2026')
                ->where('avaliacoes.lista.0.hora_inicio', '10:00')
                ->where('avaliacoes.lista.0.hora_fim', '11:00')
                ->where('avaliacoes.lista.1.nome', 'Amanha')
                ->where('avaliacoes.lista_total', 2));
    }

    public function test_listas_mostram_no_maximo_cinco_itens(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);

        foreach (range(1, 6) as $indice) {
            User::factory()->create([
                'tipo_usuario' => 0,
                'name' => 'Atrasado '.$indice,
                'ativo' => true,
                'categoria' => 'academia',
                'dia_vencimento' => 10,
                'data_troca' => '2026-03-14',
            ]);
        }

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('financeiro.lista', 5)
                ->where('financeiro.lista_total', 6)
                ->has('trocas.lista', 5)
                ->where('trocas.lista_total', 6));
    }
}
