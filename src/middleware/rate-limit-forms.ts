import { rateLimit } from 'express-rate-limit';

/**
 * Rate limit para envio de formulários (campanha).
 * Evita spam e abuso: por IP, limite por minuto configurável.
 */
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minuto
const RATE_LIMIT_MAX = parseInt(process.env.RATE_LIMIT_FORMS_MAX ?? '20', 10); // 20 envios/min por IP

export const rateLimitForms = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX,
  message: {
    error: 'Muitos envios. Tente novamente em alguns minutos.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
