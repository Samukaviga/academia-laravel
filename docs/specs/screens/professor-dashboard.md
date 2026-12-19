# Dashboard do professor

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-DASHBOARD
status: accepted
papel: professor
rotas:
  - GET /professor
pagina: Professor/Dashboard
```

## Propósito

Tela principal do professor depois do login. Resume alunos, exercícios, agrupamentos, avaliação física, mensalidade do mês e trocas de treino. Só consulta: pagamento, troca e agendamento continuam nas telas atuais. Cada cartão e cada item de lista abre a tela correspondente.

## Quem acessa

Professor (`tipo_usuario = 1`), no middleware `teste`. Aluno autenticado recebe "Acesso negado." e vai para `/alunos`. O menu chama esta tela de **Dashboard**. O logo do professor abre esta tela. `GET /` com sessão de professor também manda para cá.

## Atalhos dos módulos

Cada cartão abre a tela do módulo.

| Cartão | Mostra | Abre |
|--------|--------|------|
| Alunos | Total, ativos e inativos. Mesma regra dos contadores da lista | `GET /professor/alunos` |
| Exercícios | Total, ativos e inativos do catálogo | `GET /professor/exercicio` |
| Agrupamentos | Quantidade de exercícios nos modelos A, B e C | `GET /professor/agrupamentos` |
| Avaliação física | Agendamentos `agendado` cujo início ainda não passou | `GET /professor/avaliacao-fisica` |
| Configurações | Valor da mensalidade, ou — | `GET /professor/configuracoes` |

## Financeiro do mês

Só alunos ativos com `categoria = academia`. Assinante e inativo ficam de fora. A competência é o mês atual, no fuso da aplicação. Não há histórico de pagamento mês a mês: o painel usa `mensalidade.valor` e `mensalidade_paga_ate`.

| Número | Conta |
|--------|--------|
| Valor | Mensalidade da academia, ou — |
| Pagos | Mês atual pago |
| Devendo | Mês atual em aberto |
| Atrasados | Mensalidade atrasada, conforme o domínio |
| Previsto | Ativos da academia × valor |
| Recebido | Pagos × valor |
| Em aberto | Devendo × valor |

Sem valor gravado, previsto, recebido e em aberto mostram —. Atrasado é um recorte de Devendo: o mesmo aluno entra nos dois.

A lista curta dos atrasados segue a mesma regra e a mesma ordem do sino: vencimento do mais antigo para o mais recente; no mesmo dia, nome. Cada item mostra nome e vencimento (`d/m/Y`) e abre `GET /professor/{id}/aluno`. Sem atrasado: "Nenhuma mensalidade atrasada."

**Ver pagos** abre `/professor/alunos?situacao=ativos&categoria=academia&pagamento=pago`. **Ver devendo** abre `/professor/alunos?situacao=ativos&categoria=academia&pagamento=devendo`.

## Trocas de treino

Só alunos ativos.

| Cartão | Conta |
|--------|--------|
| Precisa trocar | `data_troca` vazia, hoje ou anterior |
| Em dia | `data_troca` posterior a hoje |

A lista usa a janela de alerta da spec de configurações: aluno ativo com `data_troca` preenchida e menor ou igual a hoje mais a antecedência. O Dashboard não aplica o limpar da sessão do sino. Ordem: data de troca da mais antiga para a mais recente; no mesmo dia, nome. Cada item mostra nome, data (`d/m/Y`) e o rótulo (Atrasado, Troca hoje, Em 1 dia ou Em N dias) e abre a ficha. Sem item: "Nenhuma troca nesta janela."

**Ver quem precisa trocar** abre `/professor/alunos?situacao=ativos&troca=precisa`.

## Avaliações físicas

**Hoje** conta agendamento `agendado` com data de hoje, inclusive o que já começou. **Futuras** conta `agendado` cujo início ainda não passou.

A lista mostra os próximos agendamentos futuros: nome do aluno, data (`d/m/Y`) e horário (`H:i`–`H:i`). Ordem: data, hora de início, nome. O item abre `GET /professor/avaliacao-fisica?data=` no dia do agendamento. Sem item: "Nenhuma avaliação futura."

## Listas

Cada lista mostra no máximo 5 itens. Com mais de 5, o atalho da tela completa permanece visível.

## Layout

Ordem: cabeçalho, atalhos dos módulos, financeiro do mês, trocas de treino e avaliações físicas. No celular os cartões empilham. A partir da largura `md`, o financeiro e as duas listas ficam em grade.

## Aceite

- [x] Professor abre `GET /professor` e vê o Dashboard
- [x] Login do professor cai no Dashboard
- [x] Aluno autenticado recebe "Acesso negado." e vai para `/alunos`
- [x] Atalhos mostram os totais dos módulos e abrem a tela correspondente
- [x] Financeiro conta só aluno ativo da academia; assinante e inativo ficam de fora
- [x] Sem valor de mensalidade, previsto, recebido e em aberto mostram —
- [x] Lista de atrasados segue a regra do sino e abre a ficha
- [x] Trocas contam só aluno ativo; a lista da janela ignora o limpar da sessão
- [x] Avaliação de hoje e futura seguem `agendado`; o item abre a agenda daquele dia
- [x] Lista com mais de 5 itens mostra só os 5 primeiros
