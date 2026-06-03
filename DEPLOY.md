# Deploy da API (Vercel + Supabase)

A API usa **Supabase (PostgreSQL)** em produção. Depois do deploy na Vercel e da configuração das variáveis do Supabase, a API já fica integrada ao banco.

---

## Passo a passo (Vercel)

1. **Crie uma conta** em [vercel.com](https://vercel.com) e faça login.

2. **Envie o código** para o GitHub (se ainda não estiver): crie um repositório e faça push do projeto.

3. **Importe o projeto na Vercel**
   - Clique em **Add New…** → **Project**
   - Conecte o GitHub e escolha o repositório da API
   - Clique em **Import**

4. **Configure as variáveis de ambiente (obrigatório antes do Deploy)**
   - Na tela do projeto, em **Environment Variables**, adicione **as três** (o build falha se faltar alguma):
   - **`DATABASE_URL`** — no Supabase: **Connect** → URL do **Connection pooling** (porta 6543). Ex.: `postgresql://postgres.xxxxx:SuaSenha@aws-0-xx.pooler.supabase.com:6543/postgres?pgbouncer=true`
   - **`DIRECT_URL`** — no Supabase: **Connect** → **Direct connection** (porta 5432). Ex.: `postgresql://postgres.xxxxx:SuaSenha@aws-0-xx.pooler.supabase.com:5432/postgres`
   - **`JWT_SECRET`** — qualquer texto longo e aleatório (ex.: [generate-secret.vercel.app](https://generate-secret.vercel.app))
   - Marque as três para **Production** e, se quiser, para **Preview**.
   - **Importante:** sem `DIRECT_URL` o build quebra com "Environment variable not found: DIRECT_URL".

5. **Deploy**
   - Clique em **Deploy**
   - A Vercel roda o build (Postgres + migrações no Supabase) e sobe a API.

6. **Pronto**
   - API: `https://seu-projeto.vercel.app`
   - Documentação (Swagger): `https://seu-projeto.vercel.app/api-docs`
   - Health: `https://seu-projeto.vercel.app/health`
   - Criar admin: **POST** `https://seu-projeto.vercel.app/api/auth/register` com body `{"username": "admin", "password": "SuaSenhaForte"}`

---

## Resumo dos comandos

| Ambiente   | Build                 | Migrações              | Start        |
|-----------|------------------------|------------------------|--------------|
| Deploy    | `npm run build:deploy` | `npx prisma migrate deploy` (no build Vercel) | serverless   |
| Local dev | `npm run build`        | `npm run prisma:migrate` | `npm run dev` |

---

## Testar produção localmente (Supabase)

Para rodar a API na sua máquina apontando para o Supabase e ver erros no terminal:

1. **`.env` com produção:** já está com `DATABASE_URL` e `DIRECT_URL` do Supabase (ou copie `.env.production` para `.env` e preencha as URLs).
2. **Trocar para schema Postgres:**  
   `node scripts/prepare-prod-local.cjs`
3. **Fechar** outros terminais e abas do Cursor que usem o projeto (evita EPERM no Prisma).
4. **Gerar cliente e subir:**  
   `npx prisma generate`  
   `npm run dev`
5. Testar: http://localhost:3000/health e envio em POST http://localhost:3000/api/forms.
6. **Voltar ao dev:**  
   `node scripts/restore-dev-local.cjs`  
   Depois: `npx prisma generate` e `copy .env.development .env`.

Alternativa: `npm run dev:prod` (faz a troca, gera e sobe; ao sair restaura). Se der **EPERM** no generate, use os passos manuais acima.

---

## Criar o primeiro admin em produção

Após o deploy:

```bash
curl -X POST https://SEU-PROJETO.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "SuaSenhaForte"}'
```

Depois faça login em `/api/auth/login` para obter o token e acessar `GET /api/forms`.
