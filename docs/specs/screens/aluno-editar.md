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

## Campos

| Campo | Grava |
|-------|--------|
| Nome | `name` |
| Nascimento | `data_nascimento`. Vazio grava `null` |
| Saúde / medicamento | `saude_medicamento` |
| Objetivo | `objetivo` |

Início, troca e plano não entram neste formulário. O professor altera essas datas, o plano, e também nome, nascimento, saúde e objetivo, na ficha do aluno.

Sucesso permanece na mesma tela: "Seus dados foram atualizados com sucesso!".

## Regras

- `{id}` é o aluno logado. Outro id responde 403.

## Aceite

- [ ] Salvar reflete os quatro campos na home do aluno
- [ ] Nascimento vazio volta a aparecer como "—"
- [ ] Data de início e data de troca não mudam por esta tela
