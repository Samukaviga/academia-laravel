<?php

namespace App\Support;

use App\Models\Agrupamento;
use App\Models\AvaliacaoFisicaAgendamento;
use App\Models\Exercicio;
use App\Models\User;
use Carbon\Carbon;

class DashboardProfessor
{
    public const LIMITE_LISTA = 5;

    public function __construct(
        private Mensalidade $mensalidade,
        private AlertasTroca $alertasTroca,
        private AvaliacaoFisicaAgenda $agenda,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function dados(): array
    {
        $avaliacoes = $this->avaliacoes();

        return [
            'modulos' => $this->modulos($avaliacoes['futuras']),
            'financeiro' => $this->financeiro(),
            'trocas' => $this->trocas(),
            'avaliacoes' => $avaliacoes,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function modulos(int $avaliacoesFuturas): array
    {
        $alunos = User::query()->where('tipo_usuario', 0);
        $totalAlunos = (clone $alunos)->count();
        $ativosAlunos = (clone $alunos)->where('ativo', true)->count();

        $totalExercicios = Exercicio::query()->count();
        $ativosExercicios = Exercicio::query()->where('ativo', true)->count();

        return [
            'alunos' => [
                'total' => $totalAlunos,
                'ativos' => $ativosAlunos,
                'inativos' => $totalAlunos - $ativosAlunos,
            ],
            'exercicios' => [
                'total' => $totalExercicios,
                'ativos' => $ativosExercicios,
                'inativos' => $totalExercicios - $ativosExercicios,
            ],
            'agrupamentos' => [
                'exercicios' => Agrupamento::query()->whereIn('tipo', ['A', 'B', 'C'])->count(),
            ],
            'avaliacoes' => [
                'futuras' => $avaliacoesFuturas,
            ],
            'mensalidade' => [
                'valor' => $this->mensalidade->valorExibicao(),
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function financeiro(): array
    {
        $alunos = $this->alunosAcademiaAtivos();
        $pagos = 0;
        $devendo = 0;
        $atrasados = [];

        foreach ($alunos as $aluno) {
            if ($this->mensalidade->pago($aluno)) {
                $pagos++;
            } else {
                $devendo++;
            }

            if ($this->mensalidade->atrasada($aluno)) {
                $atrasados[] = $aluno;
            }
        }

        usort($atrasados, function (User $a, User $b) {
            $cmp = $this->mensalidade->vencimentoDoMes($a) <=> $this->mensalidade->vencimentoDoMes($b);

            return $cmp !== 0 ? $cmp : strcasecmp($a->name, $b->name);
        });

        $quantidade = count($alunos);

        return [
            'valor' => $this->mensalidade->valorExibicao(),
            'pagos' => $pagos,
            'devendo' => $devendo,
            'atrasados' => count($atrasados),
            'previsto' => $this->totalEmReais($quantidade),
            'recebido' => $this->totalEmReais($pagos),
            'em_aberto' => $this->totalEmReais($devendo),
            'lista' => collect($atrasados)
                ->take(self::LIMITE_LISTA)
                ->map(fn (User $aluno) => [
                    'id' => $aluno->id,
                    'nome' => $aluno->name,
                    'vencimento' => $this->mensalidade->vencimentoDoMes($aluno)->format('d/m/Y'),
                ])
                ->values()
                ->all(),
            'lista_total' => count($atrasados),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function trocas(): array
    {
        $hoje = Carbon::today()->toDateString();
        $ativos = User::query()->where('tipo_usuario', 0)->where('ativo', true);

        $precisa = (clone $ativos)
            ->where(function ($consulta) use ($hoje) {
                $consulta->whereNull('data_troca')->orWhereDate('data_troca', '<=', $hoje);
            })
            ->count();

        $emDia = (clone $ativos)->whereDate('data_troca', '>', $hoje)->count();
        $lista = $this->alertasTroca->lista();

        return [
            'precisa' => $precisa,
            'em_dia' => $emDia,
            'lista' => array_slice($lista, 0, self::LIMITE_LISTA),
            'lista_total' => count($lista),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function avaliacoes(): array
    {
        $hoje = $this->agenda->hoje()->toDateString();
        $futuras = $this->agenda->avisosProfessor($this->professorAtual());

        $hojeQuantidade = AvaliacaoFisicaAgendamento::query()
            ->where('status', AvaliacaoFisicaAgenda::STATUS_AGENDADO)
            ->whereDate('data', $hoje)
            ->count();

        return [
            'hoje' => $hojeQuantidade,
            'futuras' => count($futuras),
            'lista' => array_slice($futuras, 0, self::LIMITE_LISTA),
            'lista_total' => count($futuras),
        ];
    }

    /**
     * @return list<User>
     */
    private function alunosAcademiaAtivos(): array
    {
        return User::query()
            ->where('tipo_usuario', 0)
            ->where('ativo', true)
            ->where(function ($consulta) {
                $consulta->where('categoria', 'academia')
                    ->orWhereNull('categoria')
                    ->orWhere('categoria', '');
            })
            ->get(['id', 'name', 'tipo_usuario', 'ativo', 'categoria', 'dia_vencimento', 'mensalidade_paga_ate'])
            ->all();
    }

    private function totalEmReais(int $quantidade): string
    {
        $valor = $this->mensalidade->valor();

        if ($valor === null) {
            return '—';
        }

        return 'R$ '.number_format($quantidade * (float) $valor, 2, ',', '.');
    }

    private function professorAtual(): ?User
    {
        $usuario = auth()->user();

        return $usuario instanceof User ? $usuario : null;
    }
}
