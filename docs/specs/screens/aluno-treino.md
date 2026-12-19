# Treino do aluno

```yaml
id: SPEC-ACAD-SCREEN-ALUNO-TREINO
status: accepted
papel: aluno
rotas:
  - GET /aluno/{id}/treino/{tipo}
  - PATCH /alunos/treino/{treino}/concluido
  - GET /alunos/{id}/concluir/{tipo}
  - GET /alunos/gif/{id_treino}
pagina: Aluno/Treino
gif: Aluno/Gif
```

## Propósito

Executar um tipo de treino: ver exercícios, marcar "Feito", abrir o GIF e concluir a sessão.

## Lista

Cada item mostra rótulo (`A1`, `A2`, …), nome do exercício, série e, quando houver, a repetição, na ordem definida pelo professor. A lista cabe em um cartão, com o progresso da sessão no topo. No celular, GIF e **Feito** ficam em botões de toque largo, e **Concluir treino** permanece fixo no rodapé, inclusive a área segura inferior (`safe-area-inset-bottom`). Lista vazia: "Nenhum exercício neste treino."

O controle **Feito** alterna `treino.concluido` na própria lista, sem recarregar a página. O pedido que pede JSON recebe `204` e não devolve outra tela.

O nome do exercício e o botão **Ver** abrem a mesma tela: nome, série, repetição quando houver, observação e imagem. Sem imagem, a tela segue sem o GIF. **Voltar** fica no topo, em botão de toque largo, e retorna ao treino daquele tipo. O mesmo controle **Feito** da lista alterna `treino.concluido` nesta tela, sem recarregar. No celular, **Feito** permanece fixo no rodapé.

Abaixo dos detalhes do exercício, o aluno vê um cronômetro de descanso entre as séries. Ele conta para cima a partir de `00:00`. **Iniciar** começa, **Pausar** congela, **Continuar** retoma do mesmo ponto e **Reiniciar** volta a `00:00` parado. O tempo fica só no navegador: não grava nada, não altera `concluido` e zera ao sair da página. A prévia do professor não mostra esse controle.

## Concluir

O botão **Concluir** grava um `treino_concluido` do tipo, do aluno logado, com a data e hora atuais, e zera `concluido` de todos os exercícios daquele tipo. Volta para `/alunos` com a mensagem "Treino {tipo} concluido com sucesso!".

Se já existir conclusão daquele tipo naquele dia, não cria outra linha. Os marcadores "Feito" ainda assim são zerados.

## Regras

- `{id}` é o aluno logado. Outro id responde 403.
- O patch de "Feito" só altera treino cujo `id_user` é o aluno logado.
- O GIF só abre exercício desse aluno.

## Aceite

- [ ] Marcar e desmarcar "Feito" não sai da página
- [ ] Concluir duas vezes no mesmo dia deixa um único histórico
- [ ] Depois de concluir, os checkboxes daquele tipo começam desmarcados
- [ ] Treino de outro aluno não abre
- [x] Iniciar, pausar, continuar e reiniciar o descanso não sai da página nem altera "Feito"
