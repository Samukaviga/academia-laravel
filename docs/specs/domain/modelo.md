# Modelo de domínio

```yaml
id: SPEC-ACAD-DOMAIN
status: accepted
```

## Usuário (`users`)

Aluno e professor são a mesma tabela.

| Campo | Uso |
|-------|-----|
| `name`, `email`, `password` | Identidade |
| `tipo_usuario` | `0` aluno, `1` professor. Padrão `0` |
| `id_professor` | Professor responsável, quando preenchido |
| `objetivo` | Texto livre do aluno |
| `data_nascimento` | Aluno edita |
| `data_inicio`, `data_troca` | Professor edita. `data_troca` é o dia em que o treino deve ser trocado. Vazia, hoje ou anterior: precisa trocar. Posterior a hoje: em dia. O dia segue o fuso da aplicação |
| `saude_medicamento` | Aluno edita. Vazio na tela vira "Sem problemas de saúde" |
| `treino_adicional` | `0` ou `1`. Liga e desliga o treino D |
| `ativo` | `1` aluno em atividade, `0` inativo. Padrão `1`. Vale para o aluno; o professor não usa essa flag na lista |
| `plano_id` | Plano do aluno. Professor fica vazio |
| `categoria` | `academia` ou `assinante`. Padrão `academia`. Professor fica vazio |
| `assinatura_id` | Assinatura do aluno quando `categoria = assinante`. Vazio quando `academia`. Professor fica vazio |
| `dia_vencimento` | Dia da mensalidade do aluno da academia, de 1 a 31. Vazio até o professor gravar. Assinante e professor ficam vazios na tela |
| `mensalidade_paga_ate` | Competência `YYYY-MM` até a qual a mensalidade está paga. Vazio: nenhum mês pago |

Inativar o aluno grava `ativo = 0`. O usuário e os treinos permanecem.

O rótulo da categoria na tela é **Academia**, ou o nome da assinatura vinculada. O aluno não escolhe nem altera categoria nem assinatura.

Mensalidade, vencimento e pagamento valem só para `categoria = academia`. O aluno não vê esses dados na home nem na ficha. O sino do aluno mostra só o aviso de mensalidade atrasada, conforme a spec da home. Trocar para Assinante esconde os campos e conserva o que já estava gravado.

O mês atual está **Pago** quando `mensalidade_paga_ate` é o mês atual ou um mês posterior. Caso contrário, **Devendo**. Na virada do mês, quem pagou só o mês anterior volta a Devendo. Em mês mais curto que `dia_vencimento`, o vencimento cai no último dia daquele mês. O dia segue o fuso da aplicação.

A mensalidade está **atrasada** quando o aluno está ativo (`ativo = 1`), é da academia, tem `dia_vencimento`, o mês atual está Devendo e hoje é posterior à data de vencimento daquele mês. No próprio dia do vencimento ainda não está atrasada. Sem dia de vencimento, inativo, assinante ou mês pago não fica atrasada. O aviso olha só o mês atual: mês anterior em aberto, com o vencimento deste mês ainda no futuro, não entra.

Cadastro novo e aluno já existente entram sem dia de vencimento e sem pagamento.

## Pagamento da mensalidade (`mensalidade_pagamentos`)

Cada pagamento gravado daqui para frente. Não substitui `mensalidade_paga_ate`: esse campo continua dizendo se o mês atual está pago.

| Campo | Uso |
|-------|-----|
| `user_id` | Aluno |
| `competencia` | Mês pago, `YYYY-MM` |
| `valor` | Mensalidade da academia na hora do pagamento. Vazio se não havia valor cadastrado |
| `created_at` | Data e hora da gravação |

Uma linha por aluno e competência. **Marcar pago** grava o mês atual. **Antecipar próximo mês** grava o mês seguinte. Assinante não gera linha. A migração preenche só o mês atual, e o seguinte se já estiver antecipado, para aluno com `mensalidade_paga_ate` cobrindo essa competência. Meses anteriores não são reconstruídos.

## Plano (`planos`)

Catálogo da academia. Não pertence a um professor. O plano é o nome vinculado ao aluno. Não altera treino, preço nem cobrança.

| Campo | Uso |
|-------|-----|
| `nome` | Único, até 50 caracteres |
| `padrao` | `1` no plano usado por aluno novo. Só um plano tem essa marca |

A migração cria **Básico** (`padrao = 1`) e **Pro** (`padrao = 0`) e grava o Básico em todo aluno já existente, ativo ou inativo. O cadastro grava o plano padrão. O professor troca o plano na ficha do aluno.

## Assinatura (`assinaturas`)

Catálogo da academia. Não pertence a um professor. A assinatura é o nome da plataforma do aluno assinante (Wellhub, TotalPass e as que o professor incluir). Não altera treino, plano, preço nem cobrança.

| Campo | Uso |
|-------|-----|
| `nome` | Único, até 50 caracteres |

A migração cria **Wellhub** e **TotalPass** e grava `categoria = academia` e `assinatura_id` vazio em todo aluno já existente, ativo ou inativo. O cadastro grava `academia`, sem assinatura. O professor troca a categoria e a assinatura na ficha do aluno. `assinante` exige uma assinatura existente. `academia` grava `assinatura_id` vazio.

## Exercício (`exercicio`)

Catálogo global, não pertence a um aluno.

| Campo | Uso |
|-------|-----|
| `nome` | Nome exibido |
| `agrupamento` | Grupo muscular |
| `imagem` | Caminho do GIF no disco `public` |
| `ativo` | `1` no select de inclusão, `0` desativado. Padrão `1` |

Grupos no cadastro de exercício: Abdômen, Antebraço, Biceps, Costas, Triceps, Panturrilha, Peito, Ombro, Glúteo, Posterior Coxa, Quadriceps.

No formulário de incluir exercício no treino, a lista é a mesma sem Antebraço e sem os desativados. Desativar não apaga o exercício nem tira ele dos treinos já montados.

## Treino do aluno (`treino`)

Uma linha é um exercício dentro de um tipo, para um aluno.

| Campo | Uso |
|-------|-----|
| `tipo` | `A`, `B`, `C` ou `D` |
| `id_user` | Aluno |
| `id_exercicio` | Exercício do catálogo |
| `serie` | Texto livre da série. Obrigatório ao incluir ou editar |
| `repeticao` | Texto livre da repetição. Opcional, até 50 caracteres |
| `obs` | Observação daquele exercício naquele aluno |
| `concluido` | Marcação "Feito" da sessão atual. `0` ou `1` |
| `ordem` | Posição na lista daquele tipo. Menor vem primeiro. Vazio fica depois dos numerados; o desempate é o `id` |

O rótulo na lista é o tipo mais a posição (`A1`, `A2`, …), nessa ordem. Incluir um exercício coloca a linha no fim. Aplicar um treino pronto numera a cópia na ordem do modelo.

Todo aluno tem treinos A, B e C. O D só existe na interface quando `treino_adicional` é verdadeiro. Liberar o D grava a flag; não cria linhas de exercício. Bloquear o D desliga a flag; as linhas do tipo D permanecem.

## Treino pronto (`agrupamento`)

Modelo reutilizável. Não é o treino de um aluno.

| Campo | Uso |
|-------|-----|
| `tipo` | `A`, `B`, `C` ou `D` |
| `nivel` | `1` Iniciante, `2` Intermediario, `3` Avançado |
| `id_exercicio`, `serie`, `repeticao`, `obs` | O que será copiado |
| `ordem` | Posição na lista daquele tipo e nível. Menor vem primeiro. Vazio fica depois dos numerados; o desempate é o `id` |

O rótulo do modelo é o tipo mais a posição (`A1`, `A2`, …), nessa ordem. Incluir um exercício coloca a linha no fim. Reordenar o modelo, ou alterar série, repetição e observação de uma linha, não altera treinos já copiados.

Aplicar um treino pronto substitui os exercícios **daquele tipo** do aluno pelas linhas do modelo (`nivel` + `tipo`), na ordem do modelo. Os outros tipos permanecem. Se o modelo estiver vazio, nada é apagado e a tela mostra erro.

## Treino concluído (`treino_concluido`)

Histórico de sessão, não a lista de exercícios.

| Campo | Uso |
|-------|-----|
| `user_id` | Aluno |
| `tipo` | Tipo concluído |
| `data` | Data e hora |

Regra: no máximo um registro por aluno, por tipo, por dia civil. Concluir de novo no mesmo dia não duplica a linha. Depois de registrar, todos os exercícios daquele tipo do aluno voltam com `concluido = 0`.

A data na ficha aparece em português (`d de F, Y`) e a hora em `H:i`.

## Configuração (`configuracoes`)

Opção da academia, uma linha por chave. Não pertence a um professor.

| Campo | Uso |
|-------|-----|
| `chave` | Identificador único |
| `valor` | Texto gravado |

`alertas.troca.antecedencia_dias` é a antecedência do sininho de troca de treino. Inteiro de 0 a 90. Sem linha gravada, a tela e o sininho usam 7. A regra de quem entra no alerta está na spec de configurações.

`mensalidade.valor` é o valor único da mensalidade de todos os alunos da academia. Número maior que zero, com até duas casas. Sem linha gravada, a tela mostra —. A regra de quem paga está na ficha do aluno.

## Canais de comunicação (`canais_comunicacao`)

Uma linha da academia. Não pertence a um professor. Sem linha gravada, os oito campos estão vazios.

| Campo | Uso |
|-------|-----|
| `whatsapp` | WhatsApp oficial, gravado como `(11) 98888-7777` ou `(11) 3333-4444`. Vazio some na tela do aluno |
| `telefone` | Telefone oficial, na mesma máscara do WhatsApp. Vazio some na tela do aluno |
| `email` | E-mail oficial. Vazio some na tela do aluno |
| `instagram` | URL do Instagram. Vazio some na tela do aluno |
| `facebook` | URL do Facebook. Vazio some na tela do aluno |
| `tiktok` | URL do TikTok. Vazio some na tela do aluno |
| `youtube` | URL do YouTube. Vazio some na tela do aluno |
| `site` | URL do site. Vazio some na tela do aluno |

O professor grava os oito campos na spec de canais. O aluno só consulta os preenchidos.

## Avaliação física — configuração (`avaliacao_fisica_config`)

Uma linha da academia. Não pertence a um professor. Sem linha gravada, a duração é 60 minutos e o intervalo é 0.

| Campo | Uso |
|-------|-----|
| `duracao_minutos` | Duração de cada avaliação. Inteiro de 15 a 180 |
| `intervalo_minutos` | Folga entre o fim de um atendimento e o início do próximo. Inteiro de 0 a 60 |

## Avaliação física — faixa (`avaliacao_fisica_faixas`)

Horário recorrente de um dia da semana. Várias faixas no mesmo dia são permitidas, desde que não se sobreponham.

| Campo | Uso |
|-------|-----|
| `dia_semana` | `1` segunda … `7` domingo |
| `hora_inicio` | Início da faixa, `H:i` |
| `hora_fim` | Fim da faixa, `H:i`. Posterior ao início |

Os horários marcáveis nascem da faixa: o primeiro começa em `hora_inicio`, o seguinte avança duração mais intervalo, e o horário só entra se terminar até `hora_fim`. Sem faixa no dia, não há horário. Horário da grade que se sobrepõe a agendamento `agendado` daquele dia não está livre.

## Avaliação física — bloqueio (`avaliacao_fisica_bloqueios`)

Exceção numa data. `hora_inicio` e `hora_fim` vazios bloqueiam o dia inteiro. Preenchidos, bloqueiam só o trecho que se sobrepõe a um horário daquele dia.

| Campo | Uso |
|-------|-----|
| `data` | Dia civil |
| `hora_inicio` | Início do trecho, ou vazio |
| `hora_fim` | Fim do trecho, ou vazio |
| `motivo` | Texto opcional, até 120 caracteres |

Bloquear data ou horário que já tem agendamento `agendado` é recusado até cancelar ou reagendar.

## Avaliação física — bloqueio semanal (`avaliacao_fisica_bloqueios_semana`)

Trecho que se repete toda semana no mesmo dia. Não é bloqueio de uma data. Horário da grade que se sobrepõe a esse trecho, em qualquer ocorrência daquele dia da semana, fica bloqueado.

| Campo | Uso |
|-------|-----|
| `dia_semana` | `1` segunda … `7` domingo |
| `hora_inicio` | Início do trecho, `H:i` |
| `hora_fim` | Fim do trecho, `H:i`. Posterior ao início |
| `motivo` | Texto opcional, até 120 caracteres |

O trecho precisa se sobrepor a pelo menos uma faixa daquele dia. Incluir o bloqueio é recusado se alguma ocorrência futura ainda `agendado` se sobrepuser ao trecho. Agendamento já feito não é cancelado. Mudar ou remover faixa depois não apaga o bloqueio semanal; o trecho continua valendo onde ainda houver grade.

## Avaliação física — agendamento (`avaliacao_fisica_agendamentos`)

Horário marcado para um aluno. Não guarda o resultado da avaliação.

| Campo | Uso |
|-------|-----|
| `aluno_id` | Aluno |
| `data` | Dia civil |
| `hora_inicio` | Início |
| `hora_fim` | Fim, gravado na hora da marcação |
| `status` | `agendado` ou `cancelado` |
| `marcado_por` | `aluno` ou `professor` |

Um aluno ativo tem no máximo um agendamento `agendado` cujo início ainda não passou. Inativo não agenda. O mesmo `data` e `hora_inicio` não aceita dois `agendado`. Dois `agendado` no mesmo dia não podem ter intervalos que se sobrepõem. Dois horários que só se encostam no limite (fim de um igual ao início do outro) não se sobrepõem. Cancelar grava `cancelado` e libera o horário. Reagendar troca data e hora do mesmo registro. Mudar duração, intervalo ou faixa não cancela agendamento já feito. O dia e a hora seguem o fuso da aplicação.

## Alteração de treino (`treino_alteracao`)

O que o professor fez no treino de um aluno. Não é a lista atual nem o histórico de conclusão.

| Campo | Uso |
|-------|-----|
| `id_aluno` | Aluno |
| `id_professor` | Quem alterou. Fica vazio se esse usuário deixar de existir |
| `professor` | Nome gravado na hora |
| `acao` | `incluiu`, `removeu`, `alterou`, `ordenou`, `aplicou` ou `datas` |
| `tipo` | `A`, `B`, `C` ou `D`. Vazio na alteração de datas |
| `descricao` | Texto congelado: exercício, série, repetição, observação, treino pronto ou datas do plano |
| `created_at` | Data e hora |

Entra uma linha ao incluir exercício, remover uma linha, mudar série, repetição ou observação, mudar a ordem de exibição, aplicar um treino pronto, ou mudar `data_inicio` ou `data_troca`. Gravar a mesma série, a mesma repetição e a mesma observação não cria linha. Soltar o exercício na mesma posição não cria linha. Gravar as mesmas datas não cria linha. Modelo vazio não cria linha. A descrição das datas usa `d/m/Y`, e vazio aparece como —. A ficha do professor lista da mais recente para a mais antiga. A home do aluno não recebe essa lista. A data segue `d de F, Y` e a hora `H:i`.
