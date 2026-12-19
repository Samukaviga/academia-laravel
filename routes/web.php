<?php

use App\Http\Controllers\AlunoController;
use App\Http\Controllers\AvaliacaoFisicaController;
use App\Http\Controllers\CanaisController;
use App\Http\Controllers\ConfiguracaoController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfessorController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PushInscricaoController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/manifest.webmanifest', function () {
    return response()->file(public_path('manifest.webmanifest'), [
        'Content-Type' => 'application/manifest+json',
        'Cache-Control' => 'no-cache',
    ]);
});

Route::get('/sw.js', function () {
    return response()->file(public_path('sw.js'), [
        'Content-Type' => 'application/javascript; charset=utf-8',
        'Cache-Control' => 'no-cache',
        'Service-Worker-Allowed' => '/',
    ]);
});

Route::get('/offline.html', function () {
    return response()->file(public_path('offline.html'), [
        'Content-Type' => 'text/html; charset=utf-8',
        'Cache-Control' => 'no-cache',
    ]);
});

Route::get('/', function () {
    if (! Auth::check()) {
        return redirect()->route('login');
    }

    if ((int) Auth::user()->tipo_usuario === 1) {
        return redirect('/professor');
    }

    return redirect('/alunos');
});
/*
Route::get('/dashboard', function () {
    return view('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');
*/

Route::middleware('auth')->group(function () {
    Route::get('/app', fn () => Inertia::render('Painel'))->name('painel');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::post('/push/inscricao', [PushInscricaoController::class, 'gravar'])->name('push.inscricao.gravar');
    Route::delete('/push/inscricao', [PushInscricaoController::class, 'apagar'])->name('push.inscricao.apagar');
});

Route::middleware('auth')->group(function () {

    // Aluno

    Route::get('/alunos', [AlunoController::class, 'index'])->middleware(['auth', 'verified'])->name('aluno');

    Route::get('/alunos/avaliacao-fisica', [AvaliacaoFisicaController::class, 'aluno'])->name('aluno.avaliacao-fisica');

    Route::get('/alunos/canais', [CanaisController::class, 'aluno'])->name('aluno.canais');

    Route::post('/alunos/avaliacao-fisica/agendamentos', [AvaliacaoFisicaController::class, 'marcarAluno'])->name('aluno.avaliacao-fisica.marcar');

    Route::post('/alunos/avaliacao-fisica/agendamentos/{agendamento}/cancelar', [AvaliacaoFisicaController::class, 'cancelarAluno'])->whereNumber('agendamento')->name('aluno.avaliacao-fisica.cancelar');

    Route::get('/aluno/{id}/treino/{tipo}', [AlunoController::class, 'treino'])->name('aluno.treino');

    Route::get('/alunos/gif/{id_treino}', [AlunoController::class, 'gif'])->name('aluno.gif');

    Route::get('/alunos/{id}/editar', [AlunoController::class, 'edit'])->name('aluno.editar');

    Route::put('/alunos/{id}/atualizar', [AlunoController::class, 'atualizandoDadosAluno'])->name('aluno.atualizar');

    Route::get('/alterarSenha', [AlunoController::class, 'alterarSenha']);

    Route::post('/alterarSenha', [AlunoController::class, 'alterarSenhaPost']);

    Route::get('/alunos/{id}/concluir/{tipo}', [AlunoController::class, 'concluirTreino'])->name('aluno.concluir');

    Route::patch('/alunos/treino/{treino}/concluido', [AlunoController::class, 'alternarConcluido'])->name('aluno.treino.concluido');

});

Route::middleware(['teste'])->group(function () {

    // Professor

    Route::get('/professor', [DashboardController::class, 'index'])->middleware(['auth', 'verified'])->name('professor');

    Route::get('/professor/alunos', [ProfessorController::class, 'index'])->middleware(['auth', 'verified'])->name('professor.alunos');

    Route::get('/professor/{id}/aluno', [ProfessorController::class, 'dadosAluno']);

    Route::get('/professor/{id}/aluno/treino/{tipo}', [ProfessorController::class, 'treinoAluno'])->name('treinoAluno');

    Route::post('/professor/{id}/aluno/treino/{tipo}', [ProfessorController::class, 'inserindoTreinoAluno'])->name('inserindoTreinoAluno');

    Route::delete('/professor/{id_treino}/aluno/treino', [ProfessorController::class, 'deletarTreino'])->name('deletarTreino');

    Route::patch('/professor/{id}/aluno/treino/{tipo}/ordem', [ProfessorController::class, 'ordenarTreinoAluno'])->name('ordenarTreinoAluno');

    Route::get('/professor/aluno/gif/{id_treino}', [ProfessorController::class, 'gif'])->name('gif');

    Route::get('/professor/{id}/aluno/editar', [ProfessorController::class, 'editarAluno']);

    Route::put('/professor/{id_aluno}/aluno/editar', [ProfessorController::class, 'editarAlunoPost'])->name('editarAluno');

    Route::post('/professor/{id}/aluno/mensalidade/pagar', [ProfessorController::class, 'pagarMensalidade'])->whereNumber('id')->name('professor.aluno.mensalidade.pagar');

    Route::post('/professor/{id}/aluno/mensalidade/antecipar', [ProfessorController::class, 'anteciparMensalidade'])->whereNumber('id')->name('professor.aluno.mensalidade.antecipar');

    Route::get('/professor/aluno/editarDadosExercicio/{id_treino}', [ProfessorController::class, 'editarDadosExercicio'])->name('editarDadosExercicio');

    Route::post('/professor/aluno/editarDadosExercicio/{id_treino}', [ProfessorController::class, 'editarDadosExercicioPost'])->name('editarDadosExercicioPost');

    Route::delete('/professor/aluno/excluir/{id}', [ProfessorController::class, 'excluirAluno']);

    Route::post('/professor/aluno/reativar/{id}', [ProfessorController::class, 'reativarAluno']);

    Route::get('/professor/avaliacao-fisica', [AvaliacaoFisicaController::class, 'professor'])->name('professor.avaliacao-fisica');

    Route::put('/professor/avaliacao-fisica/config', [AvaliacaoFisicaController::class, 'atualizarConfig'])->name('professor.avaliacao-fisica.config');

    Route::post('/professor/avaliacao-fisica/faixas', [AvaliacaoFisicaController::class, 'incluirFaixa'])->name('professor.avaliacao-fisica.faixas.store');

    Route::put('/professor/avaliacao-fisica/faixas/{faixa}', [AvaliacaoFisicaController::class, 'atualizarFaixa'])->whereNumber('faixa')->name('professor.avaliacao-fisica.faixas.update');

    Route::delete('/professor/avaliacao-fisica/faixas/{faixa}', [AvaliacaoFisicaController::class, 'excluirFaixa'])->whereNumber('faixa')->name('professor.avaliacao-fisica.faixas.destroy');

    Route::post('/professor/avaliacao-fisica/bloqueios-semana', [AvaliacaoFisicaController::class, 'incluirBloqueioSemana'])->name('professor.avaliacao-fisica.bloqueios-semana.store');

    Route::delete('/professor/avaliacao-fisica/bloqueios-semana/{bloqueioSemana}', [AvaliacaoFisicaController::class, 'excluirBloqueioSemana'])->whereNumber('bloqueioSemana')->name('professor.avaliacao-fisica.bloqueios-semana.destroy');

    Route::post('/professor/avaliacao-fisica/bloqueios', [AvaliacaoFisicaController::class, 'incluirBloqueio'])->name('professor.avaliacao-fisica.bloqueios.store');

    Route::delete('/professor/avaliacao-fisica/bloqueios/{bloqueio}', [AvaliacaoFisicaController::class, 'excluirBloqueio'])->whereNumber('bloqueio')->name('professor.avaliacao-fisica.bloqueios.destroy');

    Route::post('/professor/avaliacao-fisica/agendamentos', [AvaliacaoFisicaController::class, 'marcarProfessor'])->name('professor.avaliacao-fisica.agendamentos.store');

    Route::post('/professor/avaliacao-fisica/agendamentos/{agendamento}/cancelar', [AvaliacaoFisicaController::class, 'cancelarProfessor'])->whereNumber('agendamento')->name('professor.avaliacao-fisica.agendamentos.cancelar');

    Route::put('/professor/avaliacao-fisica/agendamentos/{agendamento}/reagendar', [AvaliacaoFisicaController::class, 'reagendarProfessor'])->whereNumber('agendamento')->name('professor.avaliacao-fisica.agendamentos.reagendar');

    Route::get('/professor/canais', [CanaisController::class, 'professor'])->name('professor.canais');

    Route::put('/professor/canais', [CanaisController::class, 'atualizar'])->name('professor.canais.atualizar');

    Route::get('/professor/configuracoes', [ConfiguracaoController::class, 'index'])->name('professor.configuracoes');

    Route::put('/professor/configuracoes/alertas', [ConfiguracaoController::class, 'atualizarAlertas'])->name('professor.configuracoes.alertas');

    Route::put('/professor/configuracoes/mensalidade', [ConfiguracaoController::class, 'atualizarMensalidade'])->name('professor.configuracoes.mensalidade');

    Route::post('/professor/configuracoes/planos', [ConfiguracaoController::class, 'incluirPlano'])->name('professor.configuracoes.planos.store');

    Route::put('/professor/configuracoes/planos/{plano}/padrao', [ConfiguracaoController::class, 'definirPlanoPadrao'])->whereNumber('plano')->name('professor.configuracoes.planos.padrao');

    Route::put('/professor/configuracoes/planos/{plano}', [ConfiguracaoController::class, 'atualizarPlano'])->whereNumber('plano')->name('professor.configuracoes.planos.update');

    Route::delete('/professor/configuracoes/planos/{plano}', [ConfiguracaoController::class, 'excluirPlano'])->whereNumber('plano')->name('professor.configuracoes.planos.destroy');

    Route::post('/professor/configuracoes/assinaturas', [ConfiguracaoController::class, 'incluirAssinatura'])->name('professor.configuracoes.assinaturas.store');

    Route::put('/professor/configuracoes/assinaturas/{assinatura}', [ConfiguracaoController::class, 'atualizarAssinatura'])->whereNumber('assinatura')->name('professor.configuracoes.assinaturas.update');

    Route::delete('/professor/configuracoes/assinaturas/{assinatura}', [ConfiguracaoController::class, 'excluirAssinatura'])->whereNumber('assinatura')->name('professor.configuracoes.assinaturas.destroy');

    Route::post('/professor/notificacoes/limpar', [ConfiguracaoController::class, 'limparAlertas'])->name('professor.notificacoes.limpar');

    Route::post('/professor/notificacoes/{id}/limpar', [ConfiguracaoController::class, 'limparAlerta'])->whereNumber('id')->name('professor.notificacoes.limpar-um');

    Route::get('/professor/exercicio', [ProfessorController::class, 'adicionarExercicio']);

    Route::post('/professor/exercicio/adicionar', [ProfessorController::class, 'adicionarExercicioPost']);

    Route::post('/professor/exercicio/{id}', [ProfessorController::class, 'atualizarExercicio']);

    Route::delete('/professor/exercicio/{id}', [ProfessorController::class, 'desativarExercicio']);

    Route::post('/professor/exercicio/{id}/reativar', [ProfessorController::class, 'reativarExercicio']);

    Route::get('/professor/agrupamentos', [ProfessorController::class, 'agrupamentos']);

    Route::get('/professor/agrupamentos/{tipo}', [ProfessorController::class, 'agrupamentosLegado']);

    Route::get('/professor/agrupamento/{tipo}/editar/{nivel}', [ProfessorController::class, 'editarAgrupamento']);

    Route::patch('/professor/agrupamento/{tipo}/editar/{nivel}/ordem', [ProfessorController::class, 'ordenarAgrupamento']);

    Route::post('/professor/agrupamento/adicionar', [ProfessorController::class, 'adicionarAgrupamentoPost']);

    Route::put('/professor/agrupamento/{agrupamento}', [ProfessorController::class, 'atualizarAgrupamento'])->whereNumber('agrupamento');

    Route::delete('/professor/agrupamento/deletar', [ProfessorController::class, 'deletarAgrupamento']);

    Route::post('/professor/agrupamento/treino', [ProfessorController::class, 'adicionarAgrupamentoAoTreinoAluno']);

    Route::post('/professor/pesquisar', [ProfessorController::class, 'pesquisar'])->name('pesquisar');

    Route::post('/professor/{id}/aluno/treinoAdicional', [ProfessorController::class, 'liberarTreinoAdicional'])->name('professor.aluno.treino-adicional.liberar');

    Route::delete('/professor/{id}/aluno/treinoAdicional', [ProfessorController::class, 'bloquearTreinoAdicional'])->name('professor.aluno.treino-adicional.bloquear');

});

require __DIR__.'/auth.php';
