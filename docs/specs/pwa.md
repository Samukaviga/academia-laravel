# PWA

```yaml
id: SPEC-ACAD-PWA
status: accepted
papel: convidado, aluno e professor
```

## Propósito

A Academia FocusFit instala no celular como aplicativo: ícone na tela inicial, abertura em tela cheia e reabertura rápida. O aluno usa isso no chão da academia. O professor usa o mesmo aplicativo; depois do login, `GET /` manda cada papel para a home certa.

A regra continua no servidor. Login, marcar **Feito**, concluir treino, avaliação física, canais e qualquer gravação exigem rede.

## Instalação

O HTML de toda tela inclui:

- `link rel="manifest"` para `/manifest.webmanifest`
- `theme-color`
- `apple-touch-icon`
- `apple-mobile-web-app-capable`
- `viewport` com `viewport-fit=cover`

O manifesto declara nome **Academia FocusFit**, nome curto **FocusFit**, `display: standalone`, `start_url: /`, `scope: /`, idioma `pt-BR`, ícones 192 e 512 (incluindo maskable) e as cores da marca.

O service worker fica em `/sw.js`, com escopo `/`. Ele registra só no build de produção (`npm run build`). Em `npm run dev` o Vite serve os assets e o service worker não entra.

Produção exige HTTPS. Service worker não registra em HTTP, exceto `localhost`.

### Como o usuário instala

No Android, o Chrome pode oferecer instalar. A interface também mostra o botão **Instalar** quando o navegador dispara o evento de instalação.

No iPhone, o Safari não mostra esse botão. A interface explica: **Compartilhar** e depois **Adicionar à Tela de Início**.

O aviso de instalação aparece no login e nas telas autenticadas enquanto o app ainda não está em modo standalone. **Agora não** esconde o aviso neste aparelho. Em standalone o aviso não aparece.

## Cache

O service worker guarda:

| Recurso | Estratégia |
|---------|------------|
| `/offline.html`, manifesto, logos e ícones | Precache na instalação |
| `/build/` (CSS e JS com hash do Vite) | Cache primeiro; se faltar, rede e grava |
| `/storage/assets/gifs/` | Cache depois do primeiro acesso, no máximo 40 arquivos; o mais antigo sai quando passa do limite |
| Navegação de documento e visita Inertia | Sempre rede. Sem rede, a página `/offline.html` |
| `POST`, `PUT`, `PATCH`, `DELETE` | Sempre rede. Sem fila offline |

HTML autenticado, cookie de sessão e CSRF não entram em cache. GIF de exercício é arquivo de catálogo: o logout não precisa apagá-lo.

Fonte Inter continua vindo do Google Fonts. Sem rede, o navegador usa a fonte de fallback.

## Sem conexão

Sem rede, abrir ou trocar de tela mostra **Sem conexão**, com o texto de que é preciso internet para entrar, ver o treino atualizado, marcar exercício e concluir. O botão **Tentar de novo** recarrega.

Com a tela já aberta, se a rede cair, um aviso no topo diz **Sem conexão**. Marcar **Feito** continua tentando o servidor; se falhar, o controle volta ao estado anterior, como já faz hoje.

Não há leitura offline do último treino. O push no celular replica o sino, conforme [push](./push.md).

## Atualização

Quando um service worker novo fica em espera, a interface mostra **Nova versão disponível** e o botão **Atualizar**. **Atualizar** ativa o worker novo e recarrega.

## Tela cheia

Em standalone, o layout respeita `safe-area`: topo do cabeçalho e da gaveta, e rodapé fixo de **Concluir treino** e de **Feito**.

## Fora deste contrato

- Fila offline de **Feito** ou de conclusão
- App nas lojas Google Play ou App Store
- Cache do HTML das telas Inertia

## Aceite

- [x] `/login` inclui manifesto, `theme-color` e `apple-touch-icon`
- [x] `/manifest.webmanifest` declara nome FocusFit, `standalone`, `start_url` `/` e ícones 192 e 512
- [x] `/sw.js` e `/offline.html` existem em `public/`
- [x] O service worker não trata pedido que não seja GET como cache
- [x] Visita Inertia e navegação vão à rede; falha de rede na navegação cai em `/offline.html`
- [x] GIF em `/storage/assets/gifs/` pode ir ao cache depois do primeiro acesso
- [ ] Sem HTTPS em produção o service worker não registra; em `localhost` o registro vale
- [x] Aviso de instalação some em standalone e depois de **Agora não**
- [x] iPhone vê a instrução de Compartilhar e Adicionar à Tela de Início
- [x] Rodapé de **Concluir treino** usa `safe-area-inset-bottom`
