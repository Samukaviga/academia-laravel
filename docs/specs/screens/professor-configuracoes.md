# Configurações

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-CONFIGURACOES
status: accepted
papel: professor
rotas:
  - GET /professor/configuracoes
  - PUT /professor/configuracoes/alertas
pagina: Professor/Configuracoes
```

## Propósito

Tela do professor para opções da academia. Nesta entrega a única seção é Alertas: a antecedência com que o sininho avisa a troca de treino. Seções novas entram nesta mesma página.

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

## Sininho

O servidor calcula a lista a cada página do professor e envia em `alertasTroca`. O aluno recebe lista vazia. Não há registro de leitura: o item sai quando o aluno deixa de cumprir a regra.

Entra aluno ativo (`ativo = 1`) com `data_troca` preenchida e menor ou igual a hoje mais a antecedência. Aluno sem data, inativo ou com troca depois da janela não entra. Professor não entra. O dia segue o fuso da aplicação.

| Situação | Rótulo |
|----------|--------|
| Data anterior a hoje | Atrasado |
| Data igual a hoje | Troca hoje |
| Data posterior, dentro da antecedência | Em 1 dia, ou Em N dias |

Ordem: data de troca da mais antiga para a mais recente; no mesmo dia, nome. Cada item mostra nome, data (`d/m/Y`) e rótulo, e abre `GET /professor/{id}/aluno`. O sino mostra a quantidade quando a lista não está vazia.

A lista de alunos e o filtro Precisa trocar / Em dia não usam esta antecedência.

## Aceite

- [x] Professor abre a tela e vê 7 quando nada foi gravado
- [x] Salvar grava um inteiro de 0 a 90 e recusa o que estiver fora
- [x] Aluno autenticado recebe "Acesso negado." e vai para `/alunos`
- [x] O sino do professor lista ativo atrasado, de hoje e dentro da antecedência, nessa ordem de data
- [x] Sem data, inativo e data além da antecedência ficam de fora
- [x] O sino do aluno permanece vazio
