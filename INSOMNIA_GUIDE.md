# Guia de Uso da API no Insomnia

## 📋 Configuração Inicial

### 1. Criar um Usuário (Primeira vez)

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/auth/register`
- **Body (JSON):**
```json
{
  "username": "admin",
  "password": "senha123"
}
```

**Resposta esperada:**
```json
{
  "message": "Usuário criado com sucesso",
  "user": {
    "id": "uuid",
    "username": "admin"
  }
}
```

---

### 2. Fazer Login

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/auth/login`
- **Body (JSON):**
```json
{
  "username": "admin",
  "password": "senha123"
}
```

**Resposta esperada:**
```json
{
  "message": "Login realizado com sucesso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**⚠️ IMPORTANTE:** Copie o `token` da resposta!

---

## 📝 Enviar Formulário (SEM Autenticação)

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/forms`
- **Auth:** Nenhuma (deixe desabilitado)
- **Body (JSON):**
```json
{
  "nome": "João Silva",
  "telefone": "11999999999",
  "email": "joao@example.com",
  "perfil": "cliente",
  "objetivo": "morar",
  "lgpd": true
}
```

**Valores válidos:**
- `perfil`: `"cliente"` ou `"corretor"`
- `objetivo`: `"morar"` ou `"investir"`
- `lgpd`: `true` (obrigatório)

**Resposta esperada:**
```json
{
  "message": "Formulário enviado com sucesso!",
  "data": {
    "id": "uuid",
    "nome": "João Silva",
    "telefone": "11999999999",
    "email": "joao@example.com",
    "perfil": "cliente",
    "objetivo": "morar",
    "lgpd": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 🔒 Listar Formulários (COM Autenticação)

### Opção 1: Usando Bearer Token no Insomnia

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/forms`
- **Auth Tab:**
  - **Type:** `Bearer Token`
  - **Token:** Cole o token obtido no login
- **Headers:** Não precisa adicionar manualmente (o Insomnia faz automaticamente)

**Resposta esperada:**
```json
{
  "total": 2,
  "data": [
    {
      "id": "uuid",
      "nome": "João Silva",
      "telefone": "11999999999",
      "email": "joao@example.com",
      "perfil": "cliente",
      "objetivo": "morar",
      "lgpd": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Opção 2: Usando Header Manual

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/forms`
- **Headers Tab:**
  - **Name:** `Authorization`
  - **Value:** `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (cole o token completo com "Bearer ")

---

## 🔍 Buscar Formulário por ID (COM Autenticação)

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/forms/{id}`
  - Substitua `{id}` pelo ID do formulário
- **Auth Tab:**
  - **Type:** `Bearer Token`
  - **Token:** Cole o token obtido no login

**Exemplo:**
```
GET http://localhost:3000/api/forms/4ced37fc-3632-4684-9a8e-8d64668408ae
```

---

## 🎯 Passo a Passo no Insomnia

### Configurar Bearer Token (Recomendado)

1. Abra a requisição que precisa de autenticação (ex: `GET /api/forms`)
2. Vá na aba **"Auth"**
3. Selecione **"Bearer Token"** no dropdown
4. Cole o token no campo **"Token"** (sem o prefixo "Bearer", o Insomnia adiciona automaticamente)
5. Clique em **"Send"**

### Dica: Usar Environment Variables

Para facilitar, você pode criar uma variável de ambiente no Insomnia:

1. Vá em **"Manage Environments"** (Ctrl+E)
2. Crie uma variável:
   - **Name:** `token`
   - **Value:** Cole o token do login
3. Na aba **Auth**, use: `{{ token }}`

Assim, você só precisa atualizar o token uma vez quando fizer login novamente!

---

## ✅ Checklist de Testes

- [ ] Criar usuário (`POST /api/auth/register`)
- [ ] Fazer login (`POST /api/auth/login`) e copiar o token
- [ ] Enviar formulário sem auth (`POST /api/forms`)
- [ ] Listar formulários com auth (`GET /api/forms` com Bearer Token)
- [ ] Buscar formulário por ID (`GET /api/forms/:id` com Bearer Token)
- [ ] Testar sem token (deve retornar 401)

---

## 🚨 Erros Comuns

### 401 Unauthorized
- **Causa:** Token não fornecido ou inválido
- **Solução:** Verifique se o Bearer Token está configurado corretamente na aba Auth

### 400 Bad Request
- **Causa:** Dados inválidos no body
- **Solução:** Verifique se todos os campos obrigatórios estão preenchidos e com valores válidos

### 404 Not Found
- **Causa:** URL incorreta ou ID não existe
- **Solução:** Verifique a URL e se o ID do formulário existe
