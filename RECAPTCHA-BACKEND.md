# Verificação reCAPTCHA no Backend

O backend suporta **reCAPTCHA Enterprise** (invisível, action submit) e **siteverify** (v2/v3) como fallback.

---

## 1. O que o frontend envia

O formulário envia um **POST** para a API com JSON no body. O token do reCAPTCHA vai em:

| Campo no body        | Tipo   | Descrição                                      |
|----------------------|--------|------------------------------------------------|
| `g-recaptcha-response` | string | Token gerado pelo reCAPTCHA após o usuário interagir. **Obrigatório validar no backend.** |

**Exemplo de payload:**

```json
{
  "campaign": "imoveisluxury",
  "nome": "João Silva",
  "telefone": "62999999999",
  "email": "joao@email.com",
  "perfil": "cliente",
  "objetivo": "morar",
  "lgpd": true,
  "g-recaptcha-response": "03AGdBq24PBC..."
}
```

---

## 2. Modos de verificação

### Opção A: reCAPTCHA Enterprise (recomendado)

O frontend usa reCAPTCHA Enterprise invisível com `action: 'submit'`. O backend valida via API Assessments:

- **Endpoint:** `POST https://recaptchaenterprise.googleapis.com/v1/projects/{PROJECT_ID}/assessments`
- **Dados:** `token`, `siteKey`, `expectedAction`, `userIpAddress`, `userAgent`
- **Decisão:** usa `riskAnalysis.score` (0.0 = bot, 1.0 = humano) e `tokenProperties.valid`

**Variáveis de ambiente:**

| Variável | Descrição |
|----------|-----------|
| `RECAPTCHA_PROJECT_ID` | ID do projeto no Google Cloud |
| `RECAPTCHA_API_KEY` | API key com permissão `recaptchaenterprise.assessments.create` |
| `RECAPTCHA_SITE_KEY` | Chave do site (ex: `6LczkoYsAAAAAP2BNw-OnYy2RmbYR5UXNo6jv5r4`) |
| `RECAPTCHA_SCORE_THRESHOLD` | Score mínimo (0-1). Padrão: 0.5 |
| `RECAPTCHA_EXPECTED_ACTION` | Action esperada. Padrão: `submit` |

### Opção B: siteverify (compatibilidade)

Para tokens reCAPTCHA v2/v3, use o endpoint siteverify:

```
POST https://www.google.com/recaptcha/api/siteverify
```

**Variável de ambiente:**

| Variável | Descrição |
|----------|-----------|
| `RECAPTCHA_SECRET_KEY` | Chave secreta do site |

**Prioridade:** se `RECAPTCHA_PROJECT_ID` e `RECAPTCHA_API_KEY` estiverem configurados, o backend usa Enterprise. Caso contrário, usa siteverify se `RECAPTCHA_SECRET_KEY` estiver definida.

---

## 3. Fluxo no backend

1. Recebe o POST do formulário.
2. Lê `g-recaptcha-response` do body.
3. Se vazio ou ausente → **400** com mensagem *"Captcha inválido ou não preenchido."*.
4. Se Enterprise: chama `assessments` com `userIp` e `userAgent` para melhor detecção.
5. Se siteverify: chama `siteverify` com `secret` e `response`.
6. Se `success === false` na resposta → **400** com *"Falha na verificação do captcha. Tente novamente."*.
7. Se Enterprise: valida `score >= RECAPTCHA_SCORE_THRESHOLD` e `action === expectedAction`.
8. Se `success === true` → segue o fluxo normal (validar campos, salvar lead).

---

## 4. Resumo

| Item | Valor / Observação |
|------|--------------------|
| Campo do token no request | `g-recaptcha-response` (string no JSON do body) |
| Tipo | reCAPTCHA Enterprise (invisível, action submit) |
| Verificação Enterprise | `assessments` com `riskAnalysis.score` e `expectedAction` |
| Verificação siteverify | Fallback para v2/v3 |
| Decisão | Aceitar lead apenas se `success === true` (e score no Enterprise) |
