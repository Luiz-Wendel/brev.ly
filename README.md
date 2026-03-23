# brev.ly

Monorepo do projeto **brev.ly**, um encurtador de URLs com:

- API em `server` (Node.js + Fastify + Drizzle + Postgres)
- SPA em `web` (React + Vite + TypeScript)

## Visão Geral

O sistema permite:

- Criar links encurtados
- Listar links cadastrados
- Copiar e remover links
- Redirecionar para URL original a partir do short code
- Incrementar contagem de acessos
- Exportar relatório em CSV para Cloudflare R2 e baixar no frontend

## Estrutura do Repositório

```txt
brev.ly/
  docker-compose.yml
  server/
  web/
```

## Stack Utilizada

- TypeScript
- Node.js 24
- Fastify
- Drizzle ORM
- PostgreSQL
- React
- Vite
- React Query
- React Hook Form + Zod
- Phosphor Icons
- Cloudflare R2 (S3 API) para upload de CSV

## Pré-requisitos

- Node.js `24` (veja `.nvmrc` em cada subprojeto)
- npm
- Docker + Docker Compose (para subir Postgres local)

## Passo a Passo Local

1. Suba o banco:

```bash
docker compose up -d postgres
```

2. Configure e rode o backend:

```bash
cd server
cp .env.example .env
npm install
npm run db:migrate
npm run dev
```

3. Em outro terminal, configure e rode o frontend:

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

4. Acesse:

- Web: `http://localhost:5173`
- API: `http://localhost:3333`
- Healthcheck: `http://localhost:3333/health`

## Variáveis de Ambiente

Cada app possui seu próprio `.env.example`:

- Backend: [server/.env.example](server/.env.example)
- Frontend: [web/.env.example](web/.env.example)

Para detalhes completos, veja:

- [README do backend](server/README.md)
- [README do frontend](web/README.md)

## Banco de Dados

O `docker-compose.yml` da raiz sobe um Postgres local:

- Host: `localhost`
- Port: `5432`
- User: `postgres`
- Password: `postgres`
- Database: `brevly`

URL local sugerida para o backend:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/brevly
```

## Scripts Importantes

Backend (`server`):

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run check`
- `npm run db:generate`
- `npm run db:migrate`

Frontend (`web`):

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run check`

## Docker

O backend possui Dockerfile com build multi-stage em:

- [server/Dockerfile](server/Dockerfile)

Build da imagem:

```bash
docker build -t brevly-server ./server
```

## Observações

- O fluxo de exportação de CSV depende das credenciais do Cloudflare R2 no backend.
- Sem credenciais válidas de R2, o upload do CSV irá falhar.
