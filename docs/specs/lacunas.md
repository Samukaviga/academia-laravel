# Lacunas

```yaml
id: SPEC-ACAD-GAPS
status: open
```

O código de hoje diverge das specs `accepted`. Correção segue a spec da tela. Não tratar o atalho abaixo como regra nova.

| Onde | O que acontece hoje | Spec |
|------|--------------------|------|
| `AlunoController::treino`, `gif`, `edit`, `atualizandoDadosAluno`, `concluirTreino` | O `id` da URL não é comparado com o usuário logado | Aluno só mexe na própria ficha e nos próprios treinos |
| `ProfessorController::adicionarAgrupamentoAoTreinoAluno` | `Treino::where(id_user)->delete()` apaga todos os tipos antes de copiar o modelo | Só o tipo aplicado é substituído |
| `treinoAdicional` | Rota `DELETE` que apenas liga a flag. Não há como desligar | Liberar D é ação do professor; desligar fica fora até existir spec |
| `enviarEmailPost` | Devolve o `Mailable` na resposta HTTP, com destinatário fixo "João Silva". Não envia | Prévia é o comportamento aceito até a spec de envio mudar |
| `pesquisar` | `POST` sem paginação | Lista de alunos pagina de 10 em 10; a busca segue a mesma lista |
| Home do aluno | O rótulo do professor está fixo em "Taua" | Mostrar o professor ligado em `id_professor`, ou "—" se vazio |
| Grupo de middleware | O alias do professor se chama `teste` | Nome do grupo descreve o papel (`professor`) quando a rota for mexida |
