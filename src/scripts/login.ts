import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

async function login() {
  try {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    const apiUrl = process.env.API_URL || 'http://localhost:3000';

    if (!username || !password) {
      console.error('❌ ADMIN_USERNAME e ADMIN_PASSWORD devem estar configurados no .env');
      process.exit(1);
    }

    console.log('🔐 Fazendo login...');
    console.log(`   Username: ${username}`);
    console.log(`   API: ${apiUrl}`);

    const response = await axios.post(`${apiUrl}/api/auth/login`, {
      username,
      password,
    });

    if (response.data.token) {
      console.log('\n✅ Login realizado com sucesso!\n');
      console.log('═'.repeat(80));
      console.log('📋 TOKEN JWT:');
      console.log('═'.repeat(80));
      console.log(response.data.token);
      console.log('═'.repeat(80));
      console.log('\n📝 Exemplo de uso no Insomnia/Postman:');
      console.log('   Header: Authorization');
      console.log('   Value: Bearer ' + response.data.token);
      console.log('\n📋 Exemplo de uso no cURL:');
      console.log(`   curl -H "Authorization: Bearer ${response.data.token}" \\`);
      console.log('        http://localhost:3000/api/forms');
      console.log('\n' + '═'.repeat(80));
    } else {
      console.error('❌ Token não recebido na resposta');
      process.exit(1);
    }
  } catch (error: any) {
    if (error.response) {
      console.error('❌ Erro ao fazer login:');
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Mensagem: ${error.response.data.error || error.response.data.message}`);
    } else {
      console.error('❌ Erro ao conectar com a API:', error.message);
      console.error('💡 Verifique se o servidor está rodando (npm run dev)');
    }
    process.exit(1);
  }
}

login();
