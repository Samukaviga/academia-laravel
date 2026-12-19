# Lista de alunos

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-ALUNOS
status: accepted
papel: professor
rotas:
  - GET /professor/alunos
  - POST /professor/pesquisar
  - DELETE /professor/aluno/excluir/{id}
  - POST /professor/aluno/reativar/{id}
pagina: Professor/Index
```

## Propósito

Ver os alunos da academia, filtrar por nome, situação, status da troca, plano, categoria e pagamento, abrir a ficha ou inativar um aluno.

## Lista

Só usuários com `tipo_usuario = 0`, ativos e inativos, do mais recente para o mais antigo, 10 por página. Cada linha tem o nome, o plano, a categoria, o dia de vencimento, o pagamento do mês, a data de troca (`users.data_troca`, `d/m/Y` ou —), a situação (`ativo`), o status da troca, um link para a ficha e a ação da situação. O plano é o nome vinculado. Sem plano, a linha mostra —. A categoria é **Academia**, ou o nome da assinatura. Aluno da academia mostra o dia de vencimento, ou —, e **Pago** ou **Devendo**. Assinante mostra — no vencimento e no pagamento.

**Precisa trocar** quando `data_troca` está vazia, é hoje ou é anterior. **Em dia** quando `data_troca` é posterior a hoje. O servidor calcula o status; a página só exibe.

**Ativo** é `users.ativo = 1`. **Inativo** é `users.ativo = 0`. Quem já existia na migração entra como ativo.

## Filtro

`GET /professor/alunos` aceita `nome`, `situacao`, `troca`, `plano`, `categoria` e `pagamento`.

| `situacao` | Lista |
|------------|--------|
| vazio ou `todos` | Ativos e inativos |
| `ativos` | Só `ativo = 1` |
| `inativos` | Só `ativo = 0` |

| `troca` | Lista |
|---------|--------|
| vazio ou `todos` | Precisa trocar e em dia |
| `precisa` | `data_troca` vazia, hoje ou anterior |
| `em_dia` | `data_troca` posterior a hoje |

| `plano` | Lista |
|----------|--------|
| vazio, `todos` ou id inexistente | Qualquer plano, inclusive sem plano |
| id de um plano | Só alunos com esse `plano_id` |
| `sem` | Só alunos com `plano_id` vazio |

| `categoria` | Lista |
|-------------|--------|
| vazio, `todos` ou valor inexistente | Qualquer categoria |
| `academia` | Só alunos com `categoria = academia` |
| `assinantes` | Só alunos com `categoria = assinante` |
| id de uma assinatura | Só alunos com esse `assinatura_id` |

| `pagamento` | Lista |
|-------------|--------|
| vazio, `todos` ou valor inexistente | Qualquer pagamento |
| `pago` | Só alunos da academia com o mês atual pago |
| `devendo` | Só alunos da academia com o mês atual em aberto |

As opções do select de plano vêm de `planos`, em ordem de nome, mais **Sem plano**. As opções do select de categoria são **Academia**, **Assinantes** e cada assinatura, em ordem de nome. As opções do select de pagamento são **Pago** e **Devendo**. `nome` casa com `LIKE`. A digitação dispara a busca sozinha. Trocar a situação, o status, o plano, a categoria ou o pagamento também. A busca é parcial e assíncrona: só a lista é trocada, a página não recarrega. Não há botão Filtrar. **Limpar** volta para `GET /professor/alunos` sem query. A paginação conserva `nome`, `situacao`, `troca`, `plano`, `categoria` e `pagamento` e também troca só a lista.

`POST /professor/pesquisar` redireciona para esse `GET`, com os mesmos parâmetros.

**Inativar** abre um diálogo na página, com o nome do aluno. Cancelar fecha sem gravar. Confirmar segue na rota `DELETE /professor/aluno/excluir/{id}`, mas não apaga o usuário nem os treinos: grava `ativo = 0`. Sucesso volta à mesma lista: "Aluno inativado com sucesso". Professor passado nessa rota responde 404.

**Reativar** abre o mesmo diálogo. `POST /professor/aluno/reativar/{id}` grava `ativo = 1`. Sucesso volta à mesma lista: "Aluno reativado com sucesso". O botão só aparece no aluno inativo.

## Contadores

Acima do filtro, três números de todos os alunos, sem aplicar nome, situação, status, plano, categoria nem pagamento:

| Cartão | Conta |
|--------|--------|
| Total | Todos os alunos |
| Alunos ativos | `ativo = 1` |
| Inativos | `ativo = 0` |

## Layout

Ordem: cabeçalho, contadores, filtro, lista. No celular os contadores ficam um por linha, o filtro empilha nome, situação, status, plano, categoria e pagamento e a lista vira cartão. A partir da largura `md`, a lista é tabela. A partir de `xl`, os filtros ficam na mesma linha, com quebra se precisar. Na paginação do celular ficam a página atual, Anterior e Próxima.

## Aceite

- [ ] Professor não aparece na lista
- [x] Filtro de nome e de situação encontra a lista certa, a paginação conserva a query e a busca dispara sem o botão Filtrar
- [x] Status da troca segue `data_troca` e o filtro `troca` restringe a lista
- [x] Inativar grava `ativo = 0`, o aluno continua na lista e os treinos permanecem
- [ ] Aluno autenticado recebe "Acesso negado." e vai para `/alunos`
- [x] Total, ativos e inativos seguem a coluna `ativo` e não mudam ao filtrar o nome
- [x] No celular a lista aparece em cartões e os três contadores empilham
- [x] Cada linha mostra o plano do aluno
- [x] O filtro `plano` restringe a lista ao plano escolhido, ou a quem está sem plano, e a paginação conserva a query
- [x] Cada linha mostra a categoria do aluno
- [x] O filtro `categoria` restringe a lista a Academia, a todos os assinantes ou a uma assinatura, e a paginação conserva a query
- [x] Cada linha mostra vencimento e pagamento do aluno da academia, e — no assinante
- [x] O filtro `pagamento` restringe a lista a Pago ou Devendo entre alunos da academia, e a paginação conserva a query
