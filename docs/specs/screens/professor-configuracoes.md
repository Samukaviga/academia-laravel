# Configurações

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-CONFIGURACOES
status: accepted
papel: professor
rotas:
  - GET /professor/configuracoes
  - PUT /professor/configuracoes/alertas
  - POST /professor/configuracoes/planos
  - PUT /professor/configuracoes/planos/{id}
  - PUT /professor/configuracoes/planos/{id}/padrao
  - DELETE /professor/configuracoes/planos/{id}
  - POST /professor/configuracoes/assinaturas
  - PUT /professor/configuracoes/assinaturas/{id}
  - DELETE /professor/configuracoes/assinaturas/{id}
  - PUT /professor/configuracoes/mensalidade
  - POST /professor/notificacoes/{id}/limpar
  - POST /professor/notificacoes/limpar
pagina: Professor/Configuracoes
```

## Propósito

Tela do professor para opções da academia. As seções são Alertas, Planos, Assinaturas e Mensalidade, em abas na mesma página. A aba escolhida permanece nesta sessão do navegador. Um erro de validação abre a seção do campo. Seções novas entram nesta mesma página.

## Quem acessa

Professor (`tipo_usuario = 1`), no middleware `teste`. Aluno autenticado recebe "Acesso negado." e vai para `/alunos`.

## Alertas

Um campo: **Avisar com quantos dias de antecedência**.

| Regra | Valor |
|-------|--------|
| Tipo | inteiro |
| Mínimo | 0 |
| Máximo | 90 |
| Sem registro gravado | 7 |

`0` avisa no dia da troca e quem já passou da data. Um número maior também avisa quem troca dentro dessa quantidade de dias, inclusive o último dia. A gravação fica em `configuracoes`, chave `alertas.troca.antecedencia_dias`.

`PUT /professor/configuracoes/alertas` exige o campo. Fora do intervalo a página mostra o erro e não grava. Sucesso volta para `GET /professor/configuracoes` com "Antecedência dos alertas atualizada."

## Planos

Lista os planos da academia. Cada linha mostra o nome, a quantidade de alunos vinculados (ativos e inativos), o selo Padrão quando `padrao` está ligado, e as ações Editar, Tornar padrão e Excluir. O plano padrão não mostra Tornar padrão.

Incluir e renomear abrem um diálogo pedindo o nome. Incluir grava um plano sem a marca de padrão e sem alunos. Renomear grava o novo nome e mantém a marca e os vínculos. O nome é obrigatório, único sem distinguir maiúsculas, e tem no máximo 50 caracteres. Nome vazio ou repetido mostra o erro no diálogo e não grava.

Tornar padrão liga `padrao` nesse plano e desliga nos demais. Sucesso: "Plano padrão atualizado." Incluir: "Plano incluído." Renomear: "Plano atualizado."

Excluir pede confirmação. O plano padrão responde "O plano padrão não pode ser excluído." Plano com algum aluno vinculado responde "Este plano ainda está vinculado a alunos." Nos dois casos nada é apagado. Plano sem marca e sem alunos é apagado. Sucesso: "Plano excluído."

Aluno autenticado nas quatro rotas recebe "Acesso negado." e vai para `/alunos`.

## Assinaturas

Lista as assinaturas da academia. Cada linha mostra o nome, a quantidade de alunos vinculados (ativos e inativos) e as ações Editar e Excluir. Não há marca de padrão: o aluno novo entra como Academia, fora deste catálogo.

Incluir e renomear abrem um diálogo pedindo o nome. Incluir grava uma assinatura sem alunos. Renomear grava o novo nome e mantém os vínculos. O nome é obrigatório, único sem distinguir maiúsculas, e tem no máximo 50 caracteres. Nome vazio ou repetido mostra o erro no diálogo e não grava.

Incluir: "Assinatura incluída." Renomear: "Assinatura atualizada."

Excluir pede confirmação. Assinatura com algum aluno vinculado responde "Esta assinatura ainda está vinculada a alunos." e nada é apagado. Assinatura sem alunos é apagada. Sucesso: "Assinatura excluída."

A migração deixa **Wellhub** e **TotalPass** nesta lista.

Aluno autenticado nas três rotas recebe "Acesso negado." e vai para `/alunos`.

## Mensalidade

Um campo: **Valor da mensalidade**. Vale para todos os alunos da academia. Assinante não usa esse valor.

| Regra | Valor |
|-------|--------|
| Tipo | número maior que zero |
| Casas | até duas |
| Sem registro gravado | a tela mostra vazio |

`PUT /professor/configuracoes/mensalidade` exige o campo. Vazio, zero ou negativo a página mostra o erro e não grava. Sucesso volta para `GET /professor/configuracoes` com "Mensalidade atualizada."

Aluno autenticado nessa rota recebe "Acesso negado." e vai para `/alunos`.

## Sininho

O servidor calcula a lista de troca a cada página do professor e envia em `alertasTroca`. A lista de mensalidade atrasada vai em `alertasMensalidade`. A lista de avaliação física futura vai em `alertasAvaliacao`, conforme a spec da avaliação física do professor. O aluno recebe as três listas vazias. O sino do aluno mostra o agendamento futuro de avaliação física e a mensalidade atrasada, conforme a spec da home do aluno. Não há registro permanente de leitura: o item sai de vez quando o aluno deixa de cumprir a regra.

O painel do professor separa os avisos em três seções, nesta ordem: **Troca de treino**, **Avaliação física** e **Mensalidade**. Seção sem item não aparece. Sem nenhum aviso, o painel mostra "Nenhuma notificação."

Nesta sessão o professor pode tirar um item de troca ou limpar a lista de troca inteira sem recarregar a página. O painel pede JSON: as duas rotas respondem 204 e o sino tira o item na hora. Um POST comum continua voltando para a página anterior. `POST /professor/notificacoes/{id}/limpar` esconde aquele aluno da troca; o `{id}` precisa estar na lista calculada, senão a rota responde 404. `POST /professor/notificacoes/limpar` esconde todos os itens de troca visíveis agora. Quem entrar na janela depois continua aparecendo. Os ids ficam só na sessão. Sair invalida a sessão; o próximo login mostra de novo quem ainda cumpre a regra. Aluno autenticado nas duas rotas recebe "Acesso negado." e vai para `/alunos`. A mensalidade atrasada e a avaliação física não entram nesse limpar.

Entra na troca aluno ativo (`ativo = 1`) com `data_troca` preenchida e menor ou igual a hoje mais a antecedência. Aluno sem data, inativo ou com troca depois da janela não entra. Professor não entra. O dia segue o fuso da aplicação.

| Situação | Rótulo |
|----------|--------|
| Data anterior a hoje | Atrasado |
| Data igual a hoje | Troca hoje |
| Data posterior, dentro da antecedência | Em 1 dia, ou Em N dias |

Ordem da troca: data de troca da mais antiga para a mais recente; no mesmo dia, nome. Cada item mostra nome, data (`d/m/Y`) e rótulo, e abre `GET /professor/{id}/aluno`. Ao lado de cada item há a ação de remover só aquele. Com a lista de troca visível não vazia, a seção **Troca de treino** oferece **Limpar tudo**.

Entra na mensalidade o aluno com mensalidade atrasada, conforme o domínio. Cada item mostra nome, vencimento (`d/m/Y`) e o rótulo **Atrasada**, e abre `GET /professor/{id}/aluno`. O item não tem limpar: some quando a regra deixa de valer. Ordem: vencimento do mais antigo para o mais recente; no mesmo dia, nome. O sino mostra a quantidade dos itens de troca ainda visíveis, mais os de avaliação física, mais os de mensalidade.

A lista de alunos e o filtro Precisa trocar / Em dia não usam esta antecedência.

## Aceite

- [x] Professor abre a tela e vê 7 quando nada foi gravado
- [x] Salvar grava um inteiro de 0 a 90 e recusa o que estiver fora
- [x] Aluno autenticado recebe "Acesso negado." e vai para `/alunos`
- [x] O sino do professor lista ativo atrasado, de hoje e dentro da antecedência, nessa ordem de data
- [x] Sem data, inativo e data além da antecedência ficam de fora
- [x] O aluno recebe `alertasTroca` vazia
- [x] O sino do professor lista o aluno com mensalidade atrasada e abre a ficha
- [x] No dia do vencimento, mês pago, assinante, inativo e sem dia ficam de fora da mensalidade
- [x] Marcar pago tira o aluno da lista de mensalidade
- [x] O aluno recebe `alertasMensalidade` vazia
- [x] Remover um item esconde só aquele aluno nas páginas seguintes da mesma sessão
- [x] Limpar tudo esvazia a lista de troca nesta sessão
- [x] O sino do professor separa Troca de treino, Avaliação física e Mensalidade; seção vazia some
- [x] O aluno recebe `alertasAvaliacao` vazia
- [x] Sair e entrar de novo mostra de novo quem ainda está na janela
- [x] Aluno autenticado nas rotas de limpar recebe "Acesso negado." e vai para `/alunos`
- [x] A tela lista Básico como padrão, com os alunos vinculados, e Pro sem alunos
- [x] Incluir e renomear gravam o nome e recusam vazio ou repetido
- [x] Tornar padrão deixa só um plano com a marca
- [x] Excluir recusa o plano padrão e o plano com alunos, e apaga o plano livre
- [x] Aluno autenticado nas rotas de planos recebe "Acesso negado." e vai para `/alunos`
- [x] A tela lista Wellhub e TotalPass, com os alunos vinculados
- [x] Incluir e renomear assinatura gravam o nome e recusam vazio ou repetido
- [x] Excluir recusa a assinatura com alunos e apaga a assinatura livre
- [x] Aluno autenticado nas rotas de assinaturas recebe "Acesso negado." e vai para `/alunos`
- [x] Salvar grava o valor da mensalidade e recusa vazio ou zero
- [x] Aluno autenticado na rota de mensalidade recebe "Acesso negado." e vai para `/alunos`
