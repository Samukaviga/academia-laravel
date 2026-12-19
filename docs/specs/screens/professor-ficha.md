# Ficha do aluno (professor)

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-FICHA
status: accepted
papel: professor
rotas:
  - GET /professor/{id}/aluno
  - GET /professor/{id}/aluno/editar
  - PUT /professor/{id_aluno}/aluno/editar
  - POST /professor/{id}/aluno/treinoAdicional
  - DELETE /professor/{id}/aluno/treinoAdicional
  - POST /professor/{id}/aluno/mensalidade/pagar
  - POST /professor/{id}/aluno/mensalidade/antecipar
paginas:
  - Professor/DadosAluno
  - Professor/EditarAluno
```

## Propósito

O professor abre um aluno, entra no treino A–D, libera ou bloqueia o treino D, vê o histórico e ajusta os dados da ficha.

## Ficha

Mesmos dados da home do aluno, mais o histórico de conclusões desse `id`. Cartões A, B e C sempre. O cartão D só com `treino_adicional`.

**Liberar treino D** abre um diálogo de confirmação. Confirmar grava `treino_adicional = 1` e permanece na ficha. Cancelar não grava. Com a flag ligada, o botão passa a **Bloquear treino D** e também pede confirmação. Confirmar grava `treino_adicional = 0`. O cartão D some da ficha do professor e da home e do menu do aluno. Os exercícios do D permanecem; liberar de novo reexibe a mesma lista. `POST /professor/{id}/aluno/treinoAdicional` libera e `DELETE` na mesma URL bloqueia. Só um aluno (`tipo_usuario = 0`); outro id responde 404. Liberar ou bloquear não gera linha no histórico de alterações.

Quando a categoria é Academia, a ficha mostra o dia de vencimento, o valor da mensalidade, o status do mês (**Pago** ou **Devendo**) e, se `mensalidade_paga_ate` for posterior ao mês atual, **Pago até** `mm/YYYY`. Sem dia ou sem valor, mostra —. **Marcar pago** grava o mês atual em `mensalidade_paga_ate` e uma linha em `mensalidade_pagamentos` com o valor da mensalidade naquele momento. Com o mês atual já pago, o botão fica desabilitado. **Antecipar próximo mês** só aparece com o mês atual pago, grava o mês seguinte em `mensalidade_paga_ate` e a linha desse mês no histórico. Sem valor cadastrado, a linha do histórico entra com valor vazio. Assinante não mostra esses dados nem essas ações. Assinante em `POST /professor/{id}/aluno/mensalidade/pagar` ou `POST /professor/{id}/aluno/mensalidade/antecipar` responde 404.

## Dados

O botão Editar na ficha — no topo e no cartão de dados — abre o formulário na própria página. A rota `GET /professor/{id}/aluno/editar` mostra o mesmo formulário. Só um aluno (`tipo_usuario = 0`) pode ser gravado; outro id responde 404.

| Campo | Grava |
|-------|--------|
| Nome | `name`. Obrigatório, até 50 caracteres |
| Nascimento | `data_nascimento`. Vazio grava `null` |
| Saúde / medicamento | `saude_medicamento`. Vazio grava `null`. Até 50 caracteres |
| Objetivo | `objetivo`. Vazio grava `null`. Uma das opções da ficha do aluno, ou o valor que o aluno já tinha |
| Início | `data_inicio`. Vazio grava `null` |
| Troca | `data_troca`. Vazio grava `null` |
| Plano | `plano_id`. Obrigatório. Um plano existente |
| Categoria | `categoria`. Obrigatório. `academia` ou `assinante` |
| Assinatura | `assinatura_id`. Obrigatório quando a categoria é `assinante`. Uma assinatura existente. `academia` grava vazio |
| Dia de vencimento | `dia_vencimento`. Só quando a categoria é Academia. Inteiro de 1 a 31, ou vazio. Assinante não altera o valor gravado |

A ficha mostra o nome do plano e o rótulo da categoria no cartão de dados: **Academia**, ou o nome da assinatura. O select de plano lista os planos por nome. O select de assinatura lista as assinaturas por nome e só aparece quando a categoria é Assinante. O campo do dia de vencimento só aparece quando a categoria é Academia.

Sucesso permanece na ficha, o diálogo fecha e a faixa verde mostra "Dados do aluno atualizado com sucesso", no mesmo lugar das outras telas do professor. Salvar pela rota `GET /professor/{id}/aluno/editar` também volta para essa ficha com essa mensagem.

O histórico registra só a mudança de início ou troca. Nome, nascimento, saúde, objetivo, plano, categoria, assinatura, dia de vencimento e pagamento da mensalidade não geram linha.

## Histórico de alterações

Só nesta ficha, abaixo dos dados e dos treinos concluídos. Mostra o que o professor fez nos treinos deste aluno, da alteração mais recente para a mais antiga.

| Ação | Quando entra |
|------|----------------|
| Incluiu | Novo exercício naquele tipo |
| Removeu | Linha excluída |
| Alterou | Série, repetição ou observação mudou |
| Aplicou treino pronto | Modelo copiado para aquele tipo |
| Ordenou | A ordem de exibição daquele tipo mudou |
| Alterou as datas | `data_inicio` ou `data_troca` mudou |

Cada item traz a ação, o tipo quando houver, a descrição gravada na hora, a data, a hora e o nome do professor. A linha das datas mostra só o campo que mudou, de `d/m/Y` para `d/m/Y`; vazio aparece como —. Sem registros: "Nenhuma alteração ainda." Alterações anteriores a este registro não são reconstruídas.

A home do aluno não mostra essa lista.

## Aceite

- [ ] Aluno inexistente responde 404
- [x] Liberar D faz o cartão D aparecer para o professor e para o aluno
- [x] Bloquear D faz o cartão D sumir para o professor e para o aluno
- [x] Cancelar o diálogo de liberar ou bloquear não altera a flag
- [ ] Salvar grava nome, nascimento, saúde, objetivo, início e troca; campo vazio (exceto o nome) volta a aparecer como "—"
- [x] Salvar grava o plano escolhido
- [x] Trocar o plano não gera linha no histórico de alterações
- [x] Salvar grava Academia, ou Assinante com a assinatura escolhida
- [x] Assinante sem assinatura não grava
- [x] Trocar a categoria ou a assinatura não gera linha no histórico de alterações
- [x] A ficha da academia mostra vencimento, valor, Pago ou Devendo, e as ações de pagamento
- [x] Marcar pago e antecipar gravam a competência e não geram linha no histórico
- [x] Marcar pago e antecipar gravam a linha em `mensalidade_pagamentos`
- [x] Assinante não mostra mensalidade e as rotas de pagamento respondem 404
- [ ] O histórico de conclusões é o do aluno aberto, não o do professor
- [x] Incluir, remover, alterar série ou observação e aplicar treino pronto aparecem nesta ficha
- [x] Gravar a mesma série, repetição e observação não cria linha
- [x] Mudar a data de início ou a data de troca aparece nesta ficha
- [x] Gravar as mesmas datas não cria linha
- [ ] A home do aluno não mostra o histórico de alterações
