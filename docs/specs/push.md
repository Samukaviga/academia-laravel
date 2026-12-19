# Push no celular

```yaml
id: SPEC-ACAD-PUSH
status: accepted
papel: aluno e professor
rotas:
  - POST /push/inscricao
  - DELETE /push/inscricao
```

## Propósito

O celular recebe os mesmos avisos do sino, mesmo com o app fechado. O sino em tela continua igual. O push só replica esses avisos no sistema do aparelho. A regra de quem entra em cada lista continua no servidor: troca de treino, mensalidade atrasada e avaliação física futura.

## Quem recebe

Aluno autenticado (`tipo_usuario = 0`):

- Avaliação física futura
- Mensalidade atrasada

Professor (`tipo_usuario = 1`). A agenda é da academia: todo professor recebe os avisos da academia.

- Troca de treino na janela de antecedência
- Avaliação física futura
- Mensalidade atrasada

O limpar da sessão do professor vale só para o sino. O push usa a lista calculada, sem os ids ocultos.

## Quando envia

Quem fez a ação não recebe o próprio aviso.

Na hora, depois de gravar com sucesso:

| Ação | Destino |
|------|---------|
| Aluno marca ou cancela avaliação | Professor |
| Professor marca, cancela ou reagenda avaliação | Aluno |
| Professor marca pago ou antecipa, e o sino de mensalidade daquele aluno deixa de valer | Aluno |
| Professor grava `data_troca` e o aluno entra na janela | Professor |

Uma vez por dia, de manhã, no fuso da aplicação, o comando `academia:push-diario`:

- Mensalidade que passou a atrasada: aluno e professor
- Aluno que entrou na janela de troca: professor
- Lembrete diário, um por usuário, só se ainda houver item no sino. Sem item, não envia

O mesmo aviso de virada e o mesmo lembrete não saem de novo no mesmo dia.

Toque na notificação abre a tela do aviso:

| Aviso | Abre |
|-------|------|
| Aluno, avaliação física | `GET /alunos/avaliacao-fisica` |
| Aluno, mensalidade | `GET /alunos` |
| Professor, troca ou mensalidade de um aluno | `GET /professor/{id}/aluno` |
| Professor, avaliação | `GET /professor/avaliacao-fisica?data=` no dia do agendamento |
| Lembrete do professor | `GET /professor` |
| Lembrete do aluno | `GET /alunos` |

## Inscrição

Web Push com VAPID. A chave pública vai nas props Inertia. A chave privada fica só no `.env`. Sem HTTPS em produção o service worker não registra, então o push também não entra. Em `npm run dev` o worker continua desligado, como no [PWA](./pwa.md). No iPhone o push só vale com o app na Tela de Início (iOS 16.4+).

`POST /push/inscricao` grava o aparelho do usuário da sessão: `endpoint`, `p256dh` e `auth`. O mesmo `endpoint` passa a pertencer a quem está logado. `DELETE /push/inscricao` apaga só a inscrição daquele `endpoint` se ela for do usuário da sessão. Convidado vai para o login.

Nas telas autenticadas, enquanto o aparelho ainda não autorizou, a interface mostra **Ativar notificações**. **Agora não** esconde o aviso neste aparelho. Sem permissão, o sino em tela segue igual. Sair apaga a inscrição deste aparelho.

O service worker trata `push` (mostra título e texto) e `notificationclick` (abre a URL do aviso). Continua sem cachear HTML autenticado, cookie ou CSRF.

Falha de um aparelho (inscrição expirada) apaga aquela inscrição e não desfaz a ação que gerou o aviso.

## Operação

Produção precisa de `php artisan schedule:run` no cron, para o comando diário. As chaves `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `VAPID_SUBJECT` precisam estar no ambiente.

## Fora deste contrato

- Push de outro assunto que não esteja no sino
- Fila offline
- App nas lojas Google Play ou App Store

## Aceite

- [x] Spec accepted antes da rota
- [x] Aluno e professor autenticados gravam a inscrição do próprio aparelho
- [x] Convidado não grava inscrição
- [x] Sair apaga a inscrição deste aparelho
- [x] Aluno marca avaliação e o professor inscrito recebe o aviso
- [x] Professor marca, cancela ou reagenda e o aluno inscrito recebe o aviso
- [x] Marcar pago tira o atraso e avisa o aluno, se o sino de mensalidade deixar de valer
- [x] Gravar `data_troca` na janela avisa o professor
- [x] Comando diário avisa atraso novo, troca nova e lembrete, e não reenvia no mesmo dia
- [x] `/sw.js` trata `push` e `notificationclick`
- [ ] Aviso **Ativar notificações** aparece nas telas autenticadas e some depois de **Agora não**
- [x] Sem permissão, o sino em tela continua igual
