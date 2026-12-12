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

Entrar, criar conta, recuperar senha e sair. O cadastro cria aluno (`tipo_usuario` padrão `0`) e grava o plano padrão.

## Depois do login

`GET /` manda o professor para `/professor` e o aluno para `/alunos`.

## Aceite

- [ ] Convidado em `/` cai em `/login`
- [ ] Aluno autenticado não abre `/professor`
- [ ] Sair encerra a sessão e volta ao login
