import { Router, Request, Response } from 'express';
import { createFormSchema } from '../dto/create-form.dto';
import prisma from '../lib/prisma';
import { verifyRecaptcha } from '../lib/recaptcha';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { rateLimitForms } from '../middleware/rate-limit-forms';

const router = Router();

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// POST - Criar formulário (público, com rate limit para campanha)
// Frontend envia JSON com: campaign, nome, telefone, email, perfil, objetivo, lgpd e opcionalmente 'g-recaptcha-response'
// Se RECAPTCHA_REQUIRED=true (env), token é obrigatório; caso contrário o backend aceita envio sem captcha.
const RECAPTCHA_REQUIRED = process.env.RECAPTCHA_REQUIRED === 'true';

router.post('/', rateLimitForms, async (req: Request, res: Response) => {
  try {
    const recaptchaToken =
      typeof req.body?.['g-recaptcha-response'] === 'string'
        ? req.body['g-recaptcha-response'].trim()
        : '';

    if (!recaptchaToken) {
      if (RECAPTCHA_REQUIRED) {
        return res.status(400).json({
          error: 'Captcha inválido ou não preenchido.',
        });
      }
      // Token ausente e captcha não obrigatório: segue sem verificar
    } else {
      let recaptchaResult;
      try {
        recaptchaResult = await verifyRecaptcha(recaptchaToken);
      } catch (err: any) {
        console.error('Erro ao verificar reCAPTCHA:', err?.message ?? err);
        return res.status(503).json({
          error: 'Verificação de segurança temporariamente indisponível. Tente novamente mais tarde.',
        });
      }
      if (!recaptchaResult.success) {
        return res.status(400).json({
          error: 'Falha na verificação do captcha. Tente novamente.',
        });
      }
    }

    const validatedData = createFormSchema.parse(req.body);

    const formSubmission = await prisma.formSubmission.create({
      data: {
        campaign: validatedData.campaign,
        nome: validatedData.nome,
        telefone: validatedData.telefone,
        email: validatedData.email,
        perfil: validatedData.perfil,
        objetivo: validatedData.objetivo,
        lgpd: validatedData.lgpd,
      },
    });

    return res.status(201).json({
      message: 'Formulário enviado com sucesso!',
      data: formSubmission,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Dados inválidos',
        details: error.errors,
      });
    }

    console.error('Erro ao criar formulário:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor',
    });
  }
});

// GET - Listar formulários (autenticado, com paginação e filtro por campanha)
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page), 10) || 1);
    const limit = Math.min(
      MAX_LIMIT,
      Math.max(1, parseInt(String(req.query.limit), 10) || DEFAULT_LIMIT)
    );
    const skip = (page - 1) * limit;
    const campaign = typeof req.query.campaign === 'string' ? req.query.campaign.trim() : undefined;

    const where = campaign ? { campaign } : {};

    const [forms, total] = await Promise.all([
      prisma.formSubmission.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.formSubmission.count({ where }),
    ]);

    return res.json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: forms,
    });
  } catch (error) {
    console.error('Erro ao listar formulários:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor',
    });
  }
});

// GET - Buscar formulário por ID (COM autenticação)
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const form = await prisma.formSubmission.findUnique({
      where: { id },
    });

    if (!form) {
      return res.status(404).json({
        error: 'Formulário não encontrado',
      });
    }

    return res.json({
      data: form,
    });
  } catch (error) {
    console.error('Erro ao buscar formulário:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor',
    });
  }
});

export { router as formRoutes };
