# Alterar senha

```yaml
id: SPEC-ACAD-SCREEN-ALTERAR-SENHA
status: accepted
papel: autenticado
rotas:
  - GET /alterarSenha
  - POST /alterarSenha
pagina: Auth/AlterarSenha
```

## Propósito

Trocar a senha de quem está logado, conferindo a senha atual.

## Campos

| Campo | Regra |
|-------|--------|
| Senha atual | Obrigatória e igual à senha gravada |
| Senha nova | Obrigatória, mínimo 4 caracteres |
| Confirmação | Igual à senha nova |

Erros voltam no formulário: senha atual incorreta, ou senha nova diferente da confirmação. Sucesso: "Senha alterada com sucesso!".

## Aceite

- [ ] Senha atual errada não altera o hash
- [ ] Confirmação diferente não altera o hash
- [ ] Senha nova válida passa a valer no próximo login
