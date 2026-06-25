# VencProd

Controlador de validade para cadastrar produtos, acompanhar datas de vencimento e receber alertas quando estiverem perto de vencer.

## Estrutura

- `backend`: API Node.js/Express pronta para Neon/Postgres.
- `frontend`: app React/Vite para login, cadastro, listagem e alertas.

## Rodar local

```bash
npm install
npm run dev
```

URLs locais:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001/api/health`

Login inicial:

- Usuario: `admin`
- Senha: `admin123`

Sem `DATABASE_URL`, o backend usa um arquivo local em `backend/data/products.json` para facilitar o teste. Quando a URL do Neon for configurada, ele usa Postgres automaticamente.

## Configurar Neon

1. Crie um banco no Neon.
2. Copie a connection string.
3. Crie `backend/.env` usando `backend/.env.example` como base.
4. Preencha `DATABASE_URL` com a URL do Neon.

O backend cria a tabela `products` automaticamente ao iniciar. O SQL tambem fica em `backend/migrations/001_create_products.sql`.

## Deploy na Vercel

### Opcao 1: um projeto com Services

Essa opcao usa o `vercel.json` da raiz e publica frontend e backend no mesmo dominio.

Na tela de importacao:

- Application Preset: `Services`
- Root directory: raiz do repositorio
- Services:
  - `frontend`: route prefix `/`
  - `backend`: route prefix `/api`

Variaveis de ambiente do projeto:

- `DATABASE_URL`: connection string do Neon. Em serverless, prefira a URL com o host `pooler`.
- `DATABASE_SSL`: `true`
- `JWT_SECRET`: um segredo forte para assinar o login
- `ADMIN_USER`: usuario do sistema
- `ADMIN_PASSWORD`: senha do sistema
- `ALERT_THRESHOLD_DAYS`: `30`

Nesse modo, o frontend usa `/api` automaticamente em producao, entao `VITE_API_URL` nao e obrigatoria.

### Opcao 2: dois projetos separados

Recomendado criar dois projetos Vercel no mesmo repositorio:

1. Backend
   - Root directory: `backend`
   - Environment variables:
     - `DATABASE_URL`: connection string do Neon. Em serverless, prefira a URL com o host `pooler`.
     - `DATABASE_SSL`: `true`
     - `JWT_SECRET`: um segredo forte para assinar o login
     - `ADMIN_USER`: usuario do sistema
     - `ADMIN_PASSWORD`: senha do sistema
     - `CORS_ORIGIN`: URL do frontend na Vercel
   - `CORS_ORIGIN` deve ser a URL do frontend na Vercel.

2. Frontend
   - Root directory: `frontend`
   - Environment variables:
     - `VITE_API_URL`: URL do backend na Vercel terminando com `/api`
     - `VITE_ALERT_THRESHOLD_DAYS`: quantidade de dias para alerta, por exemplo `30`
   - `VITE_API_URL` deve apontar para `https://sua-api.vercel.app/api`

Fluxo recomendado:

1. Suba primeiro o projeto do backend.
2. Copie a URL gerada pelo backend e configure `VITE_API_URL` no frontend.
3. Suba o frontend.
4. Volte no backend e configure `CORS_ORIGIN` com a URL final do frontend.

Nao versione `.env` com dados reais. Configure os segredos diretamente nas variaveis de ambiente da Vercel.

## Git

O remoto esperado e:

```bash
git@github.com:yMartins03/venc_prod.git
```
