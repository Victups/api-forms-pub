# API Forms

API para receber dados de formulários usando Prisma, Express e TypeScript.

**Banco:** desenvolvimento = SQLite | produção = Supabase (PostgreSQL)

Para uso em **campanha de anúncios** (corretora): rate limit, paginação e otimizações estão em [docs/OTIMIZACAO-CAMPANHA.md](docs/OTIMIZACAO-CAMPANHA.md).

## 🚀 Como começar

### 1. Instalar dependências

```bash
npm install
```

### 2. Variáveis de ambiente

Há dois arquivos de exemplo (a aplicação lê sempre o `.env`):

| Arquivo | Uso |
|--------|-----|
| **`.env.development`** | Desenvolvimento local (SQLite). Copie para `.env` para rodar `npm run dev`. |
| **`.env.production`** | Produção (Supabase). Use na Vercel ou copie para `.env` para testar prod local (preencha as URLs). |

```powershell
# Desenvolvimento (SQLite)
Copy-Item .env.development .env

# Produção local (Supabase) — preencha as URLs em .env.production antes
# Copy-Item .env.production .env
```

O `.env` não vai para o Git; `.env.development` e `.env.production` são templates versionados.

### 3. Configurar banco de dados

```bash
# Gerar o Prisma Client
npm run prisma:generate

# Criar as migrações
npm run prisma:migrate
```

### 4. Criar usuário admin (opcional)

Você pode criar um usuário através da rota de registro:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "senha123"}'
```

### 5. Iniciar o servidor

```bash
npm run dev
```

### 6. Documentação da API (Swagger)

Com o servidor rodando, acesse:

- **Local:** http://localhost:3000/api-docs  
- **Produção:** https://sua-api.vercel.app/api-docs  

Lá você vê todos os endpoints, body de exemplo e pode testar as rotas.

## 📋 Endpoints (resumo)

| Método | Rota | Autenticação | Descrição |
|--------|------|--------------|-----------|
| GET | `/health` | Não | Health check |
| POST | `/api/forms` | Não | Enviar formulário |
| GET | `/api/forms` | JWT | Listar formulários |
| GET | `/api/forms/:id` | JWT | Buscar formulário por ID |
| POST | `/api/auth/register` | Não | Registrar usuário |
| POST | `/api/auth/login` | Não | Login (retorna token) |

Detalhes, exemplos de body e como testar: **/api-docs** (Swagger).

## 🔒 Autenticação

Para acessar as rotas protegidas (GET `/api/forms`), você precisa:

1. Fazer login em `/api/auth/login`
2. Obter o token JWT
3. Incluir o token no header `Authorization: Bearer <token>`

## 🗄️ Banco em produção (Supabase)

Em **desenvolvimento** o projeto usa apenas **SQLite** (`prisma/schema.prisma`). Em **produção** o banco é **Supabase** (PostgreSQL), usando `prisma/schema.postgresql.prisma`. Siga a [doc oficial Prisma + Supabase](https://supabase.com/docs/guides/database/prisma):

1. **Criar usuário para o Prisma**  
   No Supabase: **SQL Editor** → abra e execute o arquivo `prisma/supabase-prisma-user.sql` (troque `custom_password` por uma senha segura e guarde para o passo 2).

2. **Variáveis de ambiente (produção)**  
   No deploy, defina:
   - `DATABASE_URL`: **Session pooler** (porta **5432**) — Dashboard do projeto → **Connect** → use usuário `prisma` e a senha do passo 1.
   - `DIRECT_URL`: **Direct connection** (em **Connect**; o Prisma usa para migrações).

3. **Build e migrações em produção**  
   - **Build (CI/Vercel):** `npm run build:deploy` (schema Postgres + migrações). Na Vercel isso é feito pelo `vercel-build`.
   - **Migrações no Supabase (a partir do seu PC):** com `.env` com Supabase, rode `npm run prisma:migrate:deploy:prod`.

Em ambientes **serverless** (ex.: Vercel), use o **Supavisor Transaction mode** (porta **6543**) conforme a documentação do Supabase.

## 🚀 Deploy (Vercel + Supabase)

Deploy na [Vercel](https://vercel.com) com banco no [Supabase](https://supabase.com). Configure **`DATABASE_URL`** e **`DIRECT_URL`** (Supabase → Connect) nas variáveis de ambiente do projeto na Vercel. Passo a passo: [DEPLOY.md](./DEPLOY.md).

## 🛠️ Tecnologias

- **Node.js** + **TypeScript**
- **Express** - Framework web
- **Prisma** - ORM
- **SQLite** - Banco em desenvolvimento
- **Supabase (PostgreSQL)** - Banco em produção
- **JWT** - Autenticação
- **Zod** - Validação de dados
- **bcryptjs** - Hash de senhas
- **Swagger (OpenAPI)** - Documentação da API em `/api-docs`

## 📝 Estrutura do Projeto

```
api-forms/
├── api/
│   └── index.js          # Handler Vercel (encaminha para Express)
├── prisma/
│   ├── schema.prisma     # Dev (SQLite)
│   ├── schema.postgresql.prisma
│   ├── migrations/
│   └── migrations_pg/
├── scripts/
│   ├── build-for-deploy.cjs
│   ├── migrate-deploy-prod.cjs
│   ├── dev-prod.cjs
│   ├── prepare-prod-local.cjs
│   └── restore-dev-local.cjs
├── src/
│   ├── dto/
│   ├── middleware/
│   ├── routes/
│   ├── lib/
│   ├── swagger.ts        # Especificação OpenAPI
│   └── server.ts
├── .env.development
├── .env.production
├── vercel.json
└── package.json
```


## 📋 Alunos: 
 -Victor Gabriel Matricula : 20251011090005
 -João Marcos Matricula : 20232011090022
