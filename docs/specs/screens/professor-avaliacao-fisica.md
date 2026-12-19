# Avaliação física (professor)

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-AVALIACAO-FISICA
status: accepted
papel: professor
rotas:
  - GET /professor/avaliacao-fisica
  - PUT /professor/avaliacao-fisica/config
  - POST /professor/avaliacao-fisica/faixas
  - PUT /professor/avaliacao-fisica/faixas/{id}
  - DELETE /professor/avaliacao-fisica/faixas/{id}
  - POST /professor/avaliacao-fisica/bloqueios-semana
  - DELETE /professor/avaliacao-fisica/bloqueios-semana/{id}
  - POST /professor/avaliacao-fisica/bloqueios
  - DELETE /professor/avaliacao-fisica/bloqueios/{id}
  - POST /professor/avaliacao-fisica/agendamentos
  - POST /professor/avaliacao-fisica/agendamentos/{id}/cancelar
  - PUT /professor/avaliacao-fisica/agendamentos/{id}/reagendar
pagina: Professor/AvaliacaoFisica
```

## Propósito

O professor define quando a academia atende avaliação física, vê os horários livres, ocupados e bloqueados, marca em nome do aluno, cancela e reagenda. A tela não registra o resultado da avaliação.

## Quem acessa

Professor (`tipo_usuario = 1`), no middleware `teste`. Aluno autenticado recebe "Acesso negado." e vai para `/alunos`. O menu chama esta tela de **Avaliação física**.

## Página

`GET /professor/avaliacao-fisica` aceita `data` no formato `Y-m-d`. Data vazia, inválida ou fora do horizonte abre o dia de hoje. O horizonte vai de hoje até hoje mais 60 dias, no fuso da aplicação.

As seções são **Agenda**, **Disponibilidade** e **Bloqueios**, em abas na mesma página. A aba escolhida permanece nesta sessão do navegador. Um erro de validação abre a seção do campo. As setas do teclado trocam a aba.

Trocar o dia, salvar duração, incluir ou remover faixa, incluir ou remover bloqueio semanal, bloquear, marcar, cancelar e reagendar atualizam a mesma tela. A página não recarrega por inteiro: só a lista e os dados que mudaram são trocados, e a aba e a rolagem permanecem. A mensagem de sucesso aparece nessa mesma tela.

A agenda é da academia. Não há uma grade por professor.

A aba Agenda mostra um calendário mensal e a lista de horários do dia escolhido. Em tela larga o calendário fica à esquerda e a lista à direita. Quando a largura não comporta as duas colunas, o calendário fica acima da lista. O calendário cobre o horizonte de hoje até hoje mais 60 dias. Dias fora desse intervalo ficam desabilitados. Um dia com pelo menos um agendamento `agendado` aparece marcado. Escolher o dia no calendário troca a lista sem recarregar a página inteira. A aba e a rolagem permanecem.

## Disponibilidade

Mostra duração, intervalo, as faixas e os bloqueios semanais de cada dia da semana, de segunda a domingo.

| Campo | Regra |
|-------|--------|
| Duração | Inteiro de 15 a 180. Sem registro, 60 |
| Intervalo | Inteiro de 0 a 60. Sem registro, 0 |
| Dia | 1 a 7 |
| Início e fim | `H:i`. Fim posterior ao início |

`PUT /professor/avaliacao-fisica/config` grava duração e intervalo. Fora do intervalo a página mostra o erro e não grava. Sucesso: "Duração e intervalo atualizados."

Incluir e editar faixa abrem um diálogo. `POST /professor/avaliacao-fisica/faixas` e `PUT /professor/avaliacao-fisica/faixas/{id}` recusam faixa que se sobrepõe a outra do mesmo dia. Enquanto a gravação está em andamento, o diálogo mostra o andamento e o botão de confirmação fica indisponível. Sucesso: "Faixa incluída." ou "Faixa atualizada."

O diálogo de editar faixa também inclui o bloqueio semanal daquela faixa. Não há botão **Bloquear horário** na lista do dia. O diálogo de nova faixa não oferece esse bloqueio.

Faixa cujo intervalo é menor que a duração da avaliação grava, mas a tela avisa que ela não gera horário. O aviso aparece na lista do dia e no diálogo de incluir ou editar.

`DELETE /professor/avaliacao-fisica/faixas/{id}` pede confirmação e apaga a faixa. Enquanto a remoção está em andamento, o botão de confirmação fica indisponível. Agendamento já feito permanece. Sucesso: "Faixa removida."

Mudar duração, intervalo ou faixa não cancela agendamento. A grade nova vale para horário ainda livre. Horário da grade que se sobrepõe a um agendamento `agendado` não aparece como disponível. Agendamento cujo horário não está mais na grade continua na agenda daquele dia, como ocupado, com o início e o fim gravados nesse agendamento.

Cada dia lista os bloqueios semanais daquele dia, com início, fim e motivo. Motivo vazio aparece como —. Sem bloqueio semanal naquele dia, a lista não mostra trecho.

No diálogo de editar faixa, o professor informa início, fim e motivo opcional até 120 caracteres do trecho a bloquear. O dia é o da faixa. `POST /professor/avaliacao-fisica/bloqueios-semana` recusa fim não posterior ao início, trecho que não se sobrepõe a nenhuma faixa daquele dia, e trecho que cubra agendamento futuro `agendado` em alguma ocorrência daquele dia da semana. Enquanto a gravação está em andamento, o diálogo mostra o andamento e o botão de incluir bloqueio fica indisponível. Sucesso: "Bloqueio semanal incluído." O diálogo de editar permanece aberto.

`DELETE /professor/avaliacao-fisica/bloqueios-semana/{id}` pede confirmação e apaga o bloqueio. Enquanto a remoção está em andamento, o botão de confirmação fica indisponível. As próximas ocorrências daquele dia voltam a oferecer o trecho, se ele ainda estiver na grade e livre. Sucesso: "Bloqueio semanal removido."

Mudar ou remover faixa não apaga o bloqueio semanal.

## Agenda

O calendário escolhe o dia. A lista ao lado mostra o dia escolhido por extenso e os horários desse dia, do mais cedo para o mais tarde. Cada linha mostra início e fim, e um destes estados:

| Estado | Quando |
|--------|--------|
| Disponível | Está na grade, ainda não começou, não está bloqueado e não se sobrepõe a agendamento `agendado` |
| Ocupado | Há agendamento `agendado`. Mostra o nome do aluno e o início e o fim gravados nesse agendamento |
| Bloqueado | O dia ou o trecho está bloqueado por data ou por bloqueio semanal, e não há agendamento |
| Encerrado | O horário já começou e não há agendamento |

Dia sem faixa e sem agendamento: "Nenhum horário neste dia."

**Marcar** aparece no horário disponível. O diálogo pede um aluno ativo e mostra a data em `d/m/Y`. `POST /professor/avaliacao-fisica/agendamentos` grava `agendado` e `marcado_por = professor`. Recusa aluno inativo, aluno que já tem agendamento futuro, horário ocupado, horário que se sobrepõe a agendamento `agendado`, bloqueado, fora da grade, fora do horizonte ou que já começou. Sucesso: "Avaliação agendada."

**Cancelar** pede confirmação. Aparece só enquanto o agendamento ainda não começou. Enquanto o cancelamento está em andamento, o botão de confirmação fica indisponível. `POST /professor/avaliacao-fisica/agendamentos/{id}/cancelar` grava `cancelado` e libera o horário. Agendamento que já começou, ou que não está `agendado`, responde com erro e não grava. Sucesso: "Avaliação cancelada."

**Reagendar** abre um diálogo com data e horário livre. Aparece só enquanto o agendamento ainda não começou. Os horários livres do horizonte entram na tela quando o diálogo abre. `PUT /professor/avaliacao-fisica/agendamentos/{id}/reagendar` troca data, início e fim do mesmo registro. O destino segue as mesmas recusas da marcação. Sucesso: "Avaliação reagendada."

## Bloqueios

Lista os bloqueios de hoje em diante, da data mais próxima para a mais distante. Dia inteiro mostra "Dia inteiro". Trecho mostra início e fim. Motivo vazio aparece como —.

Incluir abre um diálogo: data, opção de dia inteiro ou trecho, e motivo opcional até 120 caracteres. `POST /professor/avaliacao-fisica/bloqueios` recusa data anterior a hoje, trecho com fim não posterior ao início, e bloqueio que cubra horário com agendamento `agendado`. Sucesso: "Bloqueio incluído."

`DELETE /professor/avaliacao-fisica/bloqueios/{id}` pede confirmação e apaga o bloqueio. Enquanto a remoção está em andamento, o botão de confirmação fica indisponível. Sucesso: "Bloqueio removido."

## Sino

O servidor calcula os agendamentos futuros a cada página do professor e envia em `alertasAvaliacao`. Entra agendamento `agendado` cujo início ainda não passou, de qualquer aluno. Cancelado ou já iniciado sai. O aluno recebe a lista vazia.

Cada item mostra o nome do aluno, a data (`d/m/Y`) e o horário (`H:i`–`H:i`), e abre `GET /professor/avaliacao-fisica?data=` no dia do agendamento. O item não tem limpar: some quando o agendamento deixa de ser futuro. Ordem: data, hora de início, nome do aluno. O painel agrupa esses itens na seção **Avaliação física**, conforme a spec de configurações.

## Aceite

- [x] Professor abre a tela e vê duração 60 e intervalo 0 quando nada foi gravado
- [x] Salvar duração e intervalo grava e recusa valor fora da faixa
- [x] Incluir, editar e remover faixa altera a grade do dia correspondente
- [x] Faixa sobreposta no mesmo dia não grava
- [x] A agenda do dia distingue disponível, ocupado, bloqueado e encerrado
- [x] Marcar em nome de aluno ativo ocupa o horário; inativo ou segundo agendamento futuro não grava
- [x] Bloquear horário ocupado não grava; bloquear horário livre impede nova marcação
- [x] Cancelar libera o horário; reagendar troca data e hora
- [x] Aluno autenticado recebe "Acesso negado." e vai para `/alunos`
- [x] Trocar o dia e salvar duração atualizam a mesma tela, com a aba e a rolagem no lugar
- [x] O calendário marca o dia com agendamento
- [x] Escolher o dia no calendário atualiza a lista da agenda
- [x] Depois de mudar duração ou intervalo, horário que se sobrepõe a agendamento já feito não fica livre
- [x] Linha ocupada mostra o início e o fim gravados no agendamento
- [x] Cancelar e reagendar somem quando a avaliação já começou
- [x] Abrir reagendar carrega os horários livres do horizonte
- [x] As setas do teclado trocam a aba
- [x] O diálogo de marcar mostra a data em `d/m/Y`
- [x] Faixa menor que a duração avisa que não gera horário
- [x] Incluir bloqueio semanal fecha o trecho em toda ocorrência daquele dia da semana
- [x] Bloqueio semanal com fim não posterior ao início, fora de qualquer faixa, ou sobre agendamento futuro não grava
- [x] Remover bloqueio semanal devolve o horário livre
- [x] Aluno autenticado não inclui nem remove bloqueio semanal
- [x] O sino do professor lista o agendamento futuro, com nome, data e horário, e abre a agenda daquele dia
- [x] Cancelado e já iniciado ficam de fora do sino do professor
- [x] O aluno recebe `alertasAvaliacao` vazia
