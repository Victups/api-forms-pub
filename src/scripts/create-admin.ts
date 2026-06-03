import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import dotenv from 'dotenv';

dotenv.config();

async function createAdmin() {
  try {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    if (!username || !password) {
      console.error('❌ ADMIN_USERNAME e ADMIN_PASSWORD devem estar configurados no .env');
      process.exit(1);
    }

    console.log('🔍 Verificando se o usuário admin existe...');

    // Verificar se o usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      console.log(`✅ Usuário "${username}" já existe!`);
      console.log(`   ID: ${existingUser.id}`);
      console.log(`   Criado em: ${existingUser.createdAt}`);
      console.log('\n💡 Para atualizar a senha, use: npm run update:admin-password');
    } else {
      console.log(`📝 Criando usuário "${username}"...`);

      // Hash da senha
      const hashedPassword = await bcrypt.hash(password, 10);

      // Criar o usuário
      const user = await prisma.user.create({
        data: {
          username,
          password: hashedPassword,
        },
      });

      console.log('✅ Usuário criado com sucesso!');
      console.log(`   Username: ${user.username}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Criado em: ${user.createdAt}`);
    }
  } catch (error) {
    console.error('❌ Erro ao criar usuário:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
