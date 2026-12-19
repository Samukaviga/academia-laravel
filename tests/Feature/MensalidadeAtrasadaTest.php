<?php

namespace Tests\Feature;

use App\Models\Assinatura;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MensalidadeAtrasadaTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_aluno_atrasado_ve_o_aviso_no_sino(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => 10,
        ]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/Index')
                ->where('mensalidadeAtrasada.vencimento', '10/03/2026')
                ->has('alertasMensalidade', 0)
                ->missing('aluno.dia_vencimento')
                ->missing('aluno.mensalidade_paga_ate')
                ->missing('mensalidade')
                ->missing('aluno.mensalidade'));
    }

    public function test_no_dia_do_vencimento_o_aluno_ainda_nao_ve_o_aviso(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-10', 'America/Sao_Paulo'));

        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => 10,
        ]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidadeAtrasada', null));
    }

    public function test_mes_pago_assinante_inativo_e_sem_dia_nao_mostram_o_aviso(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        $pago = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => 10,
            'mensalidade_paga_ate' => '2026-03',
        ]);
        $assinante = User::factory()->create([
            'tipo_usuario' => 0,
            'categoria' => 'assinante',
            'assinatura_id' => $wellhub->id,
            'dia_vencimento' => 10,
        ]);
        $inativo = User::factory()->create([
            'tipo_usuario' => 0,
            'ativo' => false,
            'dia_vencimento' => 10,
        ]);
        $semDia = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => null,
        ]);

        foreach ([$pago, $assinante, $inativo, $semDia] as $aluno) {
            $this->actingAs($aluno)
                ->get('/alunos')
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('mensalidadeAtrasada', null));
        }
    }

    public function test_mes_anterior_em_aberto_com_vencimento_futuro_nao_avisa(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-05', 'America/Sao_Paulo'));

        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => 10,
            'mensalidade_paga_ate' => '2026-01',
        ]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidadeAtrasada', null));
    }

    public function test_professor_ve_so_os_alunos_atrasados_na_ordem(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $wellhub = Assinatura::query()->where('nome', 'Wellhub')->firstOrFail();
        $depois = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Bruno Atrasado',
            'dia_vencimento' => 12,
        ]);
        $antes = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Ana Atrasada',
            'dia_vencimento' => 8,
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'No dia',
            'dia_vencimento' => 15,
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Pago',
            'dia_vencimento' => 5,
            'mensalidade_paga_ate' => '2026-03',
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Assinante',
            'categoria' => 'assinante',
            'assinatura_id' => $wellhub->id,
            'dia_vencimento' => 5,
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Inativo',
            'ativo' => false,
            'dia_vencimento' => 5,
        ]);
        User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Sem dia',
        ]);

        $this->actingAs($professor)
            ->get('/professor')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidadeAtrasada', null)
                ->has('alertasMensalidade', 2)
                ->where('alertasMensalidade.0.id', $antes->id)
                ->where('alertasMensalidade.0.nome', 'Ana Atrasada')
                ->where('alertasMensalidade.0.vencimento', '08/03/2026')
                ->where('alertasMensalidade.1.id', $depois->id)
                ->where('alertasMensalidade.1.nome', 'Bruno Atrasado')
                ->where('alertasMensalidade.1.vencimento', '12/03/2026'));
    }

    public function test_marcar_pago_tira_o_aviso_dos_dois_sinos(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-15', 'America/Sao_Paulo'));

        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'name' => 'Aluno Atrasado',
            'dia_vencimento' => 10,
        ]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidadeAtrasada.vencimento', '10/03/2026'));

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasMensalidade', 1)
                ->where('alertasMensalidade.0.id', $aluno->id));

        $this->actingAs($professor)
            ->post('/professor/'.$aluno->id.'/aluno/mensalidade/pagar')
            ->assertRedirect('/professor/'.$aluno->id.'/aluno');

        $this->actingAs($aluno->fresh())
            ->get('/alunos')
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidadeAtrasada', null));

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->has('alertasMensalidade', 0));
    }

    public function test_vencimento_em_mes_curto_cai_no_ultimo_dia(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-04-30', 'America/Sao_Paulo'));

        $aluno = User::factory()->create([
            'tipo_usuario' => 0,
            'dia_vencimento' => 31,
        ]);

        $this->actingAs($aluno)
            ->get('/alunos')
            ->assertInertia(fn (Assert $page) => $page
                ->where('mensalidadeAtrasada', null));
    }
}
