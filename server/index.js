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

// Middleware de logging HTTP
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.http(req.method, req.path, res.statusCode);
    logger.debug(`Tempo de resposta: ${duration}ms`);
  });
  next();
});

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Importar rotas
import virusTotalRoute from './routes/virustotal.js';
import phishTankRoute from './routes/phishtank.js';
import safeBrowsingRoute from './routes/safebrowsing.js';
import spamhausRoute from './routes/spamhaus.js';
import emailReaderRoute from './routes/emailReader.js';

// Registrar rotas
app.use('/api/check/virustotal', virusTotalRoute);
app.use('/api/check/phishtank', phishTankRoute);
app.use('/api/check/safebrowsing', safeBrowsingRoute);
app.use('/api/check/spamhaus', spamhausRoute);
app.use('/api/check/email', emailReaderRoute);

// Rota agregadora - chama todas as APIs e retorna veredito
app.post('/api/check/aggregate', async (req, res) => {
  const { url, content, recipients } = req.body;

  logger.info(`[AGGREGATE] Iniciando verificação agregada para: ${url || 'conteúdo de e-mail'}`);

  try {
    const axios = (await import('axios')).default;
    const baseURL = `http://localhost:${PORT}`;
    
    // Fazer chamadas paralelas para todas as APIs
    const promises = [];
    
    if (url) {
      // Verificação de URL
      promises.push(
        axios.post(`${baseURL}/api/check/virustotal`, { url }).catch(e => ({ data: { status: 'error', error: e.message } })),
        axios.post(`${baseURL}/api/check/phishtank`, { url }).catch(e => ({ data: { status: 'error', error: e.message } })),
        axios.post(`${baseURL}/api/check/safebrowsing`, { url }).catch(e => ({ data: { status: 'error', error: e.message } })),
        axios.post(`${baseURL}/api/check/spamhaus`, { url }).catch(e => ({ data: { status: 'error', error: e.message } }))
      );
    }

    if (content || recipients) {
      // Verificação de e-mail
      promises.push(
        axios.post(`${baseURL}/api/check/email`, { content, recipients }).catch(e => ({ data: { status: 'error', error: e.message } }))
      );
    }

    const results = await Promise.all(promises);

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

    logger.info(`[AGGREGATE] Veredito: ${veredito.veredito}`);

    res.json({
      veredito: veredito.veredito,
      justificativa: veredito.justificativa,
      detalhes,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error(`[AGGREGATE] Erro: ${error.message}`);
    res.status(500).json({
      veredito: 'Erro',
      justificativa: 'Erro ao processar verificação agregada',
      error: error.message
    });
  }
});

// Rota para status do backend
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
      PHISHTANK_API_KEY: process.env.PHISHTANK_API_KEY ? 'Configurada' : 'NÃO CONFIGURADA',
      SAFE_BROWSING_KEY: process.env.SAFE_BROWSING_KEY ? 'Configurada' : 'NÃO CONFIGURADA',
      SPAMHAUS_KEY: process.env.SPAMHAUS_KEY ? 'Configurada' : 'Opcional'
    },
    recentLogs
  });
});

// Rota para servir página web (dashboard)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  logger.separator();
  logger.success(`TCC SECURE BACKEND INICIADO`);
  logger.separator();
  logger.info(`Servidor: http://localhost:${PORT}`);
  logger.info(`Dashboard: http://localhost:${PORT}`);
  logger.info(`API: http://localhost:${PORT}/api/*`);
  logger.separator();
  
  // Status das credenciais
  const credentials = [
    { name: 'VirusTotal', key: process.env.VT_API_KEY },
    { name: 'PhishTank', key: process.env.PHISHTANK_API_KEY },
    { name: 'SafeBrowsing', key: process.env.SAFE_BROWSING_KEY },
    { name: 'Spamhaus', key: process.env.SPAMHAUS_KEY }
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

export default app;