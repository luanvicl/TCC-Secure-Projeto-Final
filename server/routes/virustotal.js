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
    logger.apiCall('VirusTotal', 'v3/urls');

    // Primeiro, fazer encode da URL
    const urlToCheck = url || content;
    const urlId = Buffer.from(urlToCheck).toString('base64').replace(/=/g, '');

    // VirusTotal API v3 - Endpoint de análise de URL
    const response = await axios.get(`https://www.virustotal.com/api/v3/urls/${urlId}`, {
      headers: {
        'x-apikey': API_KEY
      },
      timeout: 10000
    });

    const normalized = normalizer.normalizeVirusTotal(response.data);
    logger.apiResponse('VirusTotal', normalized);

    res.json(normalized);

  } catch (error) {
    // Se a URL não foi encontrada (404), submeter para análise
    if (error.response && error.response.status === 404) {
      try {
        logger.apiCall('VirusTotal', 'v3/urls [submit]');
        
        const submitResponse = await axios.post(
          'https://www.virustotal.com/api/v3/urls',
          new URLSearchParams({ url: url || content }),
          {
            headers: {
              'x-apikey': API_KEY,
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            timeout: 10000
          }
        );

        // URL submetida com sucesso, retornar como "em análise"
        return res.json({
          source: 'VirusTotal',
          status: 'ok',
          data: {
            positives: 0,
            total: 0,
            message: 'URL submetida para análise. Aguarde alguns minutos e tente novamente.'
          },
          timestamp: new Date().toISOString()
        });
      } catch (submitError) {
        logger.apiError('VirusTotal', submitError);
        return res.json(normalizer.normalizeError('VirusTotal', submitError));
      }
    }
    
    logger.apiError('VirusTotal', error);
    res.json(normalizer.normalizeError('VirusTotal', error));
  }
});

export default router;

/**
 * DOCUMENTAÇÃO VIRUSTOTAL API v3:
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
 * API v3 ENDPOINTS:
 * - GET /api/v3/urls/{id} - Obter relatório de URL
 * - POST /api/v3/urls - Submeter URL para análise
 * 
 * AUTENTICAÇÃO: Header x-apikey
 */
