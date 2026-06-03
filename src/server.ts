import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { formRoutes } from './routes/form.routes';
import { authRoutes } from './routes/auth.routes';
import { createAdminIfNotExists } from './scripts/create-admin-sync';
import { swaggerDocument } from './swagger';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS: suporta múltiplos domínios separados por vírgula (ex.: https://imoveisluxury.com.br,http://imoveisluxury.com.br)
const corsOrigin = process.env.CORS_ORIGIN || '*';
const corsOptions = {
  origin: corsOrigin.includes(',')
    ? corsOrigin.split(',').map((o) => o.trim()).filter(Boolean)
    : corsOrigin,
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

// Spec OpenAPI em JSON (para o Swagger UI carregar)
app.get('/api-docs/spec.json', (_, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerDocument);
});

// Swagger UI: página que carrega UI por CDN e a spec desta API (funciona em serverless/Vercel)
app.get('/api-docs', (_, res) => {
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>API Forms - Swagger</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-bundle.js" crossorigin></script>
  <script>
    SwaggerUIBundle({
      url: './spec.json',
      dom_id: '#swagger-ui',
      presets: [
        SwaggerUIBundle.presets.apis,
        SwaggerUIBundle.SwaggerUIStandalonePreset
      ],
      layout: "BaseLayout"
    });
  </script>
</body>
</html>`;
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API está funcionando' });
});

app.use('/api/forms', formRoutes);
app.use('/api/auth', authRoutes);

// Vercel: app exportado como handler; local: sobe servidor
if (!process.env.VERCEL) {
  createAdminIfNotExists().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
    });
  });
}

export default app;
