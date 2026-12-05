# Lista de alunos

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-ALUNOS
status: accepted
papel: professor
rotas:
  - GET /professor
  - POST /professor/pesquisar
  - DELETE /professor/aluno/excluir/{id}
pagina: Professor/Index
```

## Propósito

Ver os alunos da academia, filtrar por nome e abrir ou excluir um aluno.

## Lista

Só usuários com `tipo_usuario = 0`, do mais recente para o mais antigo, 10 por página. Cada linha tem o nome, um link para a ficha e a exclusão.

O filtro casa `name` com `LIKE`. **Limpar** volta para `GET /professor` sem filtro. A busca usa a mesma paginação da lista.

Excluir pede confirmação com o nome do aluno. Sucesso volta à lista: "Aluno excluido com sucesso". Treinos desse aluno saem junto.

## Aceite

- [ ] Professor não aparece na lista
- [ ] Filtro encontra parte do nome e a paginação continua válida
- [ ] Excluir some com o aluno e com os treinos dele
- [ ] Aluno autenticado recebe "Acesso negado." e vai para `/alunos`
