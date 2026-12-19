# Autenticação

```yaml
id: SPEC-ACAD-SCREEN-AUTH
status: accepted
papel: convidado
rotas:
  - GET|POST /login
  - GET|POST /register
  - GET|POST /forgot-password
  - GET|POST /reset-password
  - POST /logout
```

## Propósito

Entrar, criar conta, recuperar senha e sair. O cadastro cria aluno (`tipo_usuario` padrão `0`), grava o plano padrão e grava `categoria = academia`, sem assinatura, sem dia de vencimento e sem pagamento.

## Depois do login

`GET /` manda o professor para `/professor` e o aluno para `/alunos`.

O login mostra o aviso de instalação do PWA enquanto o app não está em standalone, conforme [pwa](../pwa.md).

## Aceite

- [ ] Convidado em `/` cai em `/login`
- [ ] Aluno autenticado não abre `/professor`
- [ ] Sair encerra a sessão e volta ao login
