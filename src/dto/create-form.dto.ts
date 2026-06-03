import { z } from 'zod';

export const createFormSchema = z.object({
  campaign: z.string().min(1, 'Identificador da campanha é obrigatório'),
  nome: z.string().min(1, 'Nome é obrigatório'),
  telefone: z.string().min(1, 'Telefone é obrigatório'),
  email: z.string().email('E-mail inválido'),
  perfil: z.enum(['cliente', 'corretor'], {
    errorMap: () => ({ message: 'Perfil deve ser "cliente" ou "corretor"' }),
  }),
  objetivo: z.enum(['morar', 'investir'], {
    errorMap: () => ({ message: 'Objetivo deve ser "morar" ou "investir"' }),
  }),
  lgpd: z.boolean().refine((val) => val === true, {
    message: 'É necessário concordar com o LGPD',
  }),
});

export type CreateFormDto = z.infer<typeof createFormSchema>;
