// TCC Secure - Rota Google Safe Browsing
// Autor: Luan Ladeira Victoni
// Proxy para a API do Google Safe Browsing

import express from 'express';
import axios from 'axios';
import logger from '../lib/logger.js';
import normalizer from '../lib/api-normalizer.js';

const router = express.Router();

// AQUI INSERIR CHAVE NO .env
// Variável: SAFE_BROWSING_KEY=sua_chave_aqui
const API_KEY = process.env.SAFE_BROWSING_KEY;

/**
 * POST /api/check/safebrowsing
 * Body: { url: string }
 * 
 * Verifica URL usando Google Safe Browsing API
 */
router.post('/', async (req, res) => {
  let { url } = req.body;

  // Validar credenciais
  if (!API_KEY) {
    logger.warning('[SafeBrowsing] API Key não configurada no .env');
    return res.json(normalizer.normalizeNotConfigured('SafeBrowsing'));
  }

  if (!url) {
    return res.status(400).json({
      source: 'SafeBrowsing',
      status: 'error',
      data: { message: 'URL é obrigatória' }
    });
  }

  // Normalizar URL - Google Safe Browsing exige protocolo
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  try {
    logger.apiCall('SafeBrowsing', 'threatMatches:find');
    logger.debug(`[SafeBrowsing] Verificando URL: ${url}`);

    // Google Safe Browsing API v4 - Endpoint threatMatches:find
    const response = await axios.post(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${API_KEY}`,
      {
        client: {
          clientId: 'tcc-secure',
          clientVersion: '1.0.0'
        },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [
            { url: url }
          ]
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    const normalized = normalizer.normalizeSafeBrowsing(response.data);
    logger.apiResponse('SafeBrowsing', normalized);

    res.json(normalized);

  } catch (error) {
    logger.apiError('SafeBrowsing', error);
    res.json(normalizer.normalizeError('SafeBrowsing', error));
  }
});

export default router;

/**
 * DOCUMENTAÇÃO GOOGLE SAFE BROWSING API:
 * https://developers.google.com/safe-browsing/v4
 * 
 * COMO OBTER A CHAVE:
 * 1. Acessar Google Cloud Console: https://console.cloud.google.com/
 * 2. Criar novo projeto ou selecionar existente
 * 3. Ativar Safe Browsing API
 * 4. Criar credenciais (API Key)
 * 5. Adicionar no .env como SAFE_BROWSING_KEY=sua_chave
 * 
 * LIMITES (free tier):
 * - 10.000 requisições por dia
 * - Suficiente para uso acadêmico/TCC
 * 
 * IMPORTANTE: Restringir a chave apenas para Safe Browsing API
 * nas configurações do Google Cloud Console para segurança.
 */
