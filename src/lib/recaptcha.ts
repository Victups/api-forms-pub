import axios from 'axios';

const SITEVERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';

/** Resposta do siteverify (reCAPTCHA v3 retorna score e action) */
interface SiteVerifyResponse {
  success: boolean;
  score?: number; // v3: 0.0 = bot, 1.0 = humano
  action?: string; // v3: ação enviada no execute()
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

/** Resultado da verificação (success = aceitar lead) */
export interface RecaptchaVerifyResult {
  success: boolean;
  score?: number;
}

/**
 * Verifica o token reCAPTCHA v3 com a API siteverify do Google.
 * Usa score (0-1) e action para decisão de aceitar ou não o lead.
 *
 * Variáveis de ambiente:
 * - RECAPTCHA_SECRET_KEY: chave secreta v3 (obrigatória)
 * - RECAPTCHA_SCORE_THRESHOLD: score mínimo (0-1). Padrão: 0.5
 * - RECAPTCHA_EXPECTED_ACTION: action esperada. Padrão: submit
 */
export async function verifyRecaptcha(token: string): Promise<RecaptchaVerifyResult> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    throw new Error('RECAPTCHA_SECRET_KEY não configurada');
  }

  const params = new URLSearchParams({ secret, response: token });

  const { data } = await axios.post<SiteVerifyResponse>(SITEVERIFY_URL, params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 10000,
  });

  if (!data.success) {
    return { success: false };
  }

  // v3: validar score e action
  const threshold = parseFloat(process.env.RECAPTCHA_SCORE_THRESHOLD ?? '0.5');
  const expectedAction = process.env.RECAPTCHA_EXPECTED_ACTION || 'submit';

  const score = data.score ?? 1;
  const action = data.action;
  const scoreOk = score >= threshold;
  const actionOk = !action || action === expectedAction;

  const success = scoreOk && actionOk;

  return { success, score };
}
