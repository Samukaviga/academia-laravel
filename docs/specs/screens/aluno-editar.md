# Editar ficha do aluno

```yaml
id: SPEC-ACAD-SCREEN-ALUNO-EDITAR
status: accepted
papel: aluno
rotas:
  - GET /alunos/{id}/editar
  - PUT /alunos/{id}/atualizar
pagina: Aluno/Edit
```

## Propósito

O aluno atualiza nome, data de nascimento, saúde/medicamento e objetivo.

Na home (`GET /alunos`), o botão Editar abre esses campos num diálogo. A rota `GET /alunos/{id}/editar` continua mostrando o mesmo formulário em página.

## Campos

| Campo | Grava |
|-------|--------|
| Nome | `name` |
| Nascimento | `data_nascimento`. Vazio grava `null` |
| Saúde / medicamento | `saude_medicamento` |
| Objetivo | `objetivo` |

Início, troca, plano, categoria, assinatura, dia de vencimento e pagamento não entram neste formulário. O professor altera essas datas, o plano, a categoria, a assinatura, o dia de vencimento, o pagamento, e também nome, nascimento, saúde e objetivo, na ficha do aluno.

Sucesso permanece na tela que enviou o formulário: "Seus dados foram atualizados com sucesso!". Na home, o diálogo fecha.

## Regras

- `{id}` é o aluno logado. Outro id responde 403.

## Aceite

- [ ] Salvar reflete os quatro campos na home do aluno
- [ ] Nascimento vazio volta a aparecer como "—"
- [ ] Data de início e data de troca não mudam por esta tela
- [x] Categoria e assinatura não mudam por esta tela
- [x] Dia de vencimento e pagamento não mudam por esta tela
