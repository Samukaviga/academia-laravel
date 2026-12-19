<?php

namespace App\Support;

use App\Models\Configuracao;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class AlertasTroca
{
    public const CHAVE = 'alertas.troca.antecedencia_dias';

    public const SESSAO_OCULTOS = 'alertas.troca.ocultos';

    public const PADRAO = 7;

    public const MINIMO = 0;

    public const MAXIMO = 90;

    public function antecedencia(): int
    {
        $valor = Configuracao::query()->where('chave', self::CHAVE)->value('valor');
        $texto = trim((string) $valor);

        if ($valor === null || ! preg_match('/^\d+$/', $texto)) {
            return self::PADRAO;
        }

        $dias = (int) $texto;

        if ($dias > self::MAXIMO) {
            return self::PADRAO;
        }

        return $dias;
    }

    public function definirAntecedencia(int $dias): void
    {
        Configuracao::query()->updateOrCreate(
            ['chave' => self::CHAVE],
            ['valor' => (string) $dias],
        );
    }

    public function alunoNaJanela(User $aluno): bool
    {
        if ((int) $aluno->tipo_usuario !== 0 || ! $aluno->ativo || $aluno->data_troca === null) {
            return false;
        }

        $limite = Carbon::today()->addDays($this->antecedencia())->toDateString();

        return Carbon::parse($aluno->data_troca)->toDateString() <= $limite;
    }

    public function lista(): array
    {
        $limite = Carbon::today()->addDays($this->antecedencia())->toDateString();

        $alunos = User::query()
            ->where('tipo_usuario', 0)
            ->where('ativo', true)
            ->whereNotNull('data_troca')
            ->whereDate('data_troca', '<=', $limite)
            ->orderBy('data_troca')
            ->orderBy('name')
            ->get(['id', 'name', 'data_troca']);

        return $this->itens($alunos);
    }

    /**
     * @param  array<int, mixed>  $ocultos
     * @return array<int, array{id: int, nome: string, data_troca: string, situacao: string, rotulo: string}>
     */
    public function listaVisivel(array $ocultos): array
    {
        $ids = array_map(intval(...), $ocultos);

        return array_values(array_filter(
            $this->lista(),
            fn (array $item) => ! in_array($item['id'], $ids, true),
        ));
    }

    private function itens(Collection $alunos): array
    {
        $hoje = Carbon::today();

        return $alunos->map(function (User $aluno) use ($hoje) {
            $data = Carbon::parse($aluno->data_troca)->startOfDay();
            $situacao = $this->situacao($hoje, $data);

            return [
                'id' => $aluno->id,
                'nome' => $aluno->name,
                'data_troca' => $data->format('d/m/Y'),
                'situacao' => $situacao['situacao'],
                'rotulo' => $situacao['rotulo'],
            ];
        })->values()->all();
    }

    private function situacao(Carbon $hoje, Carbon $data): array
    {
        if ($data->lt($hoje)) {
            return ['situacao' => 'atrasado', 'rotulo' => 'Atrasado'];
        }

        if ($data->equalTo($hoje)) {
            return ['situacao' => 'hoje', 'rotulo' => 'Troca hoje'];
        }

        $dias = (int) round($hoje->diffInDays($data));
        $rotulo = $dias === 1 ? 'Em 1 dia' : 'Em '.$dias.' dias';

        return ['situacao' => 'em_breve', 'rotulo' => $rotulo];
    }
}
