import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';

export async function createAdminIfNotExists() {
  try {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    if (!username || !password) {
      console.log('⚠️  ADMIN_USERNAME e ADMIN_PASSWORD não configurados no .env');
      console.log('💡 O usuário admin não será criado automaticamente');
      return;
    }

    // Verificar se o usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      console.log(`✅ Usuário admin "${username}" já existe`);
    } else {
      console.log(`📝 Criando usuário admin "${username}"...`);

      // Hash da senha
      const hashedPassword = await bcrypt.hash(password, 10);

      // Criar o usuário
      const user = await prisma.user.create({
        data: {
          username,
          password: hashedPassword,
        },
      });

      console.log(`✅ Usuário admin "${username}" criado com sucesso!`);
    }
  } catch (error) {
    console.error('❌ Erro ao criar usuário admin:', error);
    // Não interrompe a inicialização do servidor
  }
}
