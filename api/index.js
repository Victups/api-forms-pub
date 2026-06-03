// Handler para Vercel serverless: encaminha todas as requisições ao Express
// dist/server.js é gerado pelo vercel-build (build:deploy + prisma migrate deploy)
const app = require('../dist/server.js').default || require('../dist/server.js');
module.exports = app;
