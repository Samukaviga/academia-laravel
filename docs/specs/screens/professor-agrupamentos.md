# Treinos prontos

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-AGRUPAMENTOS
status: accepted
papel: professor
rotas:
  - GET /professor/agrupamentos/{tipo}
  - GET /professor/agrupamento/{tipo}/editar/{nivel}
  - POST /professor/agrupamento/adicionar
  - DELETE /professor/agrupamento/deletar
paginas:
  - Professor/Agrupamentos
  - Professor/EditarAgrupamento
```

## Propósito

Manter os modelos A, B e C em três níveis: Iniciante (`1`), Intermediario (`2`) e Avançado (`3`).

## Lista de níveis

`GET /professor/agrupamentos/{tipo}` lista os três níveis com link para editar. O menu do professor aponta para os tipos A, B e C.

## Editar um nível

Mostra as linhas daquele `tipo` + `nivel`: rótulo, nome do exercício e série.

Incluir exige agrupamento, exercício e série. Observação é opcional. A linha nova guarda `tipo` e `nivel` da página. Sucesso: "Treino adicionado".

Excluir remove só aquela linha do modelo. Não mexe nos treinos já copiados para alunos. Sucesso: "Agrupamento excluido com sucesso!".

## Aceite

- [ ] Iniciante de A e iniciante de B são listas diferentes
- [ ] Excluir uma linha do modelo não apaga o exercício do catálogo
- [ ] Excluir uma linha do modelo não altera o treino de quem já recebeu a cópia
- [ ] Tipo fora de A, B e C não entra no menu
