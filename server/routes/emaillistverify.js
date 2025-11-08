// TCC Secure - Rota EmailListVerify
// Autor: Luan Ladeira Victoni
// Corrigido conforme documentação oficial (https://api.emaillistverify.com/api-doc)

import express from 'express';
import axios from 'axios';
import logger from '../lib/logger.js';
import normalizer from '../lib/api-normalizer.js';

const router = express.Router();

// Variável de ambiente com sua chave
const API_KEY = process.env.EMAIL_LIST_VERIFY_KEY;

router.post('/', async (req, res) => {
  const { email, emails } = req.body;

  if (!API_KEY) {
    logger.warning('[EmailListVerify] API_KEY não configurada no .env');
    return res.json(normalizer.normalizeNotConfigured('EmailListVerify'));
  }

  const emailsToCheck = emails || (email ? [email] : []);
  if (!emailsToCheck.length) {
    return res.status(400).json({
      source: 'EmailListVerify',
      status: 'error',
      data: { message: 'E-mail(s) é obrigatório' },
    });
  }

  try {
    const results = [];

    for (const emailAddress of emailsToCheck) {
      try {
        logger.apiCall('EmailListVerify', emailAddress);

        // Faz a chamada GET oficial do endpoint /verifyEmailDetailed
        const response = await axios.get(
          `https://api.emaillistverify.com/api/verifyEmailDetailed?secret=${API_KEY}&email=${encodeURIComponent(emailAddress)}`
        );

        // A resposta é um objeto único, não um array
        const result = response.data;
        results.push(result);

      } catch (err) {
        logger.apiError('EmailListVerify', err);
        results.push({
          email: emailAddress,
          error: true,
          message: err.message,
        });
      }
    }

    const normalized = normalizer.normalizeEmailListVerify(results);
    logger.apiResponse('EmailListVerify', normalized);
    res.json(normalized);

  } catch (error) {
    logger.apiError('EmailListVerify', error);
    res.json(normalizer.normalizeError('EmailListVerify', error));
  }
});

export default router;
