<?php

namespace App\Support;

use App\Models\Configuracao;
use App\Models\User;
use Carbon\Carbon;

class Mensalidade
{
    public const CHAVE = 'mensalidade.valor';

    public function valor(): ?string
    {
        $valor = Configuracao::query()->where('chave', self::CHAVE)->value('valor');
        $texto = trim((string) $valor);

        if ($valor === null || $texto === '' || ! is_numeric($texto) || (float) $texto <= 0) {
            return null;
        }

        return number_format((float) $texto, 2, '.', '');
    }

    public function valorExibicao(): string
    {
        $valor = $this->valor();

        if ($valor === null) {
            return '—';
        }

        return 'R$ '.number_format((float) $valor, 2, ',', '.');
    }

    public function definirValor(string $valor): void
    {
        Configuracao::query()->updateOrCreate(
            ['chave' => self::CHAVE],
            ['valor' => number_format((float) $valor, 2, '.', '')],
        );
    }

    public function competenciaAtual(): string
    {
        return Carbon::today()->format('Y-m');
    }

    public function proximaCompetencia(): string
    {
        return Carbon::today()->startOfMonth()->addMonth()->format('Y-m');
    }

    public function pago(User $aluno): bool
    {
        $pagoAte = $this->competenciaGravada($aluno);

        return $pagoAte !== null && $pagoAte >= $this->competenciaAtual();
    }

    public function status(User $aluno): string
    {
        if (! $this->ehAlunoAcademia($aluno)) {
            return '—';
        }

        return $this->pago($aluno) ? 'Pago' : 'Devendo';
    }

    public function diaExibicao(User $aluno): string
    {
        if (! $this->ehAlunoAcademia($aluno) || $aluno->dia_vencimento === null) {
            return '—';
        }

        return (string) $aluno->dia_vencimento;
    }

    public function pagoAteExibicao(User $aluno): ?string
    {
        $pagoAte = $this->competenciaGravada($aluno);

        if (! $this->ehAlunoAcademia($aluno) || $pagoAte === null || $pagoAte <= $this->competenciaAtual()) {
            return null;
        }

        [$ano, $mes] = explode('-', $pagoAte);

        return $mes.'/'.$ano;
    }

    public function marcarPago(User $aluno): void
    {
        $aluno->mensalidade_paga_ate = $this->competenciaAtual();
        $aluno->save();
    }

    public function antecipar(User $aluno): void
    {
        $aluno->mensalidade_paga_ate = $this->proximaCompetencia();
        $aluno->save();
    }

    public function ehAlunoAcademia(User $aluno): bool
    {
        return (int) $aluno->tipo_usuario === 0 && ($aluno->categoria ?: 'academia') === 'academia';
    }

    public function vencimentoDoMes(User $aluno): ?Carbon
    {
        if (! $this->ehAlunoAcademia($aluno) || $aluno->dia_vencimento === null) {
            return null;
        }

        $hoje = Carbon::today();
        $dia = min((int) $aluno->dia_vencimento, $hoje->daysInMonth);

        return $hoje->copy()->startOfMonth()->day($dia)->startOfDay();
    }

    public function atrasada(User $aluno): bool
    {
        if ($aluno->ativo === false || $this->pago($aluno)) {
            return false;
        }

        $vencimento = $this->vencimentoDoMes($aluno);

        return $vencimento !== null && Carbon::today()->gt($vencimento);
    }

    /**
     * @return array{vencimento: string}|null
     */
    public function avisoAluno(?User $user): ?array
    {
        if (! $user || ! $this->atrasada($user)) {
            return null;
        }

        return [
            'vencimento' => $this->vencimentoDoMes($user)->format('d/m/Y'),
        ];
    }

    /**
     * @return array<int, array{id: int, nome: string, vencimento: string}>
     */
    public function listaAtrasadas(): array
    {
        $alunos = User::query()
            ->where('tipo_usuario', 0)
            ->where('ativo', true)
            ->whereNotNull('dia_vencimento')
            ->where(function ($consulta) {
                $consulta->where('categoria', 'academia')
                    ->orWhereNull('categoria')
                    ->orWhere('categoria', '');
            })
            ->get(['id', 'name', 'tipo_usuario', 'ativo', 'categoria', 'dia_vencimento', 'mensalidade_paga_ate']);

        return $alunos
            ->filter(fn (User $aluno) => $this->atrasada($aluno))
            ->sort(function (User $a, User $b) {
                $cmp = $this->vencimentoDoMes($a) <=> $this->vencimentoDoMes($b);

                return $cmp !== 0 ? $cmp : strcasecmp($a->name, $b->name);
            })
            ->values()
            ->map(fn (User $aluno) => [
                'id' => $aluno->id,
                'nome' => $aluno->name,
                'vencimento' => $this->vencimentoDoMes($aluno)->format('d/m/Y'),
            ])
            ->all();
    }

    private function competenciaGravada(User $aluno): ?string
    {
        $valor = trim((string) $aluno->mensalidade_paga_ate);

        return preg_match('/^\d{4}-\d{2}$/', $valor) === 1 ? $valor : null;
    }
}
