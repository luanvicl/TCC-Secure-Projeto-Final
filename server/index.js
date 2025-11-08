// TCC Secure - Backend Server
// Autor: Luan Ladeira Victoni
// Proxy para APIs de verificação de phishing e dashboard local

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from './lib/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.http(req.method, req.path, res.statusCode);
  });
  next();
});

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Importar rotas
import virusTotalRoute from './routes/virustotal.js';
import safeBrowsingRoute from './routes/safebrowsing.js';
import spamhausRoute from './routes/spamhaus.js';
import abstractApiRoute from './routes/abstractapi.js';
import verifaliaRoute from './routes/verifalia.js';
import emailListVerifyRoute from './routes/emaillistverify.js';

app.use('/api/check/virustotal', virusTotalRoute);
app.use('/api/check/safebrowsing', safeBrowsingRoute);
app.use('/api/check/spamhaus', spamhausRoute);
app.use('/api/check/abstractapi', abstractApiRoute);
app.use('/api/check/verifalia', verifaliaRoute);
app.use('/api/check/emaillistverify', emailListVerifyRoute);

// Rota simplificada para verificação automática de URL (usada pela extensão)
app.post('/api/check-url', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL é obrigatória' });
  }

  logger.info(`[CHECK-URL] Verificação automática de URL: ${url}`);

  try {
    const axios = (await import('axios')).default;
    const baseURL = `http://localhost:${PORT}`;
    
    // Fazer chamadas paralelas para todas as APIs
    const results = await Promise.all([
      axios.post(`${baseURL}/api/check/virustotal`, { url }).catch(e => ({ data: { status: 'error', error: e.message } })),
      axios.post(`${baseURL}/api/check/safebrowsing`, { url }).catch(e => ({ data: { status: 'error', error: e.message } })),
      axios.post(`${baseURL}/api/check/spamhaus`, { url }).catch(e => ({ data: { status: 'error', error: e.message } }))
    ]);

    // Normalizar resultados
    const detalhes = {};
    results.forEach(result => {
      if (result.data && result.data.source) {
        detalhes[result.data.source] = result.data;
      }
    });

    // Aplicar algoritmo de decisão
    const { default: decision } = await import('./lib/decision.js');
    const veredito = decision.analyzeResults(detalhes);

    logger.info(`[CHECK-URL] Veredito: ${veredito.veredito}`);

    res.json({
      veredito: veredito.veredito,
      justificativa: veredito.justificativa,
      detalhes,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error(`[CHECK-URL] Erro ao verificar URL: ${error.message}`);
    res.status(500).json({ error: 'Erro ao verificar URL' });
  }
});

// ===============================================
// 🔹 ROTA AGREGADORA CORRIGIDA (Principal)
// ===============================================
app.post('/api/check/aggregate', async (req, res) => {
  const { url, recipients } = req.body;
  const isEmailCheck = !!recipients && (!url || recipients.length > 0);

  logger.info(`[AGGREGATE] Iniciando verificação agregada (${isEmailCheck ? 'E-mail' : 'URL'})`);

  try {
    const axios = (await import('axios')).default;
    const baseURL = `http://localhost:${PORT}`;
    const promises = [];

    // ======================
    // 🔹 Verificação de URL
    // ======================
    if (!isEmailCheck && url) {
      promises.push(
        axios.post(`${baseURL}/api/check/virustotal`, { url })
          .catch(e => ({ data: { status: 'error', error: e.message, source: 'VirusTotal' } })),

        axios.post(`${baseURL}/api/check/safebrowsing`, { url })
          .catch(e => ({ data: { status: 'error', error: e.message, source: 'SafeBrowsing' } })),

        axios.post(`${baseURL}/api/check/spamhaus`, { url })
          .catch(e => ({ data: { status: 'error', error: e.message, source: 'Spamhaus' } }))
      );
    }

    // ==========================
    // 🔹 Verificação de E-MAILS
    // ==========================
    if (isEmailCheck && recipients) {
      const arr = Array.isArray(recipients) ? recipients : [recipients];
      const emailList = arr.map(e => String(e).trim()).filter(e => /.+@.+\..+/.test(e));
      const uniqueEmails = [...new Set(emailList)];

      logger.info(`[AGGREGATE] Emails a verificar: ${uniqueEmails.join(', ') || 'nenhum'}`);

      if (uniqueEmails.length > 0) {
        promises.push(
          axios.post(`${baseURL}/api/check/abstractapi`, { emails: uniqueEmails })
            .catch(e => ({ data: { status: 'error', error: e.message, source: 'AbstractAPI' } })),

          axios.post(`${baseURL}/api/check/verifalia`, { emails: uniqueEmails })
            .catch(e => ({ data: { status: 'error', error: e.message, source: 'Verifalia' } })),

          axios.post(`${baseURL}/api/check/emaillistverify`, { emails: uniqueEmails })
            .catch(e => ({ data: { status: 'error', error: e.message, source: 'EmailListVerify' } }))
        );
      }
    }

    // =====================
    // 🔹 Execução paralela
    // =====================
    const results = await Promise.all(promises);
    const detalhes = {};

    results.forEach(result => {
      if (result.data && result.data.source) {
        detalhes[result.data.source] = result.data;
      }
    });

    // =====================
    // 🔹 Aplicar decisão
    // =====================
    const { default: decision } = await import('./lib/decision.js');
    const veredito = decision.analyzeResults(detalhes);

    // =====================
    // 🔹 Resultado final
    // =====================
    res.json({
      tipo: isEmailCheck ? 'email' : 'url', // 👈 ESSENCIAL para o popup.js
      veredito: veredito.veredito,
      justificativa: veredito.justificativa,
      detalhes,
      timestamp: new Date().toISOString()
    });

    logger.info(`[AGGREGATE] ✅ Veredito: ${veredito.veredito}`);

  } catch (error) {
    logger.error(`[AGGREGATE] ❌ Erro: ${error.message}`);

    res.status(500).json({
      tipo: isEmailCheck ? 'email' : 'url',
      veredito: 'Erro',
      justificativa: 'Erro ao processar verificação agregada',
      error: error.message
    });
  }
});

// ===============================================
// 🔹 STATUS DO BACKEND E CHAVES CONFIGURADAS
// ===============================================
app.get('/api/status', async (req, res) => {
  const fs = (await import('fs')).default;
  const logsPath = path.join(__dirname, '../logs/notas.log');
  
  let recentLogs = [];
  if (fs.existsSync(logsPath)) {
    const logs = fs.readFileSync(logsPath, 'utf-8').split('\n');
    recentLogs = logs.slice(-20).filter(line => line.trim());
  }

  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    environment: {
      VT_API_KEY: process.env.VT_API_KEY ? 'Configurada' : 'NÃO CONFIGURADA',
      SAFE_BROWSING_KEY: process.env.SAFE_BROWSING_KEY ? 'Configurada' : 'NÃO CONFIGURADA',
      SPAMHAUS_KEY: process.env.SPAMHAUS_KEY ? 'Configurada' : 'Opcional',
      ABSTRACTAPI_KEY: process.env.ABSTRACTAPI_KEY ? 'Configurada' : 'NÃO CONFIGURADA',
      VERIFALIA_USERNAME: process.env.VERIFALIA_USERNAME ? 'Configurada' : 'NÃO CONFIGURADA',
      VERIFALIA_PASSWORD: process.env.VERIFALIA_PASSWORD ? 'Configurada' : 'NÃO CONFIGURADA',
      EMAIL_LIST_VERIFY_KEY: process.env.EMAIL_LIST_VERIFY_KEY ? 'Configurada' : 'NÃO CONFIGURADA'
    },
    recentLogs
  });
});

app.listen(PORT, () => {
  logger.separator();
  logger.success(`TCC SECURE BACKEND INICIADO`);
  logger.separator();
  logger.info(`Servidor: http://localhost:${PORT}`);
  logger.info(`Dashboard: http://localhost:${PORT}`);
  logger.info(`API: http://localhost:${PORT}/api/*`);
  logger.separator();
  
  const credentials = [
    { name: 'VirusTotal', key: process.env.VT_API_KEY },
    { name: 'SafeBrowsing', key: process.env.SAFE_BROWSING_KEY },
    { name: 'Spamhaus', key: process.env.SPAMHAUS_KEY },
    { name: 'AbstractAPI', key: process.env.ABSTRACTAPI_KEY },
    { name: 'Verifalia', key: process.env.VERIFALIA_USERNAME && process.env.VERIFALIA_PASSWORD },
    { name: 'EmailListVerify', key: process.env.EMAIL_LIST_VERIFY_KEY }
  ];
  
  credentials.forEach(({ name, key }) => {
    if (key) {
      logger.success(`${name.padEnd(15)} → Configurada`);
    } else {
      logger.warning(`${name.padEnd(15)} → NÃO CONFIGURADA`);
    }
  });
  
  logger.separator();
});
