// TCC Secure - Normalizador de Respostas de APIs
// Autor: Luan Ladeira Victoni
// Padroniza respostas de diferentes APIs em formato único

class ApiNormalizer {
  /**
   * Normaliza resposta do VirusTotal
   * @param {Object} vtResponse - Resposta bruta da API VirusTotal
   * @returns {Object} - Resposta normalizada
   */
  static normalizeVirusTotal(vtResponse) {
    if (!vtResponse || vtResponse.response_code !== 1) {
      return {
        source: 'VirusTotal',
        status: 'ok',
        data: {
          positives: 0,
          total: 0,
          message: 'URL não encontrada na base de dados'
        },
        timestamp: new Date().toISOString()
      };
    }

    return {
      source: 'VirusTotal',
      status: 'ok',
      data: {
        positives: vtResponse.positives || 0,
        total: vtResponse.total || 0,
        scan_date: vtResponse.scan_date,
        permalink: vtResponse.permalink,
        message: `${vtResponse.positives || 0} engines marcaram como malicioso`
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Normaliza resposta do PhishTank
   * @param {Object} ptResponse - Resposta bruta da API PhishTank
   * @returns {Object} - Resposta normalizada
   */
  static normalizePhishTank(ptResponse) {
    if (!ptResponse || !ptResponse.results) {
      return {
        source: 'PhishTank',
        status: 'ok',
        data: {
          in_database: false,
          verified: false,
          message: 'URL não encontrada na base de phishing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const result = ptResponse.results;
    return {
      source: 'PhishTank',
      status: 'ok',
      data: {
        in_database: result.in_database || false,
        verified: result.verified || false,
        phish_id: result.phish_id,
        message: result.in_database
          ? (result.verified ? 'URL VERIFICADA como phishing' : 'URL suspeita (não verificada)')
          : 'URL não encontrada na base de phishing'
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Normaliza resposta do Google Safe Browsing
   * @param {Object} sbResponse - Resposta bruta da API Safe Browsing
   * @returns {Object} - Resposta normalizada
   */
  static normalizeSafeBrowsing(sbResponse) {
    const hasMatches = sbResponse && sbResponse.matches && sbResponse.matches.length > 0;

    if (!hasMatches) {
      return {
        source: 'SafeBrowsing',
        status: 'ok',
        data: {
          threat_detected: false,
          threat_type: null,
          message: 'Nenhuma ameaça detectada'
        },
        timestamp: new Date().toISOString()
      };
    }

    const match = sbResponse.matches[0];
    return {
      source: 'SafeBrowsing',
      status: 'ok',
      data: {
        threat_detected: true,
        threat_type: match.threatType,
        platform_type: match.platformType,
        threat_entry_type: match.threatEntryType,
        message: `Ameaça detectada: ${match.threatType}`
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Normaliza resposta do Spamhaus
   * @param {Object} shResponse - Resposta bruta da API Spamhaus
   * @returns {Object} - Resposta normalizada
   */
  static normalizeSpamhaus(shResponse) {
    // Spamhaus retorna diferentes formatos dependendo da API
    // Ajustar conforme documentação específica
    
    const isListed = shResponse && shResponse.listed === true;

    return {
      source: 'Spamhaus',
      status: 'ok',
      data: {
        listed: isListed,
        list_name: shResponse?.list_name || null,
        message: isListed
          ? `Domínio listado em ${shResponse.list_name || 'blacklist'}`
          : 'Domínio não encontrado em blacklists'
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Cria resposta para erro
   * @param {string} source - Nome do serviço
   * @param {Error} error - Objeto de erro
   * @returns {Object} - Resposta normalizada de erro
   */
  static normalizeError(source, error) {
    let message = 'Erro desconhecido';

    if (error.response) {
      // Erro da API
      if (error.response.status === 401 || error.response.status === 403) {
        message = 'Credenciais inválidas ou não configuradas. Verifique o arquivo .env';
      } else if (error.response.status === 429) {
        message = 'Limite de requisições excedido (rate limit)';
      } else {
        message = `Erro da API: ${error.response.status}`;
      }
    } else if (error.request) {
      message = 'Erro de rede: não foi possível conectar à API';
    } else {
      message = error.message || 'Erro ao processar requisição';
    }

    return {
      source,
      status: 'error',
      data: {
        message
      },
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Cria resposta para API não configurada
   * @param {string} source - Nome do serviço
   * @returns {Object} - Resposta normalizada
   */
  static normalizeNotConfigured(source) {
    return {
      source,
      status: 'not_configured',
      data: {
        message: `API ${source} não está configurada. Configure a chave no arquivo .env`
      },
      timestamp: new Date().toISOString()
    };
  }
}

export default ApiNormalizer;