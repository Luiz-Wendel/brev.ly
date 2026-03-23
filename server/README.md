# brev.ly server

API do encurtador de URLs construída com **Node.js + Fastify + Drizzle + Postgres**.

## Funcionalidades

- [x]  Deve ser possível criar um link
  - [x]  Não deve ser possível criar um link com URL encurtada mal formatada
- [x]  Não deve ser possível criar um link com URL encurtada já existente
- [x]  Deve ser possível deletar um link
- [x]  Deve ser possível obter a URL original por meio de uma URL encurtada
- [x]  Deve ser possível listar todas as URL’s cadastradas
- [x]  Deve ser possível incrementar a quantidade de acessos de um link
- [x]  Deve ser possível exportar os links criados em um CSV
  - [x]  Deve ser possível acessar o CSV por meio de uma CDN (Amazon S3, Cloudflare R2, etc)
  - [x]  Deve ser gerado um nome aleatório e único para o arquivo
  - [x]  Deve ser possível realizar a listagem de forma performática
  - [x]  O CSV deve ter campos como, URL original, URL encurtada, contagem de acessos e data de criação.

## Stack

- TypeScript
- Fastify
- Drizzle ORM + drizzle-kit
- PostgreSQL (`pg`)
- Zod
- AWS SDK S3 client (para Cloudflare R2)

## Estrutura Principal

```txt
server/
  src/
    app.ts
    server.ts
    env.ts
    db/
    routes/
    services/
    storage/
  drizzle/
  Dockerfile
  .env.example
```

## Pré-requisitos

- Node.js `24`
- npm
- PostgreSQL (recomendado usar o `docker-compose.yml` da raiz)

## Variáveis de Ambiente

Arquivo modelo: [.env.example](.env.example)

```env
PORT=
DATABASE_URL=

CLOUDFLARE_ACCOUNT_ID=""
CLOUDFLARE_ACCESS_KEY_ID=""
CLOUDFLARE_SECRET_ACCESS_KEY=""
CLOUDFLARE_BUCKET=""
CLOUDFLARE_PUBLIC_URL=""
```

Notas:

- `PORT`: porta da API (default interno: `3333`)
- `DATABASE_URL`: obrigatória
- Variáveis `CLOUDFLARE_*`: obrigatórias para exportação CSV

## Execução Local

1. Na raiz do monorepo, suba o Postgres:

```bash
docker compose up -d postgres
```

2. No backend:

```bash
cd server
cp .env.example .env
npm install
npm run db:migrate
npm run dev
```

3. Healthcheck:

```txt
GET http://localhost:3333/health
```

Resposta esperada:

```json
{ "status": "ok" }
```

## Scripts

- `npm run dev`: inicia API com watch
- `npm run build`: build TypeScript para `dist/`
- `npm run start`: roda build (`dist/server.js`)
- `npm run check`: type-check sem emitir arquivos
- `npm run db:generate`: gera migrations do Drizzle
- `npm run db:migrate`: aplica migrations (`src/db/migrate.ts`)

## Rotas da API

Links:

- `POST /links`: cria link
- `GET /links?page=1&pageSize=100&search=...`: lista links
- `GET /links/:shortCode`: busca link por short code
- `POST /links/:shortCode/access`: incrementa acessos
- `DELETE /links/:shortCode`: remove link

Exportação CSV:

- `POST /links/export`: cria job assíncrono (retorna `202`)
- `GET /links/export/:jobId`: consulta status do job

Redirecionamento:

- `GET /:shortCode`: redireciona para URL original e incrementa acesso

## Fluxo de Exportação CSV

1. Cliente chama `POST /links/export`
2. API cria um `job` em memória com status `pending`
3. Job processa em background:
- Lê links em lotes do Postgres
- Escreve arquivo CSV temporário
- Faz upload para Cloudflare R2
- Atualiza job para `completed` com `fileName` e `url`
4. Cliente consulta `GET /links/export/:jobId` até concluir

Status possíveis:

- `pending`
- `processing`
- `completed`
- `failed`

## CORS

CORS habilitado para:

- Métodos: `GET`, `POST`, `DELETE`, `OPTIONS`
- Origem: liberada (`origin: true`)

## Build e Produção

```bash
cd server
npm run build
npm run start
```

## Docker

Arquivo: [Dockerfile](Dockerfile)

Build:

```bash
docker build -t brevly-server ./server
```

Run:

```bash
docker run --rm -p 3333:3333 --env-file server/.env brevly-server
```

## Troubleshooting

- Erro de conexão no banco: confira `DATABASE_URL` e se o container Postgres está saudável.
- CSV não é gerado: confira credenciais `CLOUDFLARE_*` e `CLOUDFLARE_PUBLIC_URL` válido e público.
