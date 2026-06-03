/**
 * Especificação OpenAPI (Swagger) da API
 */
export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'API Forms',
    description: 'API para recebimento de formulários e autenticação.',
    version: '1.0.0',
  },
  servers: [
    { url: '/', description: 'Servidor atual' },
  ],
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        description: 'Verifica se a API está em execução.',
        tags: ['Sistema'],
        responses: {
          200: {
            description: 'API funcionando',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    message: { type: 'string', example: 'API está funcionando' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/forms': {
      post: {
        summary: 'Enviar formulário',
        description: 'Registra um novo formulário (público, sem autenticação).',
        tags: ['Formulários'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['campaign', 'nome', 'telefone', 'email', 'perfil', 'objetivo', 'lgpd', 'g-recaptcha-response'],
                properties: {
                  campaign: {
                    type: 'string',
                    description: 'Identificador da campanha (ex: imoveisluxury, lancamento-serene). Permite distinguir leads de diferentes campanhas.',
                    example: 'imoveisluxury',
                  },
                  nome: { type: 'string', example: 'João Silva' },
                  telefone: { type: 'string', example: '11999999999' },
                  email: { type: 'string', format: 'email', example: 'joao@email.com' },
                  perfil: { type: 'string', enum: ['cliente', 'corretor'] },
                  objetivo: { type: 'string', enum: ['morar', 'investir'] },
                  lgpd: { type: 'boolean', example: true },
                  'g-recaptcha-response': {
                    type: 'string',
                    description: 'Token reCAPTCHA v2 (obrigatório validar no backend)',
                    example: '03AGdBq24PBC...',
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Formulário criado com sucesso',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    data: { $ref: '#/components/schemas/FormSubmission' },
                  },
                },
              },
            },
          },
          400: {
            description: 'Dados inválidos ou captcha inválido',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: {
                      type: 'string',
                      example: 'Captcha inválido ou não preenchido.',
                    },
                  },
                },
              },
            },
          },
          429: { description: 'Muitos envios (rate limit). Tente em alguns minutos.' },
          500: { description: 'Erro interno do servidor' },
        },
      },
      get: {
        summary: 'Listar formulários',
        description: 'Lista formulários com paginação (requer token JWT). Filtre por campanha com ?campaign=slug.',
        tags: ['Formulários'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Página' },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Itens por página (máx. 100)' },
          { name: 'campaign', in: 'query', schema: { type: 'string' }, description: 'Filtrar por identificador da campanha' },
        ],
        responses: {
          200: {
            description: 'Lista paginada',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    total: { type: 'integer' },
                    page: { type: 'integer' },
                    limit: { type: 'integer' },
                    totalPages: { type: 'integer' },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/FormSubmission' },
                    },
                  },
                },
              },
            },
          },
          401: { description: 'Não autorizado' },
        },
      },
    },
    '/api/forms/{id}': {
      get: {
        summary: 'Buscar formulário por ID',
        description: 'Retorna um formulário pelo ID (requer token JWT).',
        tags: ['Formulários'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', description: 'ID do formulário' } },
        ],
        responses: {
          200: {
            description: 'Formulário encontrado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { data: { $ref: '#/components/schemas/FormSubmission' } },
                },
              },
            },
          },
          401: { description: 'Não autorizado' },
          404: { description: 'Formulário não encontrado' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        summary: 'Registrar usuário',
        description: 'Cria um novo usuário (útil para criar o primeiro admin).',
        tags: ['Autenticação'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'password'],
                properties: {
                  username: { type: 'string', example: 'admin' },
                  password: { type: 'string', example: 'senha123' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Usuário criado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          400: { description: 'Dados inválidos' },
          409: { description: 'Username já existe' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        summary: 'Login',
        description: 'Autentica e retorna um token JWT.',
        tags: ['Autenticação'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'password'],
                properties: {
                  username: { type: 'string', example: 'admin' },
                  password: { type: 'string', example: 'senha123' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login realizado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    token: { type: 'string' },
                  },
                },
              },
            },
          },
          400: { description: 'Dados inválidos' },
          401: { description: 'Credenciais inválidas' },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token obtido em POST /api/auth/login',
      },
    },
    schemas: {
      FormSubmission: {
        type: 'object',
        properties: {
          id: { type: 'integer', description: 'ID numérico autoincrement' },
          campaign: { type: 'string', description: 'Identificador da campanha' },
          nome: { type: 'string' },
          telefone: { type: 'string' },
          email: { type: 'string' },
          perfil: { type: 'string', enum: ['cliente', 'corretor'] },
          objetivo: { type: 'string', enum: ['morar', 'investir'] },
          lgpd: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          username: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
};
