// TCC Secure - Rota Verifalia
// Autor: Luan Ladeira Victoni
// Proxy completo com polling conforme documentação oficial

import express from 'express';
import axios from 'axios';
import logger from '../lib/logger.js';
import normalizer from '../lib/api-normalizer.js';

const router = express.Router();

const USERNAME = process.env.VERIFALIA_USERNAME;
const PASSWORD = process.env.VERIFALIA_PASSWORD;

// Função para aguardar o job terminar
async function waitForCompletion(jobId, authToken) {
  const maxAttempts = 20;
  const delay = 3000; // 3 segundos
  let attempts = 0;

  while (attempts < maxAttempts) {
    try {
      const response = await axios.get(
        `https://api.verifalia.com/v2.4/email-validations/${jobId}`,
        {
          headers: {
            Authorization: `Basic ${authToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const status = response.data?.overview?.status;
      if (status === 'Completed') {
        return response.data;
      }

      // Se ainda não terminou, espera e tenta novamente
      await new Promise(res => setTimeout(res, delay));
      attempts++;
    } catch (err) {
      logger.apiError('Verifalia polling', err);
      throw err;
    }
  }

  throw new Error('Timeout: Verificação do Verifalia não foi concluída a tempo.');
}

router.post('/', async (req, res) => {
  const { email, emails } = req.body;

  if (!USERNAME || !PASSWORD) {
    logger.warning('[Verifalia] Credenciais não configuradas no .env');
    return res.json(normalizer.normalizeNotConfigured('Verifalia'));
  }

  const emailsToCheck = emails || (email ? [email] : []);
  if (!emailsToCheck.length) {
    return res.status(400).json({
      source: 'Verifalia',
      status: 'error',
      data: { message: 'E-mail(s) é obrigatório' },
    });
  }

  try {
    const authToken = Buffer.from(`${USERNAME}:${PASSWORD}`).toString('base64');
    logger.apiCall('Verifalia', emailsToCheck.join(', '));

    const results = [];

    for (const emailAddress of emailsToCheck) {
      try {
        // 1️⃣ Cria o job
        const postResponse = await axios.post(
          'https://api.verifalia.com/v2.4/email-validations',
          { entries: [{ inputData: emailAddress }] },
          {
            headers: {
              Authorization: `Basic ${authToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const jobId = postResponse.data?.overview?.id;
        if (!jobId) throw new Error('Verifalia não retornou um ID de job.');

        // 2️⃣ Espera o job completar
        const completedJob = await waitForCompletion(jobId, authToken);

        // 3️⃣ Extrai o resultado final
        const entry = completedJob.entries?.data?.[0];
        results.push({
          email: emailAddress,
          classification: entry?.classification || 'Unknown',
          hasInternationalDomainName: entry?.hasInternationalDomainName || false,
          status: entry?.status,
        });
      } catch (err) {
        logger.apiError('Verifalia', err);
        results.push({
          email: emailAddress,
          error: true,
          message: err.message,
        });
      }
    }

    // Normaliza corretamente agora com o resultado final
    const normalized = normalizer.normalizeVerifalia(results);
    logger.apiResponse('Verifalia', normalized);
    res.json(normalized);

  } catch (error) {
    logger.apiError('Verifalia', error);
    res.json(normalizer.normalizeError('Verifalia', error));
  }
});

export default router;

/**
 * DOCUMENTAÇÃO VERIFALIA:
 * https://verifalia.com/developers/email-verifications/retrieving-jobs
 * 
 * Fluxo correto:
 * 1️⃣ POST /email-validations → cria o job e retorna o ID.
 * 2️⃣ GET /email-validations/{id} → aguarda status "Completed".
 * 3️⃣ Lê os dados de entries.data[0].classification.
 */
