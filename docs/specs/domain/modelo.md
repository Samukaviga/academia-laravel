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
| `treino_adicional` | `0` ou `1`. Liga o treino D |
| `ativo` | `1` aluno em atividade, `0` inativo. Padrão `1`. Vale para o aluno; o professor não usa essa flag na lista |

Inativar o aluno grava `ativo = 0`. O usuário e os treinos permanecem.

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
| `serie` | Texto livre (séries e repetições) |
| `obs` | Observação daquele exercício naquele aluno |
| `concluido` | Marcação "Feito" da sessão atual. `0` ou `1` |

O rótulo na lista é o tipo mais a posição (`A1`, `A2`, …), pela ordem em que as linhas voltam da consulta.

Todo aluno tem treinos A, B e C. O D só existe na interface quando `treino_adicional` é verdadeiro. Liberar o D grava a flag; não cria linhas de exercício.

## Treino pronto (`agrupamento`)

Modelo reutilizável. Não é o treino de um aluno.

| Campo | Uso |
|-------|-----|
| `tipo` | `A`, `B` ou `C` |
| `nivel` | `1` Iniciante, `2` Intermediario, `3` Avançado |
| `id_exercicio`, `serie`, `obs` | O que será copiado |

Aplicar um treino pronto substitui os exercícios **daquele tipo** do aluno pelas linhas do modelo (`nivel` + `tipo`). Os outros tipos permanecem. Se o modelo estiver vazio, nada é apagado e a tela mostra erro.

## Treino concluído (`treino_concluido`)

Histórico de sessão, não a lista de exercícios.

| Campo | Uso |
|-------|-----|
| `user_id` | Aluno |
| `tipo` | Tipo concluído |
| `data` | Data e hora |

Regra: no máximo um registro por aluno, por tipo, por dia civil. Concluir de novo no mesmo dia não duplica a linha. Depois de registrar, todos os exercícios daquele tipo do aluno voltam com `concluido = 0`.

A data na ficha aparece em português (`d de F, Y`) e a hora em `H:i`.
