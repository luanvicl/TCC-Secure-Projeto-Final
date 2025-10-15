// TCC Secure - Rota PhishTank
// Autor: Luan Ladeira Victoni
// Proxy para a API do PhishTank

import express from 'express';
import axios from 'axios';
import logger from '../lib/logger.js';
import normalizer from '../lib/api-normalizer.js';

const router = express.Router();

// AQUI INSERIR CHAVE NO .env
// Variável: PHISHTANK_API_KEY=sua_chave_aqui
const API_KEY = process.env.PHISHTANK_API_KEY;

/**
 * POST /api/check/phishtank
 * Body: { url: string }
 * 
 * Verifica se URL está na base de phishing do PhishTank
 */
router.post('/', async (req, res) => {
  const { url } = req.body;

  // Validar credenciais
  if (!API_KEY) {
    logger.warning('[PhishTank] API Key não configurada no .env');
    return res.json(normalizer.normalizeNotConfigured('PhishTank'));
  }

  if (!url) {
    return res.status(400).json({
      source: 'PhishTank',
      status: 'error',
      data: { message: 'URL é obrigatória' }
    });
  }

  try {
    logger.apiCall('PhishTank', 'checkurl');

    // PhishTank API - Verificação de URL
    const response = await axios.post(
      'https://checkurl.phishtank.com/checkurl/',
      new URLSearchParams({
        url: url,
        format: 'json',
        app_key: API_KEY
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 10000
      }
    );

    const normalized = normalizer.normalizePhishTank(response.data);
    logger.apiResponse('PhishTank', normalized);

    res.json(normalized);

  } catch (error) {
    logger.apiError('PhishTank', error);
    res.json(normalizer.normalizeError('PhishTank', error));
  }
});

export default router;

/**
 * DOCUMENTAÇÃO PHISHTANK API:
 * https://www.phishtank.com/api_info.php
 * 
 * COMO OBTER A CHAVE:
 * 1. Criar conta em https://www.phishtank.com/
 * 2. Solicitar API key no formulário de registro
 * 3. Adicionar no .env como PHISHTANK_API_KEY=sua_chave
 * 
 * NOTA: PhishTank pode ter requisitos de uso acadêmico.
 * Para TCC, mencionar uso educacional na solicitação.
 */