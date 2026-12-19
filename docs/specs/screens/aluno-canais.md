# Canais (aluno)

```yaml
id: SPEC-ACAD-SCREEN-ALUNO-CANAIS
status: accepted
papel: aluno
rotas:
  - GET /alunos/canais
pagina: Aluno/Canais
```

## Propósito

O aluno abre os canais oficiais de comunicação e as redes sociais da academia. A tela só consulta: o aluno não altera canal.

## Quem acessa

Aluno autenticado (`tipo_usuario = 0`), ativo ou inativo. Professor autenticado vai para `/professor`. O menu chama esta tela de **Canais**. Convidado vai para o login.

## Página

`GET /alunos/canais` lista só os canais preenchidos, nesta ordem: WhatsApp, telefone, e-mail, Instagram, Facebook, TikTok, YouTube e site. Cada item mostra o rótulo e o valor gravado e abre o canal.

| Canal | Abre |
|-------|------|
| WhatsApp | `https://wa.me/` com os dígitos. Com 10 ou 11 dígitos, o link prefixa `55` |
| Telefone | `tel:` com os dígitos |
| E-mail | `mailto:` |
| Instagram, Facebook, TikTok, YouTube e site | A URL gravada, em nova aba |

Campo vazio não aparece. Sem nenhum canal preenchido: "Nenhum canal disponível no momento."

## Aceite

- [x] Aluno vê só os canais preenchidos, com o valor gravado
- [x] WhatsApp, telefone, e-mail e redes abrem o link correspondente
- [x] Sem canal gravado, a tela mostra "Nenhum canal disponível no momento."
- [x] Aluno inativo vê os canais
- [x] Professor autenticado vai para `/professor`
