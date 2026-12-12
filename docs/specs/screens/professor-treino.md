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
  - PATCH /professor/{id}/aluno/treino/{tipo}/ordem
paginas:
  - Professor/TreinoAluno
  - Aluno/Gif
  - Professor/EditarExercicio
```

## Propósito

Montar o treino de um tipo: incluir exercício, aplicar um treino pronto, reordenar a lista, remover linha, ver o GIF e editar série, repetição e observação.

## Lista

Rótulo, nome, série e, quando houver, a repetição e a observação. Cada linha oferece GIF, editar e excluir. A query `?agrupamento=` filtra o catálogo usado no formulário de inclusão. Sem agrupamento selecionado, o select de exercício fica vazio.

## Incluir exercício

| Campo | Regra |
|-------|--------|
| Agrupamento | Obrigatório. Filtra o catálogo |
| Exercício | Obrigatório. `id` do catálogo com `ativo = 1` |
| Série | Obrigatória |
| Repetição | Opcional, até 50 caracteres |
| Observação | Opcional |

Cria uma linha `treino` com `concluido = 0`, o `tipo` da URL e o `id` do aluno. Volta à mesma lista: "Treino de {nome} adicionado".

## Treino pronto

O professor escolhe o nível (Iniciante, Intermediario, Avançado) e aplica. As linhas daquele `nivel` + `tipo` são copiadas para o aluno na ordem do modelo (série, repetição, exercício, observação, `concluido = 0`).

A cópia substitui somente os exercícios daquele tipo. A, B, C e D dos outros tipos ficam intactos. Modelo vazio não apaga nada e volta o erro "Nenhum treino adicionado a esse agrupamento".

## Ordem

O professor arrasta um exercício para cima ou para baixo. A lista do aluno segue a mesma ordem. O pedido manda os `id` daquele tipo, na nova sequência. A lista enviada tem de ser exatamente os exercícios daquele aluno e daquele tipo. Soltar no mesmo lugar não grava alteração. A descrição do histórico é os nomes na ordem nova, separados por vírgula.

## Remover, GIF e edição

Remover uma linha volta à lista: "Treino excluido com sucesso!".

O GIF mostra nome, série, repetição quando houver, observação e imagem, com atalhos para editar e para voltar ao treino. Voltar fica no topo, em botão de toque largo.

Na lista, **Editar** abre um diálogo com a série, a repetição e a observação daquela linha. Série é obrigatória, até 50 caracteres. Repetição e observação são opcionais, até 50. Gravar permanece na lista: "Treino atualizado com sucesso".

O atalho **Editar** do GIF abre um diálogo na mesma página, com a série, a repetição e a observação. As regras são as da lista. Gravar permanece no GIF: "Treino atualizado com sucesso".

A rota `GET /professor/aluno/editarDadosExercicio/{id_treino}` continua mostrando o mesmo formulário em página. Salvar por ela volta ao GIF com a mesma mensagem.

Não altera o catálogo global do exercício. Gravar a mesma série, a mesma repetição e a mesma observação não cria linha no histórico.

## Aceite

- [ ] Incluir sem série ou sem exercício não grava
- [x] Aplicar treino pronto do tipo B não apaga o treino A do mesmo aluno
- [x] Modelo vazio não apaga o treino atual
- [x] Editar série e observação na lista grava só aquela linha, permanece no treino e não muda o exercício de outro aluno
- [ ] Arrastar um exercício muda a ordem na lista do professor e na do aluno
- [ ] Uma ordem com exercício de outro aluno ou de outro tipo não grava
