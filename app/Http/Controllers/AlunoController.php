<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Treino;
use App\Models\TreinoConcluido;
use App\Support\AvaliacaoFisicaAgenda;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class AlunoController extends Controller
{


    public function index(AvaliacaoFisicaAgenda $agenda)
    {
        Carbon::setLocale('pt_BR');

        $user = Auth::user();
        $user->load(['plano', 'assinatura']);

        $treinosConcluidos = TreinoConcluido::where('user_id', $user->id)->get()->map(fn (TreinoConcluido $item) => [
            'id' => $item->id,
            'tipo' => $item->tipo,
            'data' => Carbon::parse($item->data)->translatedFormat('d \d\e F, Y'),
            'hora' => Carbon::parse($item->data)->format('H:i'),
        ]);

        return Inertia::render('Aluno/Index', [
            'aluno' => [
                'id' => $user->id,
                'name' => $user->name,
                'data_nascimento' => $this->dataExibicao($user->data_nascimento),
                'data_nascimento_input' => $this->dataInput($user->data_nascimento),
                'data_inicio' => $this->dataExibicao($user->data_inicio),
                'data_troca' => $this->dataExibicao($user->data_troca),
                'saude_medicamento' => $user->saude_medicamento,
                'objetivo' => $user->objetivo,
                'treino_adicional' => (bool) $user->treino_adicional,
                'plano' => $user->plano?->nome ?? '—',
                'categoria' => $user->rotuloCategoria(),
            ],
            'treinosConcluidos' => $treinosConcluidos,
            'agendamentoAvaliacao' => $agenda->avisoAluno($user),
        ]);
    }

    public function treino(Request $request)
    {
        $treinos = Treino::with('exercicio')
            ->where('id_user', $request->id)
            ->where('tipo', $request->tipo)
            ->emOrdem()
            ->get()
            ->values()
            ->map(fn (Treino $treino, int $index) => [
                'id' => $treino->id,
                'rotulo' => $treino->tipo.($index + 1),
                'nome' => $treino->exercicio?->nome,
                'serie' => $treino->serie,
                'repeticao' => $treino->repeticao,
                'concluido' => (bool) $treino->concluido,
            ]);

        return Inertia::render('Aluno/Treino', [
            'tipo' => $request->tipo,
            'treinos' => $treinos,
        ]);
    }

    public function alternarConcluido(Request $request, Treino $treino)
    {
        abort_unless((int) $treino->id_user === (int) Auth::id(), 403);

        $treino->concluido = $treino->concluido ? 0 : 1;
        $treino->save();

        if ($request->expectsJson()) {
            return response()->noContent();
        }

        return back();
    }

    public function concluirTreino(Request $request)
    {

        //$request->tipo
        //$request->id

        $dataHoraAtual = Carbon::now();

        $dataHoraFormatada = $dataHoraAtual->format('Y-m-d H:i:s');

        $dataAtual = $dataHoraAtual->format('Y-m-d');

        //dd($dataHoraFormatada);

        $treinoExistente = TreinoConcluido::where('data', 'like', "%$dataAtual%")->where('tipo', $request->tipo)->where('user_id', Auth::user()->id)->first();
        
        if(!$treinoExistente) {
            
            TreinoConcluido::create([
                'tipo' => $request->tipo,
                'data' => $dataHoraFormatada,
                'user_id' => $request->id,
            ]);
        
        }

        $treinos = Treino::where('id_user', $request->id)->where('tipo', $request->tipo)->update(['concluido' => 0]);

        return to_route('aluno')->with('mensagemSucesso', "Treino $request->tipo concluido com sucesso!");
    }

    public function gif(Request $request)
    {
        $treino = Treino::with('exercicio')->findOrFail($request->id_treino);
        $imagem = $treino->exercicio?->imagem;

        return Inertia::render('Aluno/Gif', [
            'treino' => [
                'id' => $treino->id,
                'nome' => $treino->exercicio?->nome ?? 'Exercício',
                'serie' => $treino->serie,
                'repeticao' => $treino->repeticao,
                'obs' => $treino->obs,
                'imagem' => $imagem ? asset('storage/'.$imagem) : null,
                'concluido' => (bool) $treino->concluido,
            ],
            'voltarHref' => '/aluno/'.$treino->id_user.'/treino/'.$treino->tipo,
            'voltarLabel' => 'Treino '.$treino->tipo,
        ]);
    }

    public function edit(Request $request)
    {
        $aluno = User::findOrFail($request->id);

        return Inertia::render('Aluno/Edit', [
            'aluno' => [
                'id' => $aluno->id,
                'name' => $aluno->name,
                'saude_medicamento' => $aluno->saude_medicamento ?? '',
                'objetivo' => $aluno->objetivo ?? '',
                'data_nascimento' => $this->dataInput($aluno->data_nascimento),
            ],
        ]);
    }

    public function atualizandoDadosAluno(Request $request)
    {


        $user = User::findOrFail($request->id);

        if ($request->input('data_nascimento') === '') {
            $request->merge(['data_nascimento' => null]);
        }

        $user->fill($request->only(['name', 'saude_medicamento', 'objetivo', 'data_nascimento']));
        $user->save();

        return back()->with('mensagem.sucesso', 'Seus dados foram atualizados com sucesso!');
    }

    public function alterarSenha()
    {
        return Inertia::render('Auth/AlterarSenha');
    }

    public function alterarSenhaPost(Request $request) 
    {


            // Validação dos campos
        $request->validate([
            'old_password' => 'required',
            'new_password' => 'required|min:4',
            'confirm_new_password' => 'required|min:4',
        ]);


        $user = Auth::user();

        if($request->new_password != $request->confirm_new_password){
            return back()->withErrors(['senha_atual' => 'Senha nova diferente da confirmação']);
        }

        // Verifica se a senha atual está correta
        if (!Hash::check($request->old_password, $user->password)) {

            return back()->withErrors(['senha_atual' => 'A senha atual está incorreta.']);
        }

        // Atualiza a senha do usuário
        $user->password = Hash::make($request->input('new_password'));
        $user->save();

        return back()->with('mensagem.sucesso', 'Senha alterada com sucesso!');
    }

    private function dataExibicao(mixed $valor): string
    {
        if (! $valor) {
            return '—';
        }

        return Carbon::parse($valor)->format('d/m/Y');
    }

    private function dataInput(mixed $valor): string
    {
        if (! $valor) {
            return '';
        }

        return Carbon::parse($valor)->format('Y-m-d');
    }
}
