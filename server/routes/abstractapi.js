// TCC Secure - Rota AbstractAPI
// Autor: Luan Ladeira Victoni
// Proxy para a API do AbstractAPI Email Validation

import express from 'express';
import axios from 'axios';
import logger from '../lib/logger.js';
import normalizer from '../lib/api-normalizer.js';

const router = express.Router();

// AQUI INSERIR CHAVE NO .env
// Variável: ABSTRACTAPI_KEY=sua_chave_aqui
const API_KEY = process.env.ABSTRACTAPI_KEY;

/**
 * POST /api/check/abstractapi
 * Body: { email: string } ou { emails: string[] }
 * 
 * Verifica reputação de e-mail(s) usando AbstractAPI
 */
router.post('/', async (req, res) => {
  const { email, emails } = req.body;

  // Validar credenciais
  if (!API_KEY) {
    logger.warning('[AbstractAPI] API Key não configurada no .env');
    return res.json(normalizer.normalizeNotConfigured('AbstractAPI'));
  }

  // Aceitar tanto email único quanto lista de emails
  const emailsToCheck = emails || (email ? [email] : []);

  if (!emailsToCheck.length) {
    return res.status(400).json({
      source: 'AbstractAPI',
      status: 'error',
      data: { message: 'E-mail(s) é obrigatório' }
    });
  }

  try {
    logger.apiCall('AbstractAPI', emailsToCheck.join(', '));

    // Verificar todos os emails
    const results = await Promise.all(
      emailsToCheck.map(async (emailAddress) => {
        try {
          // AbstractAPI Email Validation API
          const response = await axios.get(
            'https://emailreputation.abstractapi.com/v1/',
            {
              params: {
                api_key: API_KEY,
                email: emailAddress
              },
              timeout: 10000
            }
          );

          return {
            email: emailAddress,
            ...response.data
          };
        } catch (error) {
          logger.apiError('AbstractAPI', error);
          return {
            email: emailAddress,
            error: true,
            message: error.message
          };
        }
      })
    );

    const normalized = normalizer.normalizeAbstractAPI(results);
    logger.apiResponse('AbstractAPI', normalized);

    res.json(normalized);

  } catch (error) {
    logger.apiError('AbstractAPI', error);
    res.json(normalizer.normalizeError('AbstractAPI', error));
  }
});

export default router;

/**
 * DOCUMENTAÇÃO ABSTRACTAPI:
 * https://www.abstractapi.com/api/email-verification-validation-api
 * 
 * COMO OBTER A CHAVE:
 * 1. Criar conta em https://app.abstractapi.com/users/signup
 * 2. Acessar https://app.abstractapi.com/api/email-validation/
 * 3. Copiar a API Key
 * 4. Adicionar no .env como ABSTRACTAPI_KEY=sua_chave
 * 
 * ENDPOINT:
 * GET https://emailvalidation.abstractapi.com/v1/?api_key={API_KEY}&email={email}
 * 
 * RESPOSTA INCLUÍ:
 * - is_valid_format: estrutura do email é válida
 * - deliverability: e-mail pode receber mensagens (DELIVERABLE, UNDELIVERABLE, UNKNOWN)
 * - quality_score: pontuação de qualidade (0-1)
 * - is_disposable_email: email temporário/descartável
 * - is_free_email: provedor gratuito (Gmail, Hotmail, etc)
 * - is_role_email: e-mail de função (info@, admin@, etc)
 * 
 * LIMITES (free tier):
 * - 100 requisições por mês
 */
