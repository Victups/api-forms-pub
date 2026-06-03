import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import dotenv from 'dotenv';

dotenv.config();

async function updateAdminPassword() {
  try {
    const username = 'admin';
    const newPassword = '@Lux2k26 ';

    // Buscar o usuário
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      console.error(`❌ Usuário "${username}" não encontrado!`);
      console.log('💡 Dica: Crie o usuário primeiro usando POST /api/auth/register');
      process.exit(1);
    }

    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Atualizar a senha
    await prisma.user.update({
      where: { username },
      data: { password: hashedPassword },
    });

    console.log('✅ Senha do usuário admin atualizada com sucesso!');
    console.log(`   Username: ${username}`);
    console.log(`   Nova senha: ${newPassword}`);
  } catch (error) {
    console.error('❌ Erro ao atualizar senha:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

updateAdminPassword();
