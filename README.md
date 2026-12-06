# Igreja — Frontend (Next.js)

Interface web do Sistema de Gestão para Igrejas. **Next.js 16 + React 19 + TypeScript + Tailwind CSS v4**.

> Repositório separado do backend (`igreja-backend`). Consome **exclusivamente** a API REST (`/api/v1/...`); não contém regra de negócio crítica (permissões, cálculos, RBAC ficam no backend). Isso permite que o profissional de UX ajuste layout/cores/componentes sem risco de quebrar regra de negócio.

## Pré-requisitos

- Node.js 20+
- Backend (ver `igreja-backend`), por padrão em `http://localhost:5054` — **opcional**:
  se o backend não estiver no ar, o front usa sozinho dados de teste do próprio repo.
  Veja [`src/lib/api/mocks/README.md`](src/lib/api/mocks/README.md) (ideal para ajuste de visual/UX).

## Setup local (poucos minutos)

```bash
npm install
cp .env.example .env.local   # ajuste NEXT_PUBLIC_API_URL se necessário
npm run dev
```

App em `http://localhost:3000` com **Fast Refresh / HMR**: salvar um `.tsx`/`.css` atualiza a tela sozinho, preservando o estado sempre que possível.

### Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL base da API (ex: `http://localhost:5054`) |

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (HMR) |
| `npm run build` | Build de produção |
| `npm run start` | Sobe o build de produção |
| `npm run lint` | ESLint |
| `npm run storybook` | Storybook em `http://localhost:6006` |
| `npm run build-storybook` | Build estático do Storybook |

## Storybook (para o profissional de UX)

Catálogo isolado do **design system** (`src/components/ui`): Button, Input, Card, Modal, Skeleton. Permite ajustar cor, espaçamento e tipografia de um componente **sem navegar pelo app inteiro**.

```bash
npm run storybook
```

## Estrutura

```
src/
  app/                 Rotas (App Router)
    login/ register/   Autenticação
    membership/        "Quero ser membro" (solicitação)
    profile/           Meu perfil (ver/editar)
    admin/membership/  Fila de aprovação (Diretoria/Presidente)
    layout.tsx providers.tsx
  components/
    ui/                Design system (+ stories do Storybook)
    Header.tsx RequireAuth.tsx
  lib/
    api/               Client HTTP tipado, endpoints, tipos, tokens (única fonte de dados)
    auth/              AuthContext (sessão), decode de permissões do JWT
  app/globals.css      Design tokens via CSS variables (temáveis pelo backend na Fase 11)
```

## Design tokens e tema

Cores, raio e tipografia são **CSS variables** em `globals.css`, mapeadas para utilitários Tailwind (`bg-primary`, `text-foreground`, `rounded-app`, …). Na Fase 11, o painel de design do Presidente poderá sobrescrever esses tokens via API, sem novo deploy.

## Autenticação (Fase 1)

Login/cadastro guardam access + refresh token (ver nota abaixo). O client (`lib/api/client.ts`) anexa o access token e, ao receber `401`, tenta **renovar automaticamente** via refresh token e repete a requisição. As permissões para guardas de UI são lidas das claims do JWT — a **validação real acontece no backend**.

> **Nota de segurança:** nesta fase os tokens são guardados em `localStorage` (simplicidade + compatibilidade com WebView). A spec recomenda mover o refresh token para **cookie HttpOnly+Secure** ao endurecer produção — trocar em `lib/api/tokenStore.ts`.

## Acessibilidade

Componentes com labels associadas, `aria-invalid`/`aria-describedby` em campos, área de toque ≥ 44px em botões e foco visível — base para atingir contraste AA (WCAG) nas próximas fases.

## Deploy / Preview (fora do escopo local)

Recomendado **Vercel** (integração nativa com Next.js): cada branch/PR gera uma URL de preview apontando para a API de homologação. Ambiente de staging fixo acompanha a branch `develop`. Ver `igreja-backend` para a API.

## Branches

`main` (produção) · `develop` (integração) · `feature/*` (por funcionalidade).
