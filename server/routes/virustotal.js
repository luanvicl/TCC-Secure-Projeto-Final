// TCC Secure - Rota VirusTotal
// Autor: Luan Ladeira Victoni
// Proxy para a API do VirusTotal

import express from 'express';
import axios from 'axios';
import logger from '../lib/logger.js';
import normalizer from '../lib/api-normalizer.js';

const router = express.Router();

// AQUI INSERIR CHAVE NO .env
// Variável: VT_API_KEY=sua_chave_aqui
const API_KEY = process.env.VT_API_KEY;

/**
 * POST /api/check/virustotal
 * Body: { url: string } ou { content: string }
 * 
 * Verifica URL ou hash no VirusTotal
 */
router.post('/', async (req, res) => {
  const { url, content } = req.body;

  // Validar credenciais
  if (!API_KEY) {
    logger.warning('[VirusTotal] API Key não configurada no .env');
    return res.json(normalizer.normalizeNotConfigured('VirusTotal'));
  }

  if (!url && !content) {
    return res.status(400).json({
      source: 'VirusTotal',
      status: 'error',
      data: { message: 'URL ou conteúdo é obrigatório' }
    });
  }

  try {
    logger.apiCall('VirusTotal', 'v2/url/report');

    // VirusTotal API v2 - Endpoint de verificação de URL
    const response = await axios.get('https://www.virustotal.com/vtapi/v2/url/report', {
      params: {
        apikey: API_KEY,
        resource: url || content
      },
      timeout: 10000
    });

    const normalized = normalizer.normalizeVirusTotal(response.data);
    logger.apiResponse('VirusTotal', normalized);

    res.json(normalized);

  } catch (error) {
    logger.apiError('VirusTotal', error);
    res.json(normalizer.normalizeError('VirusTotal', error));
  }
});

export default router;

/**
 * DOCUMENTAÇÃO VIRUSTOTAL API:
 * https://developers.virustotal.com/reference/overview
 * 
 * COMO OBTER A CHAVE:
 * 1. Criar conta em https://www.virustotal.com/
 * 2. Acessar perfil -> API Key
 * 3. Copiar chave e adicionar no .env como VT_API_KEY=sua_chave
 * 
 * LIMITES (free tier):
 * - 4 requisições por minuto
 * - 500 requisições por dia
 * 
 * IMPORTANTE: A API v2 está em processo de deprecação.
 * Para uso em produção, migrar para v3.
 */