<?php

namespace App\Http\Controllers;

use App\Models\Agrupamento;
use App\Models\Assinatura;
use App\Models\Exercicio;
use App\Models\Plano;
use App\Models\Treino;
use App\Models\TreinoAlteracao;
use App\Models\TreinoConcluido;
use App\Models\User;
use App\Support\AlertasTroca;
use App\Support\Mensalidade;
use App\Support\PushAvisos;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProfessorController extends Controller
{
    public function index(Request $request, Mensalidade $mensalidade)
    {
        $nome = trim((string) $request->input('nome', ''));
        $situacao = $this->situacaoFiltro($request);
        $troca = $this->trocaFiltro($request);
        $plano = $this->planoFiltro($request);
        $categoria = $this->categoriaFiltro($request);
        $pagamento = $this->pagamentoFiltro($request);

        $alunos = $this->consultaAlunos($nome, $situacao, $troca, $plano, $categoria, $pagamento, $mensalidade)->paginate(10)->withQueryString();

        return Inertia::render('Professor/Index', [
            'alunos' => $this->paginaAlunos($alunos, $mensalidade),
            'filtro' => $nome,
            'situacao' => $situacao,
            'troca' => $troca,
            'plano' => $plano,
            'planos' => Plano::opcoes(),
            'categoria' => $categoria,
            'assinaturas' => Assinatura::opcoes(),
            'pagamento' => $pagamento,
            'contadores' => $this->contadoresAlunos(),
        ]);
    }

    public function dadosAluno(int $id, Mensalidade $mensalidade)
    {
        $aluno = User::query()->with('assinatura')->findOrFail($id);

        Carbon::setLocale('pt_BR');

        $treinosConcluidos = TreinoConcluido::where('user_id', $id)->get()->map(fn (TreinoConcluido $item) => [
            'id' => $item->id,
            'tipo' => $item->tipo,
            'data' => Carbon::parse($item->data)->translatedFormat('d \d\e F, Y'),
            'hora' => Carbon::parse($item->data)->format('H:i'),
        ]);

        return Inertia::render('Professor/DadosAluno', [
            'aluno' => [
                'id' => $aluno->id,
                'name' => $aluno->name,
                'data_nascimento' => $this->dataExibicao($aluno->data_nascimento),
                'data_inicio' => $this->dataExibicao($aluno->data_inicio),
                'data_troca' => $this->dataExibicao($aluno->data_troca),
                'data_nascimento_input' => $this->dataInput($aluno->data_nascimento),
                'data_inicio_input' => $this->dataInput($aluno->data_inicio),
                'data_troca_input' => $this->dataInput($aluno->data_troca),
                'saude_medicamento' => $aluno->saude_medicamento,
                'objetivo' => $aluno->objetivo,
                'treino_adicional' => (bool) $aluno->treino_adicional,
                'plano' => $aluno->plano?->nome ?? '—',
                'plano_id' => $aluno->plano_id,
                'categoria' => $aluno->rotuloCategoria(),
                'categoria_valor' => $aluno->categoria ?: 'academia',
                'assinatura_id' => $aluno->assinatura_id,
                'dia_vencimento' => $aluno->dia_vencimento,
            ],
            'planos' => Plano::opcoes(),
            'assinaturas' => Assinatura::opcoes(),
            'mensalidade' => $mensalidade->ehAlunoAcademia($aluno) ? [
                'dia' => $mensalidade->diaExibicao($aluno),
                'valor' => $mensalidade->valorExibicao(),
                'status' => $mensalidade->status($aluno),
                'pago_ate' => $mensalidade->pagoAteExibicao($aluno),
                'pago' => $mensalidade->pago($aluno),
            ] : null,
            'treinosConcluidos' => $treinosConcluidos,
            'alteracoes' => $this->alteracoesDoAluno($id),
        ]);
    }

    public function treinoAluno(Request $request, int $id, string $tipo)
    {
        $treinos = Treino::with('exercicio')
            ->where('id_user', $id)
            ->where('tipo', $tipo)
            ->emOrdem()
            ->get()
            ->values()
            ->map(fn (Treino $treino, int $index) => [
                'id' => $treino->id,
                'rotulo' => $treino->tipo.($index + 1),
                'nome' => $treino->exercicio?->nome,
                'serie' => $treino->serie,
                'repeticao' => $treino->repeticao,
                'obs' => $treino->obs,
            ]);

        return Inertia::render('Professor/TreinoAluno', [
            'tipo' => $tipo,
            'alunoId' => $id,
            'treinos' => $treinos,
            'exercicios' => $this->exerciciosFiltrados($request),
        ]);
    }

    public function inserindoTreinoALuno(Request $request)
    {
        $request->validate([
            'agrupamento' => 'required',
            'exercicio' => 'required',
            'serie' => 'required',
            'repeticao' => ['nullable', 'string', 'max:50'],
        ]);

        $treino = Treino::create([
            'serie' => $request->serie,
            'repeticao' => $request->repeticao,
            'tipo' => $request->tipo,
            'id_exercicio' => $request->exercicio,
            'id_user' => $request->id,
            'obs' => $request->obs,
            'concluido' => false,
            'ordem' => $this->proximaOrdem((int) $request->id, (string) $request->tipo),
        ]);

        $nomeExercicio = $treino->exercicio->nome;

        $this->registrarAlteracaoTreino(
            (int) $request->id,
            'incluiu',
            (string) $request->tipo,
            $this->descreverExercicio($nomeExercicio, $request->serie, $request->obs, $request->repeticao),
        );

        return to_route('treinoAluno', ['id' => $request->id, 'tipo' => $request->tipo])
            ->with('mensagem.sucesso', "Treino de $nomeExercicio adicionado");
    }

    public function deletarTreino(int $id_treino, Request $request)
    {
        $treino = Treino::with('exercicio')->find($id_treino);

        if ($treino) {
            $this->registrarAlteracaoTreino(
                (int) $treino->id_user,
                'removeu',
                (string) $treino->tipo,
                $this->descreverExercicio($treino->exercicio?->nome, $treino->serie, $treino->obs, $treino->repeticao),
            );
            $treino->delete();
        }

        return to_route('treinoAluno', ['id' => $request->id, 'tipo' => $request->tipo])
            ->with('mensagemSucesso', 'Treino excluido com sucesso!');
    }

    public function ordenarTreinoAluno(Request $request, int $id, string $tipo)
    {
        $dados = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        $treinos = Treino::with('exercicio')
            ->where('id_user', $id)
            ->where('tipo', $tipo)
            ->emOrdem()
            ->get();

        $atuais = $treinos->pluck('id')->map(fn ($treinoId) => (int) $treinoId)->all();
        $recebidos = array_map('intval', $dados['ids']);

        if (count($atuais) !== count($recebidos) || array_diff($atuais, $recebidos) !== []) {
            return back()->withErrors([
                'mensagem.erro' => 'A ordem enviada não corresponde aos exercícios deste treino.',
            ]);
        }

        if ($atuais === $recebidos) {
            return back();
        }

        DB::transaction(function () use ($recebidos) {
            foreach ($recebidos as $indice => $treinoId) {
                Treino::query()->whereKey($treinoId)->update(['ordem' => $indice + 1]);
            }
        });

        $nomes = collect($recebidos)
            ->map(function (int $treinoId) use ($treinos) {
                $nome = $treinos->firstWhere('id', $treinoId)?->exercicio?->nome;

                return $nome !== null && $nome !== '' ? $nome : 'Exercício';
            })
            ->implode(', ');

        $this->registrarAlteracaoTreino((int) $id, 'ordenou', $tipo, $nomes);

        return back();
    }

    public function adicionarExercicio(Request $request)
    {
        $nome = trim((string) $request->input('nome', ''));
        $agrupamento = $this->agrupamentoFiltro($request);
        $situacao = $this->situacaoFiltro($request);

        $exercicios = $this->consultaExercicios($nome, $agrupamento, $situacao)
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Professor/Exercicio', [
            'exercicios' => $this->paginaExercicios($exercicios),
            'filtro' => $nome,
            'agrupamento' => $agrupamento,
            'situacao' => $situacao,
            'contadores' => $this->contadoresExercicios(),
        ]);
    }

    public function adicionarExercicioPost(Request $request)
    {
        $this->validarCatalogo($request, true);

        Exercicio::create([
            'agrupamento' => $request->agrupamento,
            'nome' => $request->nome,
            'imagem' => $request->file('imagem')->store('assets/gifs', 'public'),
            'ativo' => true,
        ]);

        return back()->with('mensagem.sucesso', "Exercicio $request->nome adicionado");
    }

    public function atualizarExercicio(Request $request, int $id)
    {
        $exercicio = Exercicio::findOrFail($id);
        $this->validarCatalogo($request, false);

        $exercicio->agrupamento = $request->agrupamento;
        $exercicio->nome = $request->nome;

        if ($request->hasFile('imagem')) {
            $exercicio->imagem = $request->file('imagem')->store('assets/gifs', 'public');
        }

        $exercicio->save();

        return back()->with('mensagem.sucesso', "Exercício $exercicio->nome atualizado");
    }

    public function desativarExercicio(int $id)
    {
        $exercicio = Exercicio::findOrFail($id);
        $exercicio->ativo = false;
        $exercicio->save();

        return back()->with('mensagem.sucesso', 'Exercício desativado com sucesso');
    }

    public function reativarExercicio(int $id)
    {
        $exercicio = Exercicio::findOrFail($id);
        $exercicio->ativo = true;
        $exercicio->save();

        return back()->with('mensagem.sucesso', 'Exercício reativado com sucesso');
    }

    public function agrupamentos()
    {
        $quantidades = Agrupamento::query()
            ->selectRaw('tipo, nivel, COUNT(*) as total')
            ->groupBy('tipo', 'nivel')
            ->get()
            ->map(fn (Agrupamento $item) => [
                'tipo' => (string) $item->tipo,
                'nivel' => (string) $item->nivel,
                'total' => (int) $item->total,
            ])
            ->values();

        return Inertia::render('Professor/Agrupamentos', [
            'quantidades' => $quantidades,
        ]);
    }

    public function agrupamentosLegado()
    {
        return redirect('/professor/agrupamentos');
    }

    public function editarAgrupamento(Request $request)
    {
        $agrupamentos = Agrupamento::with('exercicio')
            ->where('tipo', $request->tipo)
            ->where('nivel', $request->nivel)
            ->emOrdem()
            ->get()
            ->values()
            ->map(fn (Agrupamento $item, int $index) => [
                'id' => $item->id,
                'rotulo' => $item->tipo.($index + 1),
                'nome' => $item->exercicio?->nome,
                'serie' => $item->serie,
                'repeticao' => $item->repeticao,
                'obs' => $item->obs,
            ]);

        return Inertia::render('Professor/EditarAgrupamento', [
            'tipo' => $request->tipo,
            'nivel' => (string) $request->nivel,
            'agrupamentos' => $agrupamentos,
            'exercicios' => $this->exerciciosFiltrados($request),
        ]);
    }

    public function adicionarAgrupamentoPost(Request $request)
    {
        $request->validate([
            'agrupamento' => 'required',
            'exercicio' => 'required',
            'serie' => 'required',
            'repeticao' => ['nullable', 'string', 'max:50'],
        ]);

        Agrupamento::create([
            'serie' => $request->serie,
            'repeticao' => $request->repeticao,
            'tipo' => $request->tipo,
            'nivel' => $request->nivel,
            'id_exercicio' => $request->exercicio,
            'obs' => $request->obs,
            'ordem' => $this->proximaOrdemAgrupamento((string) $request->tipo, (string) $request->nivel),
        ]);

        return redirect("/professor/agrupamento/$request->tipo/editar/$request->nivel")
            ->with('mensagem.sucesso', 'Treino adicionado');
    }

    public function atualizarAgrupamento(Request $request, Agrupamento $agrupamento)
    {
        $dados = $request->validate([
            'serie' => ['required', 'string', 'max:50'],
            'repeticao' => ['nullable', 'string', 'max:50'],
            'obs' => ['nullable', 'string', 'max:50'],
        ]);

        $agrupamento->serie = $dados['serie'];
        $agrupamento->repeticao = $dados['repeticao'] ?? null;
        $agrupamento->obs = $dados['obs'] ?? null;
        $agrupamento->save();

        return redirect("/professor/agrupamento/{$agrupamento->tipo}/editar/{$agrupamento->nivel}")
            ->with('mensagem.sucesso', 'Agrupamento atualizado com sucesso');
    }

    public function deletarAgrupamento(Request $request)
    {
        Agrupamento::destroy($request->id);

        return redirect("/professor/agrupamento/$request->agrupamento/editar/$request->nivel")
            ->with('mensagemSucesso', 'Agrupamento excluido com sucesso!');
    }

    public function ordenarAgrupamento(Request $request, string $tipo, string $nivel)
    {
        $dados = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        $agrupamentos = Agrupamento::query()
            ->where('tipo', $tipo)
            ->where('nivel', $nivel)
            ->emOrdem()
            ->get();

        $atuais = $agrupamentos->pluck('id')->map(fn ($id) => (int) $id)->all();
        $recebidos = array_map('intval', $dados['ids']);

        if (count($atuais) !== count($recebidos) || array_diff($atuais, $recebidos) !== []) {
            return back()->withErrors([
                'mensagem.erro' => 'A ordem enviada não corresponde aos exercícios deste agrupamento.',
            ]);
        }

        if ($atuais === $recebidos) {
            return back();
        }

        DB::transaction(function () use ($recebidos) {
            foreach ($recebidos as $indice => $id) {
                Agrupamento::query()->whereKey($id)->update(['ordem' => $indice + 1]);
            }
        });

        return back();
    }

    public function adicionarAgrupamentoAoTreinoAluno(Request $request)
    {
        $agrupamentos = Agrupamento::query()
            ->where('nivel', $request->nivel)
            ->where('tipo', $request->tipo)
            ->emOrdem()
            ->get();

        if ($agrupamentos->isEmpty()) {
            return back()->withErrors(['mensagem.erro' => 'Nenhum treino adicionado a esse agrupamento']);
        }

        Treino::query()
            ->where('id_user', $request->id_aluno)
            ->where('tipo', $request->tipo)
            ->delete();

        $agrupamentos->load('exercicio');

        foreach ($agrupamentos as $indice => $agrupamento) {
            Treino::create([
                'serie' => $agrupamento->serie,
                'repeticao' => $agrupamento->repeticao,
                'tipo' => $agrupamento->tipo,
                'id_exercicio' => $agrupamento->id_exercicio,
                'id_user' => $request->id_aluno,
                'obs' => $agrupamento->obs,
                'concluido' => false,
                'ordem' => $indice + 1,
            ]);
        }

        $nomes = $agrupamentos
            ->map(fn (Agrupamento $item) => $item->exercicio?->nome)
            ->filter()
            ->implode(', ');
        $quantidade = $agrupamentos->count();
        $exercicios = $quantidade === 1 ? '1 exercício' : $quantidade.' exercícios';

        $this->registrarAlteracaoTreino(
            (int) $request->id_aluno,
            'aplicou',
            (string) $request->tipo,
            $this->rotuloNivel($request->nivel).' · '.$exercicios.($nomes !== '' ? ' · '.$nomes : ''),
        );

        return to_route('treinoAluno', ['id' => $request->id_aluno, 'tipo' => $agrupamento->tipo])
            ->with('mensagem.sucesso', 'Agrupamento adicionado ao Treino com sucesso!');
    }

    public function gif(int $id_treino)
    {
        $treino = Treino::with('exercicio')->findOrFail($id_treino);
        $imagem = $treino->exercicio?->imagem;

        return Inertia::render('Aluno/Gif', [
            'treino' => [
                'nome' => $treino->exercicio?->nome ?? 'Exercício',
                'serie' => $treino->serie,
                'repeticao' => $treino->repeticao,
                'obs' => $treino->obs,
                'imagem' => $imagem ? asset('storage/'.$imagem) : null,
            ],
            'editarHref' => '/professor/aluno/editarDadosExercicio/'.$treino->id,
            'voltarHref' => '/professor/'.$treino->id_user.'/aluno/treino/'.$treino->tipo,
            'voltarLabel' => 'Treino '.$treino->tipo,
        ]);
    }

    public function editarDadosExercicio(int $id_treino)
    {
        $treino = Treino::with('exercicio')->findOrFail($id_treino);

        return Inertia::render('Professor/EditarExercicio', [
            'treino' => [
                'id' => $treino->id,
                'nome' => $treino->exercicio?->nome,
                'serie' => $treino->serie ?? '',
                'repeticao' => $treino->repeticao ?? '',
                'obs' => $treino->obs ?? '',
            ],
        ]);
    }

    public function editarDadosExercicioPost(Request $request, int $id_treino)
    {
        $dados = $request->validate([
            'serie' => ['required', 'string', 'max:50'],
            'repeticao' => ['nullable', 'string', 'max:50'],
            'obs' => ['nullable', 'string', 'max:50'],
            'voltar' => ['nullable', 'string', 'in:lista'],
        ]);

        $treino = Treino::with('exercicio')->findOrFail($id_treino);
        $descricao = $this->descreverMudanca($treino, $dados['serie'], $dados['obs'] ?? null, $dados['repeticao'] ?? null);
        $treino->serie = $dados['serie'];
        $treino->repeticao = $dados['repeticao'] ?? null;
        $treino->obs = $dados['obs'] ?? null;
        $treino->save();

        if ($descricao !== null) {
            $this->registrarAlteracaoTreino(
                (int) $treino->id_user,
                'alterou',
                (string) $treino->tipo,
                $descricao,
            );
        }

        $resposta = ($dados['voltar'] ?? null) === 'lista'
            ? to_route('treinoAluno', ['id' => $treino->id_user, 'tipo' => $treino->tipo])
            : to_route('gif', ['id_treino' => $treino->id]);

        return $resposta->with('mensagem.sucesso', 'Treino atualizado com sucesso');
    }

    public function editarAluno(int $id)
    {
        $aluno = User::query()->where('tipo_usuario', 0)->findOrFail($id);

        return Inertia::render('Professor/EditarAluno', [
            'aluno' => [
                'id' => $aluno->id,
                'name' => $aluno->name,
                'saude_medicamento' => $aluno->saude_medicamento ?? '',
                'objetivo' => $aluno->objetivo ?? '',
                'data_nascimento' => $this->dataInput($aluno->data_nascimento),
                'data_inicio' => $this->dataInput($aluno->data_inicio),
                'data_troca' => $this->dataInput($aluno->data_troca),
                'plano_id' => $aluno->plano_id,
                'categoria' => $aluno->categoria ?: 'academia',
                'assinatura_id' => $aluno->assinatura_id,
                'dia_vencimento' => $aluno->dia_vencimento,
            ],
            'planos' => Plano::opcoes(),
            'assinaturas' => Assinatura::opcoes(),
        ]);
    }

    public function editarAlunoPost(Request $request, int $id_aluno)
    {
        $user = User::query()->where('tipo_usuario', 0)->findOrFail($id_aluno);

        foreach (['saude_medicamento', 'objetivo', 'data_nascimento', 'data_inicio', 'data_troca', 'assinatura_id', 'dia_vencimento'] as $campo) {
            if ($request->input($campo) === '') {
                $request->merge([$campo => null]);
            }
        }

        $objetivos = ['Emagrecimento', 'Hipertrofia', 'Hipertrofia + Emagrecimento'];

        if (is_string($user->objetivo) && $user->objetivo !== '' && ! in_array($user->objetivo, $objetivos, true)) {
            $objetivos[] = $user->objetivo;
        }

        $dados = $request->validate([
            'name' => ['required', 'string', 'max:50'],
            'saude_medicamento' => ['nullable', 'string', 'max:50'],
            'objetivo' => ['nullable', 'string', Rule::in($objetivos)],
            'data_nascimento' => ['nullable', 'date'],
            'data_inicio' => ['nullable', 'date'],
            'data_troca' => ['nullable', 'date'],
            'plano_id' => ['required', 'integer', Rule::exists('planos', 'id')],
            'categoria' => ['required', 'string', Rule::in(['academia', 'assinante'])],
            'assinatura_id' => [
                Rule::requiredIf(fn () => $request->input('categoria') === 'assinante'),
                'nullable',
                'integer',
                Rule::exists('assinaturas', 'id'),
            ],
            'dia_vencimento' => [
                Rule::excludeIf(fn () => $request->input('categoria') !== 'academia'),
                'nullable',
                'integer',
                'min:1',
                'max:31',
            ],
        ], [
            'plano_id.required' => 'Escolha um plano.',
            'plano_id.exists' => 'Escolha um plano.',
            'categoria.required' => 'Escolha a categoria.',
            'categoria.in' => 'Escolha a categoria.',
            'assinatura_id.required' => 'Escolha uma assinatura.',
            'assinatura_id.exists' => 'Escolha uma assinatura.',
            'dia_vencimento.integer' => 'O dia de vencimento precisa ser um número de 1 a 31.',
            'dia_vencimento.min' => 'O dia de vencimento precisa ser um número de 1 a 31.',
            'dia_vencimento.max' => 'O dia de vencimento precisa ser um número de 1 a 31.',
        ]);

        $inicio = $dados['data_inicio'] ?? null;
        $troca = $dados['data_troca'] ?? null;
        $estavaNaJanela = app(AlertasTroca::class)->alunoNaJanela($user);
        $saude = trim((string) ($dados['saude_medicamento'] ?? ''));
        $objetivo = trim((string) ($dados['objetivo'] ?? ''));
        $descricao = $this->descreverDatas($user, $inicio, $troca);
        $user->name = $dados['name'];
        $user->data_nascimento = $dados['data_nascimento'] ?? null;
        $user->saude_medicamento = $saude !== '' ? $saude : null;
        $user->objetivo = $objetivo !== '' ? $objetivo : null;
        $user->data_inicio = $inicio;
        $user->data_troca = $troca;
        $user->plano_id = (int) $dados['plano_id'];
        $user->categoria = $dados['categoria'];
        $user->assinatura_id = $dados['categoria'] === 'assinante' ? (int) $dados['assinatura_id'] : null;
        if ($dados['categoria'] === 'academia' && $request->exists('dia_vencimento')) {
            $user->dia_vencimento = $dados['dia_vencimento'] ?? null;
        }
        $user->save();

        if ($descricao !== null) {
            $this->registrarAlteracaoTreino((int) $user->id, 'datas', null, $descricao);
        }

        app(PushAvisos::class)->trocaGravada($user, $estavaNaJanela);

        return redirect("/professor/{$user->id}/aluno")
            ->with('mensagem.sucesso', 'Dados do aluno atualizado com sucesso');
    }

    public function pagarMensalidade(int $id, Mensalidade $mensalidade)
    {
        $aluno = User::query()->where('tipo_usuario', 0)->findOrFail($id);
        abort_unless($mensalidade->ehAlunoAcademia($aluno), 404);

        $estavaAtrasada = $mensalidade->atrasada($aluno);

        if (! $mensalidade->pago($aluno)) {
            $mensalidade->marcarPago($aluno);
        }

        app(PushAvisos::class)->mensalidadeQuitada($aluno, $estavaAtrasada);

        return redirect("/professor/{$aluno->id}/aluno")
            ->with('mensagem.sucesso', 'Mensalidade marcada como paga.');
    }

    public function anteciparMensalidade(int $id, Mensalidade $mensalidade)
    {
        $aluno = User::query()->where('tipo_usuario', 0)->findOrFail($id);
        abort_unless($mensalidade->ehAlunoAcademia($aluno), 404);
        abort_unless($mensalidade->pago($aluno), 404);

        $estavaAtrasada = $mensalidade->atrasada($aluno);

        $mensalidade->antecipar($aluno);

        app(PushAvisos::class)->mensalidadeQuitada($aluno, $estavaAtrasada);

        return redirect("/professor/{$aluno->id}/aluno")
            ->with('mensagem.sucesso', 'Próximo mês marcado como pago.');
    }

    public function pesquisar(Request $request)
    {
        $nome = trim((string) $request->input('nome', ''));
        $situacao = $this->situacaoFiltro($request);
        $troca = $this->trocaFiltro($request);
        $plano = $this->planoFiltro($request);
        $categoria = $this->categoriaFiltro($request);
        $pagamento = $this->pagamentoFiltro($request);

        return to_route('professor.alunos', array_filter([
            'nome' => $nome,
            'situacao' => $situacao,
            'troca' => $troca,
            'plano' => $plano,
            'categoria' => $categoria,
            'pagamento' => $pagamento,
        ], fn (string $valor) => $valor !== ''));
    }

    public function excluirAluno(int $id)
    {
        $aluno = User::query()->where('tipo_usuario', 0)->findOrFail($id);
        $aluno->ativo = false;
        $aluno->save();

        return back()->with('mensagem.sucesso', 'Aluno inativado com sucesso');
    }

    public function reativarAluno(int $id)
    {
        $aluno = User::query()->where('tipo_usuario', 0)->findOrFail($id);
        $aluno->ativo = true;
        $aluno->save();

        return back()->with('mensagem.sucesso', 'Aluno reativado com sucesso');
    }

    public function liberarTreinoAdicional(int $id)
    {
        $aluno = User::query()->where('tipo_usuario', 0)->findOrFail($id);
        $aluno->treino_adicional = true;
        $aluno->save();

        return back();
    }

    public function bloquearTreinoAdicional(int $id)
    {
        $aluno = User::query()->where('tipo_usuario', 0)->findOrFail($id);
        $aluno->treino_adicional = false;
        $aluno->save();

        return back();
    }

    private function exerciciosFiltrados(Request $request): array
    {
        $agrupamento = (string) $request->query('agrupamento', '');

        if ($agrupamento === '') {
            return [];
        }

        return Exercicio::query()
            ->where('ativo', true)
            ->where('agrupamento', 'like', '%'.$agrupamento.'%')
            ->orderBy('nome')
            ->get(['id', 'nome'])
            ->map(fn (Exercicio $item) => [
                'id' => $item->id,
                'nome' => $item->nome,
            ])
            ->all();
    }

    private function gruposCadastro(): array
    {
        return [
            'Abdomen',
            'Antebraço',
            'Biceps',
            'Costas',
            'Triceps',
            'Panturrilha',
            'Peito',
            'Ombro',
            'Glúteo',
            'Posterior Coxa',
            'Quadriceps',
        ];
    }

    private function validarCatalogo(Request $request, bool $imagemObrigatoria): void
    {
        $request->validate([
            'agrupamento' => ['required', Rule::in($this->gruposCadastro())],
            'nome' => ['required', 'string', 'max:50'],
            'imagem' => $imagemObrigatoria
                ? ['required', 'file', 'mimes:gif']
                : ['nullable', 'file', 'mimes:gif'],
        ], [
            'imagem.required' => 'O arquivo precisa ser um GIF.',
            'imagem.mimes' => 'O arquivo precisa ser um GIF.',
        ]);
    }

    private function agrupamentoFiltro(Request $request): string
    {
        $agrupamento = (string) $request->input('agrupamento', '');

        return in_array($agrupamento, $this->gruposCadastro(), true) ? $agrupamento : '';
    }

    private function consultaExercicios(string $nome, string $agrupamento, string $situacao)
    {
        $consulta = Exercicio::query()->orderBy('nome')->orderBy('id');

        if ($nome !== '') {
            $termo = addcslashes($nome, '%_\\');
            $consulta->where('nome', 'like', '%'.$termo.'%');
        }

        if ($agrupamento !== '') {
            $consulta->where('agrupamento', $agrupamento);
        }

        if ($situacao === 'ativos') {
            $consulta->where('ativo', true);
        } elseif ($situacao === 'inativos') {
            $consulta->where('ativo', false);
        }

        return $consulta;
    }

    private function contadoresExercicios(): array
    {
        $total = Exercicio::query()->count();
        $ativos = Exercicio::query()->where('ativo', true)->count();

        return [
            'total' => $total,
            'ativos' => $ativos,
            'inativos' => $total - $ativos,
        ];
    }

    private function paginaExercicios($exercicios): array
    {
        $map = fn (Exercicio $item) => [
            'id' => $item->id,
            'nome' => $item->nome ?? '',
            'agrupamento' => $item->agrupamento ?? '',
            'ativo' => (bool) $item->ativo,
            'imagem' => $item->imagem ? asset('storage/'.$item->imagem) : null,
        ];

        return [
            'data' => collect($exercicios->items())->map($map)->values(),
            'links' => $exercicios->linkCollection()->map(fn ($link) => [
                'url' => $link['url'],
                'label' => trim(html_entity_decode(strip_tags((string) $link['label']))),
                'active' => (bool) $link['active'],
            ])->values(),
        ];
    }

    private function situacaoFiltro(Request $request): string
    {
        $situacao = (string) $request->input('situacao', '');

        return in_array($situacao, ['ativos', 'inativos'], true) ? $situacao : '';
    }

    private function trocaFiltro(Request $request): string
    {
        $troca = (string) $request->input('troca', '');

        return in_array($troca, ['precisa', 'em_dia'], true) ? $troca : '';
    }

    private function planoFiltro(Request $request): string
    {
        $plano = (string) $request->input('plano', '');

        if ($plano === 'sem') {
            return 'sem';
        }

        if ($plano !== '' && ctype_digit($plano) && Plano::query()->whereKey((int) $plano)->exists()) {
            return $plano;
        }

        return '';
    }

    private function categoriaFiltro(Request $request): string
    {
        $categoria = (string) $request->input('categoria', '');

        if (in_array($categoria, ['academia', 'assinantes'], true)) {
            return $categoria;
        }

        if ($categoria !== '' && ctype_digit($categoria) && Assinatura::query()->whereKey((int) $categoria)->exists()) {
            return $categoria;
        }

        return '';
    }

    private function pagamentoFiltro(Request $request): string
    {
        $pagamento = (string) $request->input('pagamento', '');

        return in_array($pagamento, ['pago', 'devendo'], true) ? $pagamento : '';
    }

    private function consultaAlunos(string $nome, string $situacao, string $troca = '', string $plano = '', string $categoria = '', string $pagamento = '', ?Mensalidade $mensalidade = null)
    {
        $consulta = User::query()->with(['plano', 'assinatura'])->where('tipo_usuario', 0)->orderByDesc('id');

        if ($nome !== '') {
            $termo = addcslashes($nome, '%_\\');
            $consulta->where('name', 'like', '%'.$termo.'%');
        }

        if ($situacao === 'ativos') {
            $consulta->where('ativo', true);
        } elseif ($situacao === 'inativos') {
            $consulta->where('ativo', false);
        }

        $hoje = Carbon::today()->toDateString();

        if ($troca === 'precisa') {
            $consulta->where(function ($filtro) use ($hoje) {
                $filtro->whereNull('data_troca')->orWhereDate('data_troca', '<=', $hoje);
            });
        } elseif ($troca === 'em_dia') {
            $consulta->whereDate('data_troca', '>', $hoje);
        }

        if ($plano === 'sem') {
            $consulta->whereNull('plano_id');
        } elseif ($plano !== '') {
            $consulta->where('plano_id', (int) $plano);
        }

        if ($categoria === 'academia') {
            $consulta->where('categoria', 'academia');
        } elseif ($categoria === 'assinantes') {
            $consulta->where('categoria', 'assinante');
        } elseif ($categoria !== '') {
            $consulta->where('assinatura_id', (int) $categoria);
        }

        if ($pagamento !== '' && $mensalidade !== null) {
            $competencia = $mensalidade->competenciaAtual();
            $consulta->where('categoria', 'academia');

            if ($pagamento === 'pago') {
                $consulta->where('mensalidade_paga_ate', '>=', $competencia);
            } else {
                $consulta->where(function ($filtro) use ($competencia) {
                    $filtro->whereNull('mensalidade_paga_ate')
                        ->orWhere('mensalidade_paga_ate', '<', $competencia);
                });
            }
        }

        return $consulta;
    }

    private function contadoresAlunos(): array
    {
        $base = User::query()->where('tipo_usuario', 0);
        $total = (clone $base)->count();
        $ativos = (clone $base)->where('ativo', true)->count();

        return [
            'total' => $total,
            'ativos' => $ativos,
            'inativos' => $total - $ativos,
        ];
    }

    private function paginaAlunos($alunos, Mensalidade $mensalidade): array
    {
        $map = fn (User $aluno) => [
            'id' => $aluno->id,
            'name' => $aluno->name,
            'ativo' => (bool) $aluno->ativo,
            'data_troca' => $this->dataExibicao($aluno->data_troca),
            'precisa_trocar' => $this->precisaTrocar($aluno->data_troca),
            'plano' => $aluno->plano?->nome ?? '—',
            'categoria' => $aluno->rotuloCategoria(),
            'vencimento' => $mensalidade->diaExibicao($aluno),
            'pagamento' => $mensalidade->status($aluno),
        ];

        if ($alunos instanceof \Illuminate\Contracts\Pagination\Paginator) {
            return [
                'data' => collect($alunos->items())->map($map)->values(),
                'links' => $alunos->linkCollection()->map(fn ($link) => [
                    'url' => $link['url'],
                    'label' => trim(html_entity_decode(strip_tags((string) $link['label']))),
                    'active' => (bool) $link['active'],
                ])->values(),
            ];
        }

        return [
            'data' => collect($alunos)->map($map)->values(),
            'links' => [],
        ];
    }

    private function precisaTrocar(mixed $valor): bool
    {
        if ($valor === null || $valor === '') {
            return true;
        }

        return Carbon::parse($valor)->startOfDay()->lte(Carbon::today());
    }

    private function dataExibicao(mixed $valor): string
    {
        if ($valor === null || $valor === '') {
            return '—';
        }

        return Carbon::parse($valor)->format('d/m/Y');
    }

    private function alteracoesDoAluno(int $id)
    {
        return TreinoAlteracao::query()
            ->where('id_aluno', $id)
            ->orderByDesc('id')
            ->get()
            ->map(fn (TreinoAlteracao $item) => [
                'id' => $item->id,
                'acao' => $item->acao,
                'tipo' => $item->tipo,
                'descricao' => $item->descricao,
                'professor' => $item->professor,
                'data' => Carbon::parse($item->created_at)->translatedFormat('d \d\e F, Y'),
                'hora' => Carbon::parse($item->created_at)->format('H:i'),
            ])
            ->values();
    }

    private function proximaOrdemAgrupamento(string $tipo, string $nivel): int
    {
        $maximo = Agrupamento::query()
            ->where('tipo', $tipo)
            ->where('nivel', $nivel)
            ->max('ordem');

        return ((int) $maximo) + 1;
    }

    private function proximaOrdem(int $idAluno, string $tipo): int
    {
        $maximo = Treino::query()
            ->where('id_user', $idAluno)
            ->where('tipo', $tipo)
            ->max('ordem');

        return ((int) $maximo) + 1;
    }

    private function registrarAlteracaoTreino(int $idAluno, string $acao, ?string $tipo, string $descricao): void
    {
        $professor = auth()->user();

        TreinoAlteracao::query()->create([
            'id_aluno' => $idAluno,
            'id_professor' => $professor?->id,
            'professor' => $professor?->name,
            'acao' => $acao,
            'tipo' => $tipo,
            'descricao' => $descricao,
        ]);
    }

    private function descreverExercicio(?string $nome, mixed $serie, mixed $obs, mixed $repeticao = null): string
    {
        $texto = ($nome !== null && $nome !== '' ? $nome : 'Exercício').' · '.$this->textoOuTraco($serie);
        $repeticoes = trim((string) ($repeticao ?? ''));
        $observacao = trim((string) ($obs ?? ''));

        if ($repeticoes !== '') {
            $texto .= ' · '.$repeticoes;
        }

        if ($observacao !== '') {
            $texto .= ' · '.$observacao;
        }

        return $texto;
    }

    private function descreverMudanca(Treino $treino, mixed $serie, mixed $obs, mixed $repeticao = null): ?string
    {
        $serieAntes = trim((string) ($treino->serie ?? ''));
        $repeticaoAntes = trim((string) ($treino->repeticao ?? ''));
        $obsAntes = trim((string) ($treino->obs ?? ''));
        $serieNova = trim((string) ($serie ?? ''));
        $repeticaoNova = trim((string) ($repeticao ?? ''));
        $obsNova = trim((string) ($obs ?? ''));
        $partes = [];

        if ($serieAntes !== $serieNova) {
            $partes[] = 'série de '.$this->textoOuTraco($serieAntes).' para '.$this->textoOuTraco($serieNova);
        }

        if ($repeticaoAntes !== $repeticaoNova) {
            $partes[] = 'repetição de '.$this->textoOuTraco($repeticaoAntes).' para '.$this->textoOuTraco($repeticaoNova);
        }

        if ($obsAntes !== $obsNova) {
            $partes[] = 'observação de '.$this->textoOuTraco($obsAntes).' para '.$this->textoOuTraco($obsNova);
        }

        if ($partes === []) {
            return null;
        }

        $nome = $treino->exercicio?->nome ?: 'Exercício';

        return $nome.': '.implode('; ', $partes);
    }

    private function descreverDatas(User $user, mixed $inicio, mixed $troca): ?string
    {
        $partes = [];
        $inicioAntes = $this->dataInput($user->data_inicio);
        $trocaAntes = $this->dataInput($user->data_troca);
        $inicioNova = $this->dataInput($inicio);
        $trocaNova = $this->dataInput($troca);

        if ($inicioAntes !== $inicioNova) {
            $partes[] = 'data de início de '.$this->dataExibicao($inicioAntes).' para '.$this->dataExibicao($inicioNova);
        }

        if ($trocaAntes !== $trocaNova) {
            $partes[] = 'data de troca de '.$this->dataExibicao($trocaAntes).' para '.$this->dataExibicao($trocaNova);
        }

        if ($partes === []) {
            return null;
        }

        $texto = implode('; ', $partes);

        return ucfirst($texto);
    }

    private function textoOuTraco(mixed $valor): string
    {
        $texto = trim((string) ($valor ?? ''));

        return $texto === '' ? '—' : $texto;
    }

    private function rotuloNivel(mixed $nivel): string
    {
        return match ((string) $nivel) {
            '1' => 'Iniciante',
            '2' => 'Intermediario',
            '3' => 'Avançado',
            default => (string) $nivel,
        };
    }

    private function dataInput(mixed $valor): string
    {
        if ($valor === null || $valor === '') {
            return '';
        }

        return Carbon::parse($valor)->format('Y-m-d');
    }
}
