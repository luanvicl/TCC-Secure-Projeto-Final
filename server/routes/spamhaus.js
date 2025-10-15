// TCC Secure - Rota Spamhaus
// Autor: Luan Ladeira Victoni
// Proxy para verificação Spamhaus (DNS-based blacklist)

import express from 'express';
import dns from 'dns';
import logger from '../lib/logger.js';
import normalizer from '../lib/api-normalizer.js';

const dnsPromises = dns.promises;
const router = express.Router();

// NOTA: Spamhaus oferece consultas DNS públicas gratuitas
// Para uso comercial, é necessário licença. Para TCC/acadêmico, uso público é aceitável.
// Variável opcional: SPAMHAUS_KEY (para APIs comerciais)
const API_KEY = process.env.SPAMHAUS_KEY;

/**
 * POST /api/check/spamhaus
 * Body: { url: string }
 * 
 * Verifica se domínio está listado no Spamhaus DBL
 */
router.post('/', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({
      source: 'Spamhaus',
      status: 'error',
      data: { message: 'URL é obrigatória' }
    });
  }

  try {
    // Extrair domínio da URL
    const domain = extractDomain(url);
    
    if (!domain) {
      return res.json({
        source: 'Spamhaus',
        status: 'error',
        data: { message: 'Domínio inválido' }
      });
    }

    logger.apiCall('Spamhaus', `DBL lookup: ${domain}`);

    // Consultar Spamhaus DBL (Domain Block List) via DNS
    // Formato: dominio.dbl.spamhaus.org
    const dblQuery = `${domain}.dbl.spamhaus.org`;

    let isListed = false;
    let listName = null;

    try {
      const addresses = await dnsPromises.resolve4(dblQuery);
      
      // Se resolver, o domínio está listado
      // Códigos de retorno Spamhaus:
      // 127.0.1.2 - spam domain
      // 127.0.1.4 - phish domain
      // 127.0.1.5 - malware domain
      // 127.0.1.6 - botnet C&C domain
      
      if (addresses && addresses.length > 0) {
        isListed = true;
        listName = interpretSpamhausCode(addresses[0]);
      }
    } catch (dnsError) {
      // NXDOMAIN = não listado (comportamento esperado para domínios limpos)
      if (dnsError.code === 'ENOTFOUND' || dnsError.code === 'ENODATA') {
        isListed = false;
      } else {
        throw dnsError;
      }
    }

    const result = {
      listed: isListed,
      list_name: listName
    };

    const normalized = normalizer.normalizeSpamhaus(result);
    logger.apiResponse('Spamhaus', normalized);

    res.json(normalized);

  } catch (error) {
    logger.apiError('Spamhaus', error);
    res.json(normalizer.normalizeError('Spamhaus', error));
  }
});

/**
 * Extrai domínio limpo de uma URL
 */
function extractDomain(url) {
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `http://${url}`);
    return urlObj.hostname;
  } catch {
    // Tentar extrair domínio básico
    const match = url.match(/(?:https?:\/\/)?(?:www\.)?([^\/\?]+)/i);
    return match ? match[1] : null;
  }
}

/**
 * Interpreta código de retorno do Spamhaus
 */
function interpretSpamhausCode(ip) {
  const codes = {
    '127.0.1.2': 'Spam Domain',
    '127.0.1.4': 'Phishing Domain',
    '127.0.1.5': 'Malware Domain',
    '127.0.1.6': 'Botnet C&C Domain',
    '127.0.1.102': 'Abused Legit Spam',
    '127.0.1.103': 'Abused Spammed Redirector',
    '127.0.1.104': 'Abused Legit Phishing',
    '127.0.1.105': 'Abused Legit Malware',
    '127.0.1.106': 'Abused Legit Botnet C&C'
  };

  return codes[ip] || 'Spamhaus Blacklist';
}

export default router;

/**
 * DOCUMENTAÇÃO SPAMHAUS:
 * https://www.spamhaus.org/organization/dnsblusage/
 * 
 * USO PÚBLICO vs COMERCIAL:
 * - Uso público (DNS): gratuito para uso pessoal/acadêmico
 * - Limite: ~300k consultas/dia
 * - Para uso comercial: necessário licença paga
 * 
 * IMPORTANTE PARA TCC:
 * - Mencionar na documentação que é uso educacional
 * - Respeitar limites de consulta
 * - Para produção real, considerar licença comercial
 * 
 * ALTERNATIVAS:
 * Se houver problemas com Spamhaus, pode-se usar:
 * - Barracuda RBL
 * - SURBL
 * - URIBL
 */