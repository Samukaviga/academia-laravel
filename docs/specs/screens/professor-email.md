# Enviar e-mail

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-EMAIL
status: accepted
papel: professor
rotas:
  - GET /enviarEmail
  - POST /enviarEmail
pagina: Professor/EnviarEmail
```

## Propósito

O professor escreve uma mensagem, anexa uma imagem e vê a prévia do e-mail. Nesta versão a ação não dispara envio.

## Campos

| Campo | Regra |
|-------|--------|
| Mensagem | Texto livre. Corpo da prévia |
| Imagem | Opcional. `jpeg`, `png` ou `jpg`, gravada em `assets/email` quando enviada |

O assunto da prévia é "Academia FocusFit". O nome exibido no corpo da prévia é fixo até existir spec de destinatários.

`POST` responde com a renderização do `Mailable`, não com redirect de sucesso.

## Aceite

- [ ] Enviar abre a prévia com a mensagem digitada
- [ ] Sem imagem, a prévia ainda abre
- [ ] Nenhum e-mail sai da caixa neste fluxo
- [ ] Aluno não acessa a rota
