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

Recomendado criar dois projetos Vercel no mesmo repositorio:

1. Backend
   - Root directory: `backend`
   - Environment variables: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_USER`, `ADMIN_PASSWORD`, `CORS_ORIGIN`
   - `CORS_ORIGIN` deve ser a URL do frontend na Vercel.

2. Frontend
   - Root directory: `frontend`
   - Environment variable: `VITE_API_URL`
   - `VITE_API_URL` deve apontar para `https://sua-api.vercel.app/api`

## Git

O remoto esperado e:

```bash
git@github.com:yMartins03/venc_prod.git
```
