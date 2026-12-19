# Início do aluno

```yaml
id: SPEC-ACAD-SCREEN-ALUNO-INICIO
status: accepted
papel: aluno
rota: GET /alunos
nome: aluno
pagina: Aluno/Index
```

## Propósito

O aluno escolhe o treino do dia, revê a própria ficha, o histórico de conclusões e o agendamento futuro de avaliação física.

## O que a tela mostra

- Cartões A, B e C. O cartão D só aparece se `treino_adicional` for verdadeiro.
- Ficha: nome, professor, plano, categoria, nascimento, início, troca, saúde/medicamento, objetivo. O plano e a categoria aparecem só para leitura. A categoria é **Academia**, ou o nome da assinatura.
- Lista de treinos concluídos (tipo, data, hora). Vazia: "Nenhum treino concluído ainda."
- Atalho Editar abre um diálogo na própria home, com nome, nascimento, saúde/medicamento e objetivo.
- Se o aluno tem agendamento `agendado` cujo início ainda não passou, um bloco acima dos treinos mostra data (`d/m/Y`), horário (`H:i`–`H:i`) e atalho para **Avaliação física**. Sem esse agendamento, o bloco não aparece.

Datas vazias aparecem como "—". Saúde vazia aparece como "Sem problemas de saúde".

## Regras

- A ficha é a do usuário autenticado.
- O nome do professor vem de `id_professor`. Sem vínculo, mostrar "—".
- O agendamento da home é o do próprio aluno. Cancelado ou já iniciado não aparece.

## Sino

O painel do aluno separa os avisos em duas seções, nesta ordem: **Avaliação física** e **Mensalidade**. Seção sem item não aparece. Sem nenhum aviso, o painel mostra "Nenhuma notificação."

O aluno com esse agendamento futuro vê na seção **Avaliação física** um item com data e horário. O item abre `GET /alunos/avaliacao-fisica`. O item não tem limpar: some quando o agendamento deixa de ser futuro.

Com mensalidade atrasada, conforme o domínio, a seção **Mensalidade** mostra **Mensalidade atrasada** e a data de vencimento (`d/m/Y`). O item não abre pagamento e não tem limpar: some quando a regra deixa de valer. Sem agendamento e sem atraso, o sino do aluno fica vazio. O sino aparece em qualquer tela do aluno, inclusive a primeira depois do login.

## Aceite

- [ ] Aluno sem treino D não vê o cartão D nem o item no menu
- [ ] Aluno com treino D vê o cartão D
- [ ] Histórico lista só conclusões deste aluno
- [x] A ficha mostra o nome do plano do aluno e não oferece troca
- [x] A ficha mostra a categoria do aluno e não oferece troca
- [x] A home não mostra mensalidade, vencimento nem pagamento
- [x] Com agendamento futuro, a home mostra data, horário e atalho para Avaliação física
- [x] Sem agendamento futuro, a home não mostra o bloco
- [x] Com agendamento futuro, o sino do aluno mostra o item e abre a tela de avaliação
- [x] Cancelar o agendamento tira o bloco da home e o item do sino
- [x] Com mensalidade atrasada, o sino do aluno mostra o aviso e a data de vencimento
- [x] No dia do vencimento, mês pago, assinante, inativo e sem dia o sino do aluno não mostra o aviso
- [x] Marcar pago tira o aviso do sino do aluno
- [x] O sino do aluno separa Avaliação física e Mensalidade; seção vazia some
