# Avaliação física (aluno)

```yaml
id: SPEC-ACAD-SCREEN-ALUNO-AVALIACAO-FISICA
status: accepted
papel: aluno
rotas:
  - GET /alunos/avaliacao-fisica
  - POST /alunos/avaliacao-fisica/agendamentos
  - POST /alunos/avaliacao-fisica/agendamentos/{id}/cancelar
pagina: Aluno/AvaliacaoFisica
```

## Propósito

O aluno vê o próprio agendamento futuro, escolhe um horário livre e cancela o que marcou. A tela não mostra agenda de outro aluno nem o resultado da avaliação.

## Quem acessa

Aluno autenticado (`tipo_usuario = 0`). A tela usa o usuário da sessão. Professor autenticado vai para `/professor`. O menu chama esta tela de **Avaliação física**.

## Página

`GET /alunos/avaliacao-fisica` aceita `data` no formato `Y-m-d`. Data vazia, inválida ou fora do horizonte abre o dia de hoje. O horizonte vai de hoje até hoje mais 60 dias, no fuso da aplicação.

Se o aluno tem agendamento `agendado` cujo início ainda não passou, a tela mostra data (`d/m/Y`) e horário (`H:i`–`H:i`) e a ação **Cancelar**. Sem esse agendamento: "Nenhuma avaliação agendada."

A lista do dia mostra só horários **Disponível**: na grade, ainda não começaram, sem bloqueio por data nem bloqueio semanal, e sem sobrepor agendamento `agendado`. Dia sem horário livre: "Nenhum horário livre neste dia."

Aluno inativo vê a tela, mas não marca. A página informa que a avaliação só pode ser agendada com cadastro ativo.

Com agendamento futuro, a lista não oferece nova marcação. Para mudar o horário, o aluno cancela e marca de novo, ou o professor reagenda.

Trocar o dia, marcar e cancelar atualizam a mesma tela. A página não recarrega por inteiro: o agendamento e os horários livres são trocados no lugar, e a mensagem de sucesso aparece nessa mesma tela. Data vazia ou igual ao dia já aberto não dispara nova consulta.

## Marcar

**Agendar** pede confirmação. O diálogo mostra a data (`d/m/Y`) e o horário (`H:i`–`H:i`). Enquanto a marcação está em andamento, o botão de confirmação fica indisponível. `POST /alunos/avaliacao-fisica/agendamentos` grava `agendado` no aluno da sessão, com `marcado_por = aluno`. Recusa aluno inativo, aluno que já tem agendamento futuro, horário ocupado, horário que se sobrepõe a agendamento `agendado`, bloqueado, fora da grade, fora do horizonte ou que já começou. Sucesso volta para a mesma tela: "Avaliação agendada."

## Cancelar

**Cancelar** pede confirmação. Enquanto o cancelamento está em andamento, o botão de confirmação fica indisponível. `POST /alunos/avaliacao-fisica/agendamentos/{id}/cancelar` só aceita agendamento do próprio aluno, ainda `agendado` e ainda não iniciado. Outro id, de outro aluno, já cancelado ou já iniciado responde 404 ou erro e não grava. Sucesso volta para o dia da avaliação cancelada: "Avaliação cancelada."

## Aceite

- [x] Aluno vê só horários livres do dia escolhido
- [x] Agendar pede confirmação com data e horário antes de gravar
- [x] Marcar grava o agendamento do próprio aluno e some o horário da lista livre
- [x] Segundo agendamento futuro não grava
- [x] Aluno inativo não marca
- [x] Cancelar o próprio libera o horário; id de outro aluno não cancela
- [x] Professor autenticado vai para `/professor`
- [x] Trocar o dia, marcar e cancelar atualizam a mesma tela
- [x] Horário que se sobrepõe a agendamento já feito não aparece como livre
