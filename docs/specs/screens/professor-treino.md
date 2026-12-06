# Treino do aluno (professor)

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-TREINO
status: accepted
papel: professor
rotas:
  - GET /professor/{id}/aluno/treino/{tipo}
  - POST /professor/{id}/aluno/treino/{tipo}
  - DELETE /professor/{id_treino}/aluno/treino
  - GET /professor/aluno/gif/{id_treino}
  - GET|POST /professor/aluno/editarDadosExercicio/{id_treino}
  - POST /professor/agrupamento/treino
paginas:
  - Professor/TreinoAluno
  - Aluno/Gif
  - Professor/EditarExercicio
```

## Propósito

Montar o treino de um tipo: incluir exercício, aplicar um treino pronto, remover linha, ver o GIF e editar série e observação.

## Lista

Rótulo, nome e série. A query `?agrupamento=` filtra o catálogo usado no formulário de inclusão. Sem agrupamento selecionado, o select de exercício fica vazio.

## Incluir exercício

| Campo | Regra |
|-------|--------|
| Agrupamento | Obrigatório. Filtra o catálogo |
| Exercício | Obrigatório. `id` do catálogo com `ativo = 1` |
| Série | Obrigatória |
| Observação | Opcional |

Cria uma linha `treino` com `concluido = 0`, o `tipo` da URL e o `id` do aluno. Volta à mesma lista: "Treino de {nome} adicionado".

## Treino pronto

O professor escolhe o nível (Iniciante, Intermediario, Avançado) e aplica. As linhas daquele `nivel` + `tipo` são copiadas para o aluno (série, exercício, observação, `concluido = 0`).

A cópia substitui somente os exercícios daquele tipo. A, B, C e D dos outros tipos ficam intactos. Modelo vazio não apaga nada e volta o erro "Nenhum treino adicionado a esse agrupamento".

## Remover, GIF e edição

Remover uma linha volta à lista: "Treino excluido com sucesso!".

O GIF mostra nome, série, observação e imagem, com atalhos para editar e para voltar ao treino.

Editar grava série e observação daquela linha e volta ao GIF: "Treino atualizado com sucesso". Não altera o catálogo global do exercício.

## Aceite

- [ ] Incluir sem série ou sem exercício não grava
- [ ] Aplicar treino pronto do tipo B não apaga o treino A do mesmo aluno
- [ ] Modelo vazio não apaga o treino atual
- [ ] Editar série não muda o exercício de outros alunos
