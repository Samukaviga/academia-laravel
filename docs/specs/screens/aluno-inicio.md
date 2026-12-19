# Início do aluno

```yaml
id: SPEC-ACAD-SCREEN-ALUNO-INICIO
status: accepted
papel: aluno
rota: GET /alunos
nome: aluno
pagina: Aluno/Index
```

## Propósito

O aluno escolhe o treino do dia, revê a própria ficha e o histórico de conclusões.

## O que a tela mostra

- Cartões A, B e C. O cartão D só aparece se `treino_adicional` for verdadeiro.
- Ficha: nome, professor, plano, categoria, nascimento, início, troca, saúde/medicamento, objetivo. O plano e a categoria aparecem só para leitura. A categoria é **Academia**, ou o nome da assinatura.
- Lista de treinos concluídos (tipo, data, hora). Vazia: "Nenhum treino concluído ainda."
- Atalho Editar abre um diálogo na própria home, com nome, nascimento, saúde/medicamento e objetivo.

Datas vazias aparecem como "—". Saúde vazia aparece como "Sem problemas de saúde".

## Regras

- A ficha é a do usuário autenticado.
- O nome do professor vem de `id_professor`. Sem vínculo, mostrar "—".

## Aceite

- [ ] Aluno sem treino D não vê o cartão D nem o item no menu
- [ ] Aluno com treino D vê o cartão D
- [ ] Histórico lista só conclusões deste aluno
- [x] A ficha mostra o nome do plano do aluno e não oferece troca
- [x] A ficha mostra a categoria do aluno e não oferece troca
- [x] A home não mostra mensalidade, vencimento nem pagamento
