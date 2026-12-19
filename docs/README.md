# Academia — documentação

Contrato do produto (Laravel + Inertia). A interface não inventa regra: o que a tela pode fazer está nas specs abaixo.

## Comece aqui

| Documento | Propósito |
|-----------|-----------|
| [SDD.md](./SDD.md) | Como uma mudança entra no projeto |
| [specs/architecture/visao-geral.md](./specs/architecture/visao-geral.md) | Papéis, rotas e camadas |
| [specs/pwa.md](./specs/pwa.md) | Instalação no celular, cache e o que exige rede |
| [specs/push.md](./specs/push.md) | Avisos do sino no celular, inscrição e comando diário |
| [specs/domain/modelo.md](./specs/domain/modelo.md) | Usuário, exercício, treino, treino pronto, configuração, canais, avaliação física, conclusão e alteração |
| [specs/screens/README.md](./specs/screens/README.md) | Uma spec por tela |
| [specs/lacunas.md](./specs/lacunas.md) | O que o código faz hoje e a spec não aceita |

## Estrutura

```
docs/
├── README.md
├── SDD.md
└── specs/
    ├── architecture/
    ├── domain/
    ├── screens/
    ├── pwa.md
    ├── push.md
    └── lacunas.md
```
