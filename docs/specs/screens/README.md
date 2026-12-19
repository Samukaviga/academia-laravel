# Telas

Uma spec por fluxo. Status `accepted` descreve o contrato. Desvio do código está em [lacunas](../lacunas.md).

| Spec | Papel | Rota principal |
|------|-------|----------------|
| [auth](./auth.md) | convidado | `/login` |
| [aluno-inicio](./aluno-inicio.md) | aluno | `GET /alunos` |
| [aluno-avaliacao-fisica](./aluno-avaliacao-fisica.md) | aluno | `GET /alunos/avaliacao-fisica` |
| [aluno-canais](./aluno-canais.md) | aluno | `GET /alunos/canais` |
| [aluno-treino](./aluno-treino.md) | aluno | `GET /aluno/{id}/treino/{tipo}` |
| [aluno-editar](./aluno-editar.md) | aluno | `GET /alunos/{id}/editar` |
| [alterar-senha](./alterar-senha.md) | autenticado | `GET /alterarSenha` |
| [professor-dashboard](./professor-dashboard.md) | professor | `GET /professor` |
| [professor-alunos](./professor-alunos.md) | professor | `GET /professor/alunos` |
| [professor-ficha](./professor-ficha.md) | professor | `GET /professor/{id}/aluno` |
| [professor-treino](./professor-treino.md) | professor | `GET /professor/{id}/aluno/treino/{tipo}` |
| [professor-exercicio](./professor-exercicio.md) | professor | `GET /professor/exercicio` |
| [professor-agrupamentos](./professor-agrupamentos.md) | professor | `GET /professor/agrupamentos` |
| [professor-avaliacao-fisica](./professor-avaliacao-fisica.md) | professor | `GET /professor/avaliacao-fisica` |
| [professor-canais](./professor-canais.md) | professor | `GET /professor/canais` |
| [professor-configuracoes](./professor-configuracoes.md) | professor | `GET /professor/configuracoes` |

Instalação no celular, cache e tela sem conexão: [pwa](../pwa.md). Avisos do sino no celular: [push](../push.md).
