<?php

namespace Tests\Feature;

use App\Models\CanalComunicacao;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CanaisComunicacaoTest extends TestCase
{
    use RefreshDatabase;

    public function test_professor_ve_campos_vazios_quando_nada_foi_gravado(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->get('/professor/canais')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Professor/Canais')
                ->where('canais.whatsapp', '')
                ->where('canais.telefone', '')
                ->where('canais.email', '')
                ->where('canais.instagram', '')
                ->where('canais.facebook', '')
                ->where('canais.tiktok', '')
                ->where('canais.youtube', '')
                ->where('canais.site', ''));
    }

    public function test_professor_grava_canais_validos(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->put('/professor/canais', $this->canaisValidos())
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/canais')
            ->assertSessionHas('mensagem.sucesso', 'Canais atualizados.');

        $this->assertDatabaseHas('canais_comunicacao', [
            'whatsapp' => '(11) 98888-7777',
            'telefone' => '(11) 3333-4444',
            'email' => 'contato@focusfit.test',
            'instagram' => 'https://instagram.com/focusfit',
            'facebook' => 'https://facebook.com/focusfit',
            'tiktok' => 'https://tiktok.com/@focusfit',
            'youtube' => 'https://youtube.com/@focusfit',
            'site' => 'https://focusfit.test',
        ]);

        $this->actingAs($professor)
            ->get('/professor')
            ->assertInertia(fn (Assert $page) => $page
                ->where('modulos.canais.preenchidos', 8)
                ->where('modulos.canais.total', 8));
    }

    public function test_professor_nao_grava_email_ou_url_invalidos(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->from('/professor/canais')
            ->put('/professor/canais', [
                ...$this->canaisValidos(),
                'email' => 'contato-invalido',
                'instagram' => 'instagram.com/focusfit',
            ])
            ->assertRedirect('/professor/canais')
            ->assertSessionHasErrors(['email', 'instagram']);

        $this->assertDatabaseCount('canais_comunicacao', 0);
    }

    public function test_campo_vazio_apaga_o_canal(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->put('/professor/canais', $this->canaisValidos())
            ->assertSessionHasNoErrors();

        $this->actingAs($professor)
            ->put('/professor/canais', [
                ...$this->canaisValidos(),
                'facebook' => '',
                'site' => '  ',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/professor/canais');

        $registro = CanalComunicacao::query()->first();

        $this->assertNotNull($registro);
        $this->assertNull($registro->facebook);
        $this->assertNull($registro->site);
        $this->assertSame('(11) 98888-7777', $registro->whatsapp);
    }

    public function test_aluno_ve_so_canais_preenchidos_com_os_links(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => true]);

        $this->actingAs($professor)
            ->put('/professor/canais', [
                ...$this->canaisValidos(),
                'facebook' => '',
                'tiktok' => '',
                'youtube' => '',
                'site' => '',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($aluno)
            ->get('/alunos/canais')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/Canais')
                ->has('canais', 4)
                ->where('canais.0.chave', 'whatsapp')
                ->where('canais.0.valor', '(11) 98888-7777')
                ->where('canais.0.href', 'https://wa.me/5511988887777')
                ->where('canais.1.chave', 'telefone')
                ->where('canais.1.href', 'tel:1133334444')
                ->where('canais.2.chave', 'email')
                ->where('canais.2.href', 'mailto:contato@focusfit.test')
                ->where('canais.3.chave', 'instagram')
                ->where('canais.3.href', 'https://instagram.com/focusfit')
                ->where('canais.3.externo', true));
    }

    public function test_aluno_ve_mensagem_quando_nao_ha_canal(): void
    {
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->get('/alunos/canais')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/Canais')
                ->has('canais', 0));
    }

    public function test_aluno_inativo_ve_os_canais(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0, 'ativo' => false]);

        $this->actingAs($professor)
            ->put('/professor/canais', [
                'whatsapp' => '11988887777',
                'telefone' => '',
                'email' => '',
                'instagram' => '',
                'facebook' => '',
                'tiktok' => '',
                'youtube' => '',
                'site' => '',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('canais_comunicacao', [
            'whatsapp' => '(11) 98888-7777',
        ]);

        $this->actingAs($aluno)
            ->get('/alunos/canais')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Aluno/Canais')
                ->has('canais', 1)
                ->where('canais.0.valor', '(11) 98888-7777')
                ->where('canais.0.href', 'https://wa.me/5511988887777'));
    }

    public function test_mascara_grava_numero_com_55_e_recusa_incompleto(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);

        $this->actingAs($professor)
            ->put('/professor/canais', [
                'whatsapp' => '5511988887777',
                'telefone' => '1133334444',
                'email' => '',
                'instagram' => '',
                'facebook' => '',
                'tiktok' => '',
                'youtube' => '',
                'site' => '',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('canais_comunicacao', [
            'whatsapp' => '(11) 98888-7777',
            'telefone' => '(11) 3333-4444',
        ]);

        $this->actingAs($professor)
            ->from('/professor/canais')
            ->put('/professor/canais', [
                'whatsapp' => '119888',
                'telefone' => '',
                'email' => '',
                'instagram' => '',
                'facebook' => '',
                'tiktok' => '',
                'youtube' => '',
                'site' => '',
            ])
            ->assertRedirect('/professor/canais')
            ->assertSessionHasErrors('whatsapp');

        $this->assertDatabaseHas('canais_comunicacao', [
            'whatsapp' => '(11) 98888-7777',
        ]);
    }

    public function test_aluno_nao_grava_e_professor_na_rota_do_aluno_volta_ao_dashboard(): void
    {
        $professor = User::factory()->create(['tipo_usuario' => 1]);
        $aluno = User::factory()->create(['tipo_usuario' => 0]);

        $this->actingAs($aluno)
            ->get('/professor/canais')
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->actingAs($aluno)
            ->put('/professor/canais', $this->canaisValidos())
            ->assertRedirect('/alunos')
            ->assertSessionHas('error', 'Acesso negado.');

        $this->assertDatabaseCount('canais_comunicacao', 0);

        $this->actingAs($professor)
            ->get('/alunos/canais')
            ->assertRedirect('/professor');
    }

    public function test_convidado_vai_para_o_login(): void
    {
        $this->get('/alunos/canais')->assertRedirect('/login');
        $this->get('/professor/canais')->assertRedirect('/alunos');
    }

    /**
     * @return array<string, string>
     */
    private function canaisValidos(): array
    {
        return [
            'whatsapp' => '(11) 98888-7777',
            'telefone' => '(11) 3333-4444',
            'email' => 'contato@focusfit.test',
            'instagram' => 'https://instagram.com/focusfit',
            'facebook' => 'https://facebook.com/focusfit',
            'tiktok' => 'https://tiktok.com/@focusfit',
            'youtube' => 'https://youtube.com/@focusfit',
            'site' => 'https://focusfit.test',
        ];
    }
}
