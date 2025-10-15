// TCC Secure - Sistema de Logging
// Autor: Luan Ladeira Victoni
// Registra todas as operações e chamadas às APIs externas

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOG_DIR = path.join(__dirname, '../../logs');
const LOG_FILE = path.join(LOG_DIR, 'notas.log');

// Criar diretório de logs se não existir
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

class Logger {
  static formatTimestamp() {
    return new Date().toLocaleString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  static write(level, message) {
    const timestamp = this.formatTimestamp();
    const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}\n`;

    // Escrever no arquivo
    fs.appendFileSync(LOG_FILE, logMessage, 'utf-8');

    // Também imprimir no console com cores
    const colorCodes = {
      info: '\x1b[36m',      // Ciano
      success: '\x1b[32m',   // Verde
      warning: '\x1b[33m',   // Amarelo
      error: '\x1b[31m',     // Vermelho
      debug: '\x1b[90m',     // Cinza
      http: '\x1b[35m',      // Magenta
      reset: '\x1b[0m',
      bold: '\x1b[1m',
      dim: '\x1b[2m'
    };

    const color = colorCodes[level] || colorCodes.reset;
    const icon = this.getIcon(level);
    
    console.log(
      `${colorCodes.dim}${timestamp}${colorCodes.reset} ` +
      `${color}${colorCodes.bold}${icon} ${level.toUpperCase().padEnd(7)}${colorCodes.reset} ` +
      `${color}${message}${colorCodes.reset}`
    );
  }

  static getIcon(level) {
    const icons = {
      info: 'ℹ',
      success: '✓',
      warning: '⚠',
      error: '✗',
      debug: '◆',
      http: '→'
    };
    return icons[level] || '•';
  }

  static info(message) {
    this.write('info', message);
  }

  static success(message) {
    this.write('success', message);
  }

  static warning(message) {
    this.write('warning', message);
  }

  static error(message) {
    this.write('error', message);
  }

  static debug(message) {
    if (process.env.NODE_ENV === 'development' || process.env.DEBUG === 'true') {
      this.write('debug', message);
    }
  }

  static http(method, path, statusCode) {
    const statusColor = statusCode >= 400 ? 'error' : statusCode >= 300 ? 'warning' : 'success';
    this.write('http', `${method.padEnd(6)} ${path} → ${statusCode}`);
  }

  static separator() {
    const line = '─'.repeat(80);
    console.log(`\x1b[90m${line}\x1b[0m`);
  }

  // Métodos específicos para APIs
  static apiCall(serviceName, endpoint) {
    this.info(`[${serviceName}] Chamando API: ${endpoint}`);
  }

  static apiResponse(serviceName, result) {
    const summary = this.summarizeResult(serviceName, result);
    this.success(`[${serviceName}] ${summary}`);
  }

  static apiError(serviceName, error) {
    if (error.response) {
      // Erro da API (credenciais, rate limit, etc)
      this.error(`[${serviceName}] Erro da API: ${error.response.status} - ${error.response.statusText}`);
    } else if (error.request) {
      // Erro de rede
      this.error(`[${serviceName}] Erro de rede: não foi possível conectar à API`);
    } else {
      // Outro erro
      this.error(`[${serviceName}] Erro: ${error.message}`);
    }
  }

  static summarizeResult(serviceName, result) {
    // Gerar resumo amigável do resultado
    switch (serviceName) {
      case 'VirusTotal':
        if (result.data && result.data.positives !== undefined) {
          return `${result.data.positives} de ${result.data.total} engines marcaram como suspeita`;
        }
        return 'Análise concluída';

      case 'PhishTank':
        if (result.data && result.data.in_database) {
          return result.data.verified ? 'URL encontrada e VERIFICADA como phishing' : 'URL encontrada mas NÃO VERIFICADA';
        }
        return 'URL não encontrada na base de phishing';

      case 'SafeBrowsing':
        if (result.data && result.data.matches && result.data.matches.length > 0) {
          return `Ameaça detectada: ${result.data.matches[0].threatType}`;
        }
        return 'Nenhuma ameaça detectada';

      case 'Spamhaus':
        if (result.data && result.data.listed) {
          return 'Domínio listado como spam/malicioso';
        }
        return 'Domínio não listado';

      case 'Email':
        if (result.status === 'not_configured') {
          return 'API de leitura de e-mail não configurada';
        }
        return 'Análise de e-mail concluída';

      default:
        return 'Operação concluída';
    }
  }
}

export default Logger;