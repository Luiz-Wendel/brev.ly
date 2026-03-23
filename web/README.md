# brev.ly web

Frontend SPA do encurtador de URLs, construído com **React + Vite + TypeScript**.

## Funcionalidades

- [x]  Deve ser possível criar um link
    - [x]  Não deve ser possível criar um link com encurtamento mal formatado
    - [x]  Não deve ser possível criar um link com encurtamento já existente
- [x]  Deve ser possível deletar um link
- [x]  Deve ser possível obter a URL original por meio do encurtamento
- [x]  Deve ser possível listar todas as URL’s cadastradas
- [x]  Deve ser possível incrementar a quantidade de acessos de um link
- [x]  Deve ser possível baixar um CSV com o relatório dos links criados

## Stack

- TypeScript
- React 19
- Vite
- React Router DOM
- React Query
- React Hook Form
- Zod
- Phosphor Icons
- SimpleBar (scroll customizado)

## Estrutura Principal

```txt
web/
  src/
    pages/
    components/
    lib/
    assets/
    App.tsx
    main.tsx
    styles.css
  .env.example
```

## Rotas da Aplicação

- `/`: formulário + lista de links
- `/:shortCode`: página de redirecionamento e fallback para short code inexistente
- `*`: fallback para rotas inválidas (ex.: caminhos com múltiplos segmentos)

## Variáveis de Ambiente

Arquivo modelo: [.env.example](.env.example)

```env
VITE_FRONTEND_URL=
VITE_BACKEND_URL=
```

Exemplo local:

```env
VITE_FRONTEND_URL=http://localhost:5173
VITE_BACKEND_URL=http://localhost:3333
```

## Execução Local

1. Garanta que o backend está rodando em `http://localhost:3333`.

2. No frontend:

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

3. Acesse:

```txt
http://localhost:5173
```

## Scripts

- `npm run dev`: inicia servidor Vite
- `npm run build`: type-check + build de produção
- `npm run preview`: preview do build
- `npm run check`: validação TypeScript

## UX Implementada

- Snackbar de erro e informativo (inclui feedback de cópia)
- Estado de loading no botão de salvar
- Barra de progresso no card de links durante criação
- Scroll customizado na lista de links com trilha azul
- Confirmação de exclusão de link
- Estados de vazio, carregamento e erro

## Integração com a API

Principais chamadas em `src/lib/api.ts`:

- `GET /links`
- `POST /links`
- `DELETE /links/:shortCode`
- `POST /links/export`
- `GET /links/export/:jobId`
- `GET /links/:shortCode`
- `POST /links/:shortCode/access`

Fluxo de exportação CSV no frontend:

1. Cria job em `POST /links/export`
2. Faz polling em `GET /links/export/:jobId`
3. Quando `completed`, dispara download pelo `url` retornado

## Build de Produção

```bash
cd web
npm run build
npm run preview
```
