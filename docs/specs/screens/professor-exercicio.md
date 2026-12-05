# Catálogo de exercícios

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-EXERCICIO
status: accepted
papel: professor
rotas:
  - GET /professor/exercicio
  - POST /professor/exercicio/adicionar
pagina: Professor/Exercicio
```

## Propósito

Incluir um exercício novo no catálogo, com grupo muscular, nome e GIF.

## Campos

| Campo | Regra |
|-------|--------|
| Agrupamento | Obrigatório. Um dos grupos do cadastro, inclusive Antebraço |
| Nome | Obrigatório |
| Imagem | Obrigatória. Arquivo gravado em `assets/gifs` no disco `public` |

Sucesso permanece na tela: "Exercicio {nome} adicionado". O exercício passa a aparecer no select do treino do aluno quando o agrupamento correspondente é escolhido.

## Aceite

- [ ] Sem imagem o formulário não grava
- [ ] O GIF novo abre na ficha do exercício depois que ele entra num treino
- [ ] Aluno não acessa esta rota
