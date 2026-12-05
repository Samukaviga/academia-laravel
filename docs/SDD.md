# Spec-Driven Development — Academia

## Manifesto

1. **Spec antes da rota** — tela ou regra nova começa em `docs/specs/` com status `accepted`.
2. **O servidor é a verdade** — página Inertia não inventa permissão, dono do treino nem regra de conclusão. Isso fica no controller e nesta spec.
3. **Dois papéis** — `tipo_usuario = 1` é professor; `0` é aluno. Rotas de professor passam pelo middleware `teste` (`CheckUser`).
4. **Aluno vê o próprio treino** — ficha, GIF e conclusão pertencem ao usuário autenticado.
5. **Treino é uma lista de exercícios** — tipos `A`, `B`, `C` e, se liberado, `D`. Cada linha de `treino` é um exercício daquele tipo para um aluno.
6. **Treino pronto é modelo** — `agrupamento` guarda o modelo por tipo e nível. Aplicar o modelo copia os exercícios para o aluno.

## Fluxo de trabalho

```
Spec → review → accepted → implementação → checklist da spec
```

## Obrigatório ao adicionar rota

1. Spec em `docs/specs/screens/<slug>.md` (ou atualização da spec de domínio, se a regra for de dados).
2. Papel explícito: aluno, professor ou convidado.
3. O que a tela mostra, o que grava e o que recusa.
4. Checklist de aceite marcado só depois de exercitar o fluxo.

## Anti-padrões

- Regra de negócio só no componente React
- Aluno alterando treino ou ficha de outro usuário pela URL
- Apagar treinos de outros tipos ao aplicar um treino pronto
- Nova rota de professor fora do middleware `teste`
