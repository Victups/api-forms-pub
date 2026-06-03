import { PrismaClient } from '@prisma/client';

/**
 * Singleton do Prisma: em serverless (Vercel) evita criar muitas conexões
 * a cada invocação. Em dev não faz diferença.
 */
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
globalForPrisma.prisma = prisma;

export default prisma;
