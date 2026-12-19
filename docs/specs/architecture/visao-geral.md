# Arquitetura

```yaml
id: SPEC-ACAD-ARCH
status: accepted
```

## Produto

O professor cadastra exercícios, monta treinos prontos e atribui treinos aos alunos. O aluno abre o treino do dia, marca exercícios e conclui a sessão. A agenda de avaliação física é da academia: o professor define faixas, duração, intervalo, bloqueios semanais e bloqueios por data; aluno e professor marcam horário. Os canais oficiais também são da academia: o professor define WhatsApp, telefone, e-mail e redes; o aluno consulta os preenchidos. A marca na interface é Academia FocusFit.

## Papéis

| `tipo_usuario` | Papel | Entrada após login |
|----------------|-------|--------------------|
| `1` | Professor | `GET /professor` (Dashboard) |
| `0` | Aluno | `GET /alunos` |

`GET /` redireciona para o login se não houver sessão; com sessão, manda para a home do papel.

Rotas de professor ficam no grupo de middleware `teste`, que só deixa passar `tipo_usuario = 1`. Qualquer outro autenticado volta para `/alunos`.

Configurações do professor incluem o catálogo de planos, o de assinaturas e o valor da mensalidade: `POST /professor/configuracoes/assinaturas`, `PUT /professor/configuracoes/assinaturas/{id}`, `DELETE /professor/configuracoes/assinaturas/{id}` e `PUT /professor/configuracoes/mensalidade`. O pagamento do aluno da academia fica em `POST /professor/{id}/aluno/mensalidade/pagar` e `POST /professor/{id}/aluno/mensalidade/antecipar`. Cada uma dessas ações grava `mensalidade_paga_ate` e uma linha em `mensalidade_pagamentos`.

A agenda de avaliação física do professor fica em `GET /professor/avaliacao-fisica`, com gravação de duração e intervalo, faixas, bloqueios semanais, bloqueios por data, marcação, cancelamento e reagendamento. O aluno abre `GET /alunos/avaliacao-fisica`, marca o próprio horário e cancela o próprio agendamento.

Os canais da academia ficam em `GET /professor/canais` e `PUT /professor/canais`. O aluno abre `GET /alunos/canais` e consulta os canais preenchidos.

A aplicação instala no celular como PWA. Manifesto, service worker, cache e o que exige rede estão em [pwa](../pwa.md). Os avisos do sino no celular estão em [push](../push.md): `POST /push/inscricao` e `DELETE /push/inscricao`.

## Camadas

| Camada | Onde |
|--------|------|
| Rotas | `routes/web.php`, `routes/auth.php` |
| Regra e dados da tela | `app/Http/Controllers/ProfessorController.php`, `AlunoController.php`, `ConfiguracaoController.php`, `AvaliacaoFisicaController.php`, `CanaisController.php`, `DashboardController.php` |
| Agenda de avaliação | `app/Support/AvaliacaoFisicaGrade.php`, `AvaliacaoFisicaMarcacao.php`, `AvaliacaoFisicaTela.php` |
| Canais | `app/Support/CanaisComunicacao.php` |
| Dashboard | `app/Support/DashboardProfessor.php` |
| Modelos | `app/Models` |
| Páginas | `resources/js/pages` via Inertia |
| Menu | `resources/js/components/layout/AppSidebar.tsx` |
| PWA | `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`, `public/icons` |
| Push | `app/Support/PushInscricao.php`, `PushEnvio.php`, `PushAvisos.php` |

A página não chama a API por conta própria. O formulário Inertia posta na rota já definida na spec da tela.

## Menu

Professor: Dashboard, Alunos, Exercícios, Agrupamentos (A, B, C e D na mesma tela), Avaliação física, Canais e Configurações. A home depois do login é o Dashboard. A lista de alunos fica em `GET /professor/alunos`.

Aluno: Início, Avaliação física, Canais e Treinos A, B e C. O treino D aparece no menu e na home só quando `treino_adicional` está ligado. Com agendamento futuro de avaliação física, a home e o sino do aluno mostram data e horário. Com mensalidade atrasada, o sino do aluno mostra o aviso. O sino do aluno separa Avaliação física e Mensalidade. O sino do professor mostra a troca de treino, os agendamentos futuros de avaliação física e a mensalidade atrasada, cada um na sua seção.

## Arquivos

GIF de exercício vai para o disco `public`, pasta `assets/gifs`. A URL pública usa `storage/`.

## Auth pronta do Laravel

Login, cadastro, esqueci a senha, verificação de e-mail e perfil (`/profile`) vêm do starter. Não são fluxo de treino. A troca de senha do aluno logado é a rota `/alterarSenha`, spec própria.
