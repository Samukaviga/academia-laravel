# Catálogo de exercícios

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-EXERCICIO
status: accepted
papel: professor
rotas:
  - GET /professor/exercicio
  - POST /professor/exercicio/adicionar
  - POST /professor/exercicio/{id}
  - DELETE /professor/exercicio/{id}
  - POST /professor/exercicio/{id}/reativar
pagina: Professor/Exercicio
```

## Propósito

Ver o catálogo, filtrar, incluir, editar ou desativar um exercício. O menu do professor chama esta tela de Exercícios.

## Lista

Todos os exercícios, ativos e inativos, em ordem de nome, 10 por página. Cada linha tem o GIF, o nome, o agrupamento, a situação (`ativo`), editar e a ação da situação.

**Ativo** é `exercicio.ativo = 1`. **Inativo** é `exercicio.ativo = 0`. Quem já existia na migração entra como ativo.

Desativar não apaga o exercício, o GIF nem as linhas de treino que já apontam para ele. O select de incluir exercício no treino do aluno e no treino pronto só lista `ativo = 1`.

## Filtro

`GET /professor/exercicio` aceita `nome`, `agrupamento` e `situacao`.

| `situacao` | Lista |
|------------|--------|
| vazio ou `todos` | Ativos e inativos |
| `ativos` | Só `ativo = 1` |
| `inativos` | Só `ativo = 0` |

`nome` casa com `LIKE`. `agrupamento` é igualdade com um grupo do cadastro; valor fora da lista é ignorado. A digitação do nome dispara a busca sozinha. Trocar agrupamento ou situação também. A busca é parcial e assíncrona: só a lista é trocada. Não há botão Filtrar. **Limpar** volta para `GET /professor/exercicio` sem query. A paginação conserva os três parâmetros e também troca só a lista.

## Contadores

Acima do filtro, três números de todo o catálogo, sem aplicar nome, agrupamento nem situação:

| Cartão | Conta |
|--------|--------|
| Total | Todos os exercícios |
| Ativos | `ativo = 1` |
| Inativos | `ativo = 0` |

## Criar e editar

O botão **Novo exercício**, no canto superior direito, abre o formulário na própria página. **Editar** abre o mesmo formulário preenchido.

| Campo | Criar | Editar |
|-------|--------|--------|
| Agrupamento | Obrigatório. Um dos grupos do cadastro, inclusive Antebraço | Igual |
| Nome | Obrigatório, até 50 caracteres | Igual |
| Imagem | Obrigatória. GIF gravado em `assets/gifs` no disco `public` | Opcional. Sem arquivo novo, o GIF atual permanece |

Sucesso ao criar: "Exercicio {nome} adicionado". Sucesso ao editar: "Exercício {nome} atualizado". A tela continua em `/professor/exercicio`.

## Desativar e reativar

**Desativar** abre um diálogo com o nome. Cancelar fecha sem gravar. Confirmar segue em `DELETE /professor/exercicio/{id}` e grava `ativo = 0`. Sucesso: "Exercício desativado com sucesso".

**Reativar** abre o mesmo diálogo. `POST /professor/exercicio/{id}/reativar` grava `ativo = 1`. Sucesso: "Exercício reativado com sucesso". O botão só aparece no exercício inativo.

## Layout

Ordem: cabeçalho com o botão à direita, contadores, filtro, lista. No celular os contadores ficam um por linha, o filtro empilha os campos e a lista vira cartão. A partir da largura `md`, a lista é tabela. Na paginação do celular ficam a página atual, Anterior e Próxima.

## Aceite

- [ ] Sem imagem o formulário de criar não grava
- [ ] O GIF novo abre na ficha do exercício depois que ele entra num treino
- [ ] Aluno não acessa esta rota
- [ ] Filtro de nome, agrupamento e situação encontra a lista certa e a busca dispara sem o botão Filtrar
- [ ] Desativar grava `ativo = 0`, o exercício continua na lista e os treinos já montados permanecem
- [ ] Exercício inativo não entra no select de inclusão do treino
- [ ] Total, ativos e inativos não mudam ao filtrar
- [ ] No celular a lista aparece em cartões e os três contadores empilham
