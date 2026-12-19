# Canais (professor)

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-CANAIS
status: accepted
papel: professor
rotas:
  - GET /professor/canais
  - PUT /professor/canais
pagina: Professor/Canais
```

## Propósito

O professor define os canais oficiais de comunicação e as redes sociais da academia. A tela grava um conjunto único: WhatsApp, telefone, e-mail, Instagram, Facebook, TikTok, YouTube e site. Não há lista livre nem canal por professor.

## Quem acessa

Professor (`tipo_usuario = 1`), no middleware `teste`. Aluno autenticado recebe "Acesso negado." e vai para `/alunos`. O menu chama esta tela de **Canais**.

## Página

`GET /professor/canais` mostra os oito campos, agrupados em **Contato** e **Redes sociais**. Sem linha gravada, os campos vêm vazios. Campo vazio é permitido: o aluno não vê esse canal.

| Grupo | Campo | Regra quando preenchido |
|-------|-------|-------------------------|
| Contato | WhatsApp | Máscara brasileira. 10 dígitos viram `(11) 3333-4444`. 11 dígitos viram `(11) 98888-7777` |
| Contato | Telefone | Mesma máscara do WhatsApp |
| Contato | E-mail | Formato de e-mail, até 255 caracteres |
| Redes sociais | Instagram | URL `http` ou `https`, até 255 caracteres |
| Redes sociais | Facebook | Mesma regra do Instagram |
| Redes sociais | TikTok | Mesma regra do Instagram |
| Redes sociais | YouTube | Mesma regra do Instagram |
| Redes sociais | Site | Mesma regra do Instagram |

Ao digitar ou colar WhatsApp e telefone, a máscara entra na hora. Dígito a mais é ignorado. Número colado com `55` na frente e 12 ou 13 dígitos perde o `55` e entra na mesma máscara. Campo vazio continua vazio.

`PUT /professor/canais` grava os oito campos na linha da academia. WhatsApp e telefone ficam gravados já mascarados. Espaço nas pontas dos outros campos é removido. Campo vazio grava vazio. Número incompleto, e-mail inválido ou URL inválida mostram o erro no campo e não gravam nenhum canal. Sucesso volta para `GET /professor/canais` com "Canais atualizados."

A gravação fica em `canais_comunicacao`, conforme o domínio.

Aluno autenticado nas duas rotas recebe "Acesso negado." e vai para `/alunos`.

## Aceite

- [x] Professor abre a tela e vê os oito campos vazios quando nada foi gravado
- [x] Salvar grava os canais válidos e recusa e-mail ou URL inválidos
- [x] WhatsApp e telefone gravam a máscara `(11) 98888-7777` ou `(11) 3333-4444`
- [x] Campo vazio é aceito e apaga o canal
- [x] Aluno autenticado recebe "Acesso negado." e vai para `/alunos`
- [x] O cartão Canais do Dashboard abre esta tela
