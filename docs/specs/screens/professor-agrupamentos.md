# Treinos prontos

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-AGRUPAMENTOS
status: accepted
papel: professor
rotas:
  - GET /professor/agrupamentos
  - GET /professor/agrupamentos/{tipo}
  - GET /professor/agrupamento/{tipo}/editar/{nivel}
  - POST /professor/agrupamento/adicionar
  - DELETE /professor/agrupamento/deletar
  - PUT /professor/agrupamento/{id}
  - PATCH /professor/agrupamento/{tipo}/editar/{nivel}/ordem
paginas:
  - Professor/Agrupamentos
  - Professor/EditarAgrupamento
```

## Propósito

Manter os modelos A, B, C e D em três níveis: Iniciante (`1`), Intermediario (`2`) e Avançado (`3`). O D aparece sempre nesta tela, mesmo sem aluno com `treino_adicional`.

## Lista

`GET /professor/agrupamentos` mostra A, B, C e D na mesma tela. Cada tipo lista Iniciante, Intermediario e Avançado, com a quantidade de exercícios daquele modelo e o link para editar. O menu do professor tem um único item, Agrupamentos.

`GET /professor/agrupamentos/{tipo}` redireciona para essa lista. A, B, C e D continuam sendo listas distintas na edição.

## Editar um nível

Mostra as linhas daquele `tipo` + `nivel`: rótulo, nome do exercício, série e, quando houver, a repetição e a observação. Cada linha oferece editar e excluir.

Incluir exige agrupamento, exercício ativo do catálogo e série. Repetição e observação são opcionais. A linha nova guarda `tipo` e `nivel` da página. Sucesso: "Treino adicionado".

**Editar** abre um diálogo com a série, a repetição e a observação daquela linha. Série é obrigatória, até 50 caracteres. Repetição e observação são opcionais, até 50. Gravar permanece na mesma lista: "Agrupamento atualizado com sucesso". Não altera o catálogo nem treinos já copiados para alunos.

Excluir remove só aquela linha do modelo. Não mexe nos treinos já copiados para alunos. Sucesso: "Agrupamento excluido com sucesso!".

## Ordem

O professor arrasta um exercício para cima ou para baixo. O pedido manda os `id` daquele tipo e nível, na nova sequência. A lista enviada tem de ser exatamente os exercícios daquele modelo. Soltar no mesmo lugar não grava. Reordenar não altera treinos já copiados. A próxima aplicação do modelo usa essa ordem.

## Aceite

- [ ] Iniciante de A e iniciante de B são listas diferentes
- [ ] Excluir uma linha do modelo não apaga o exercício do catálogo
- [ ] Excluir uma linha do modelo não altera o treino de quem já recebeu a cópia
- [x] Editar série e observação grava só aquela linha do modelo e não altera o treino de quem já recebeu a cópia
- [ ] O menu abre uma única lista com A, B, C e D
- [ ] Tipo fora de A, B, C e D não entra no menu
- [ ] Arrastar um exercício muda a ordem só daquele tipo e nível
- [ ] Reordenar o modelo não altera o treino de quem já recebeu a cópia
