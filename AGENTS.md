# AGENTS.md — academia-laravel

Aplicação da academia: professor monta treinos, aluno executa. Stack Laravel + Inertia React.

## Leis

1. **SDD** — `docs/SDD.md`. Spec `accepted` antes de rota ou regra nova.
2. **Regra no servidor** — permissão e persistência nos controllers; a página só envia o formulário.
3. **Papéis** — professor (`tipo_usuario = 1`) nas rotas do middleware `teste`; aluno no próprio `id`.
4. **Não codificar lacuna** — `docs/specs/lacunas.md` lista desvios atuais. Correção segue a spec da tela, não o atalho que já está no código.

## Specs

| Tema | Path |
|------|------|
| Índice | `docs/README.md` |
| Arquitetura | `docs/specs/architecture/visao-geral.md` |
| Domínio | `docs/specs/domain/modelo.md` |
| Telas | `docs/specs/screens/` |
| Lacunas | `docs/specs/lacunas.md` |
