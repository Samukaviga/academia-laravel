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

O botão Editar na ficha abre o formulário na própria página. Ele grava só `data_inicio` e `data_troca`. Vazio grava `null`. Sucesso volta à lista de alunos: "Dados do aluno atualizado com sucesso".

A rota `GET /professor/{id}/aluno/editar` continua com o mesmo formulário.

Nome, nascimento, saúde e objetivo não mudam aqui.

## Aceite

- [ ] Aluno inexistente responde 404
- [ ] Liberar D faz o cartão D aparecer para o professor e para o aluno
- [ ] Salvar as datas não altera nome nem objetivo
- [ ] O histórico é o do aluno aberto, não o do professor
