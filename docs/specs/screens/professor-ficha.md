# Ficha do aluno (professor)

```yaml
id: SPEC-ACAD-SCREEN-PROFESSOR-FICHA
status: accepted
papel: professor
rotas:
  - GET /professor/{id}/aluno
  - GET /professor/{id}/aluno/editar
  - PUT /professor/{id_aluno}/aluno/editar
  - DELETE /professor/{id}/aluno/treinoAdicional
paginas:
  - Professor/DadosAluno
  - Professor/EditarAluno
```

## Propósito

O professor abre um aluno, entra no treino A–D, libera o treino D, vê o histórico e ajusta os dados da ficha.

## Ficha

Mesmos dados da home do aluno, mais o histórico de conclusões desse `id`. Cartões A, B e C sempre. O cartão D só com `treino_adicional`.

**Liberar treino D** grava `treino_adicional = 1` e permanece na ficha. Com a flag ligada, o botão fica desabilitado com o texto "Treino D liberado". Não há ação para desligar.

## Dados

O botão Editar na ficha — no topo e no cartão de dados — abre o formulário na própria página. A rota `GET /professor/{id}/aluno/editar` mostra o mesmo formulário. Só um aluno (`tipo_usuario = 0`) pode ser gravado; outro id responde 404.

| Campo | Grava |
|-------|--------|
| Nome | `name`. Obrigatório, até 50 caracteres |
| Nascimento | `data_nascimento`. Vazio grava `null` |
| Saúde / medicamento | `saude_medicamento`. Vazio grava `null`. Até 50 caracteres |
| Objetivo | `objetivo`. Vazio grava `null`. Uma das opções da ficha do aluno, ou o valor que o aluno já tinha |
| Início | `data_inicio`. Vazio grava `null` |
| Troca | `data_troca`. Vazio grava `null` |
| Plano | `plano_id`. Obrigatório. Um plano existente |

A ficha mostra o nome do plano no cartão de dados. O select lista os planos por nome.

Sucesso permanece na ficha, o diálogo fecha e a faixa verde mostra "Dados do aluno atualizado com sucesso", no mesmo lugar das outras telas do professor. Salvar pela rota `GET /professor/{id}/aluno/editar` também volta para essa ficha com essa mensagem.

O histórico registra só a mudança de início ou troca. Nome, nascimento, saúde, objetivo e plano não geram linha.

## Histórico de alterações

Só nesta ficha, abaixo dos dados e dos treinos concluídos. Mostra o que o professor fez nos treinos deste aluno, da alteração mais recente para a mais antiga.

| Ação | Quando entra |
|------|----------------|
| Incluiu | Novo exercício naquele tipo |
| Removeu | Linha excluída |
| Alterou | Série, repetição ou observação mudou |
| Aplicou treino pronto | Modelo copiado para aquele tipo |
| Ordenou | A ordem de exibição daquele tipo mudou |
| Alterou as datas | `data_inicio` ou `data_troca` mudou |

Cada item traz a ação, o tipo quando houver, a descrição gravada na hora, a data, a hora e o nome do professor. A linha das datas mostra só o campo que mudou, de `d/m/Y` para `d/m/Y`; vazio aparece como —. Sem registros: "Nenhuma alteração ainda." Alterações anteriores a este registro não são reconstruídas.

A home do aluno não mostra essa lista.

## Aceite

- [ ] Aluno inexistente responde 404
- [ ] Liberar D faz o cartão D aparecer para o professor e para o aluno
- [ ] Salvar grava nome, nascimento, saúde, objetivo, início e troca; campo vazio (exceto o nome) volta a aparecer como "—"
- [x] Salvar grava o plano escolhido
- [x] Trocar o plano não gera linha no histórico de alterações
- [ ] O histórico de conclusões é o do aluno aberto, não o do professor
- [x] Incluir, remover, alterar série ou observação e aplicar treino pronto aparecem nesta ficha
- [x] Gravar a mesma série, repetição e observação não cria linha
- [x] Mudar a data de início ou a data de troca aparece nesta ficha
- [x] Gravar as mesmas datas não cria linha
- [ ] A home do aluno não mostra o histórico de alterações
