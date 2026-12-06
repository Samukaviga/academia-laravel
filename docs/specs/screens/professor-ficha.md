# Ficha do aluno (professor)

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-FICHA
status: accepted
papel: professor
rotas:
  - GET /professor/{id}/aluno
  - GET /professor/{id}/aluno/editar
  - PUT /professor/{id_aluno}/aluno/editar
  - DELETE /professor/{id}/aluno/treinoAdicional
paginas:
  - Professor/DadosAluno
  - Professor/EditarAluno
```

## Propósito

O professor abre um aluno, entra no treino A–D, libera o treino D, vê o histórico e ajusta as datas do plano.

## Ficha

Mesmos dados da home do aluno, mais o histórico de conclusões desse `id`. Cartões A, B e C sempre. O cartão D só com `treino_adicional`.

**Liberar treino D** grava `treino_adicional = 1` e permanece na ficha. Com a flag ligada, o botão fica desabilitado com o texto "Treino D liberado". Não há ação para desligar.

## Datas

O botão Editar na ficha abre o formulário na própria página. Ele grava só `data_inicio` e `data_troca`. Vazio grava `null`. Sucesso permanece na ficha, o diálogo fecha e a faixa verde mostra "Dados do aluno atualizado com sucesso", no mesmo lugar das outras telas do professor. A rota `GET /professor/{id}/aluno/editar`, depois de salvar, também volta para essa ficha com essa mensagem.

A rota `GET /professor/{id}/aluno/editar` continua com o mesmo formulário.

Nome, nascimento, saúde e objetivo não mudam aqui.

## Histórico de alterações

Só nesta ficha, abaixo dos dados e dos treinos concluídos. Mostra o que o professor fez nos treinos deste aluno, da alteração mais recente para a mais antiga.

| Ação | Quando entra |
|------|----------------|
| Incluiu | Novo exercício naquele tipo |
| Removeu | Linha excluída |
| Alterou | Série ou observação mudou |
| Aplicou treino pronto | Modelo copiado para aquele tipo |
| Ordenou | A ordem de exibição daquele tipo mudou |
| Alterou as datas | `data_inicio` ou `data_troca` mudou |

Cada item traz a ação, o tipo quando houver, a descrição gravada na hora, a data, a hora e o nome do professor. A linha das datas mostra só o campo que mudou, de `d/m/Y` para `d/m/Y`; vazio aparece como —. Sem registros: "Nenhuma alteração ainda." Alterações anteriores a este registro não são reconstruídas.

A home do aluno não mostra essa lista.

## Aceite

- [ ] Aluno inexistente responde 404
- [ ] Liberar D faz o cartão D aparecer para o professor e para o aluno
- [ ] Salvar as datas não altera nome nem objetivo
- [ ] O histórico de conclusões é o do aluno aberto, não o do professor
- [x] Incluir, remover, alterar série ou observação e aplicar treino pronto aparecem nesta ficha
- [x] Gravar a mesma série e observação não cria linha
- [x] Mudar a data de início ou a data de troca aparece nesta ficha
- [x] Gravar as mesmas datas não cria linha
- [ ] A home do aluno não mostra o histórico de alterações
