class ApiNormalizer {
  // --- VIRUSTOTAL ---
  static normalizeVirusTotal(vtResponse) {
    if (!vtResponse || !vtResponse.data) {
      return {
        source: 'VirusTotal',
        status: 'ok',
        data: { positives: 0, total: 0, message: 'URL não encontrada na base de dados' },
        timestamp: new Date().toISOString()
      };
    }

    const attr = vtResponse.data.attributes || {};
    const stats = attr.last_analysis_stats || {};
    const malicious = stats.malicious || 0;
    const suspicious = stats.suspicious || 0;
    const positives = malicious + suspicious;
    const total = Object.values(stats).reduce((sum, val) => sum + val, 0);

    return {
      source: 'VirusTotal',
      status: 'ok',
      data: {
        positives,
        total,
        malicious,
        suspicious,
        message:
          positives > 0
            ? `${positives} motores detectaram ameaça (${malicious} malicioso, ${suspicious} suspeito)`
            : 'Nenhuma ameaça detectada'
      },
      timestamp: new Date().toISOString()
    };
  }

  // --- ABSTRACT API ---
  static normalizeAbstractAPI(abstractResults) {
    if (!abstractResults?.length) {
      return { source: 'AbstractAPI', status: 'ok', data: { emails: [] }, timestamp: new Date().toISOString() };
    }

    const emails = abstractResults.map(result => {
      if (result.error) {
        return {
          email: result.email,
          exists: false,
          safetyLevel: 'yellow',
          safetyText: 'Erro ao verificar',
          domain: result.email.split('@')[1],
          details: { error: result.message }
        };
      }

      const statusDetail = result.email_deliverability?.status_detail || 'unknown';
      const score = parseFloat(result.email_quality?.score || 0);
      const email = result.email_address || result.email || 'desconhecido';

      let exists = false;
      let safetyLevel = 'yellow';
      let safetyText = 'Desconhecido';

      if (['valid_email', 'high_traffic_email'].includes(statusDetail)) {
        exists = true;
        safetyLevel = 'green';
        safetyText = 'Seguro';
      } else if (['invalid_mailbox', 'invalid_format'].includes(statusDetail)) {
        exists = false;
        safetyLevel = 'yellow';
        safetyText = 'E-mail inválido ou caixa inexistente';
      } else if (statusDetail === 'undeliverable' && score === 0) {
        exists = false;
        safetyLevel = 'red';
        safetyText = 'E-mail de alto risco';
      } else {
        exists = false;
        safetyLevel = 'yellow';
        safetyText = 'Não foi possível confirmar';
      }

      return {
        email,
        exists,
        safetyLevel,
        safetyText,
        domain: email.split('@')[1],
        details: { score, status_detail: statusDetail }
      };
    });

    return { source: 'AbstractAPI', status: 'ok', data: { emails }, timestamp: new Date().toISOString() };
  }

  // --- VERIFALIA ---
  static normalizeVerifalia(verifaliaResults) {
    if (!verifaliaResults?.length) {
      return { source: 'Verifalia', status: 'ok', data: { emails: [] }, timestamp: new Date().toISOString() };
    }

    const emails = verifaliaResults.map(result => {
      const entry = result.entries?.data?.[0] || result.data?.[0] || result;
      const email = entry.emailAddress || entry.inputData || result.email || 'desconhecido';
      const classification = entry.classification || result.classification || 'Unknown';
      const hasInternationalDomain = entry.hasInternationalDomainName || result.hasInternationalDomainName || false;
      const status = entry.status || result.status || '';

      let exists = false;
      let safetyLevel = 'yellow';
      let safetyText = 'Desconhecido';

      switch (classification) {
        case 'Deliverable':
          exists = true;
          safetyLevel = 'green';
          safetyText = 'E-mail existente e seguro';
          break;
        case 'Undeliverable':
          exists = false;
          safetyLevel = 'yellow';
          safetyText = status === 'MailboxDoesNotExist'
            ? 'Caixa de e-mail não existe'
            : 'E-mail não existente';
          break;
        case 'Unknown':
          exists = false;
          safetyLevel = 'yellow';
          safetyText = 'Não foi possível confirmar';
          break;
        case 'Risky':
          exists = true;
          safetyLevel = 'red';
          safetyText = 'E-mail potencialmente perigoso';
          break;
        default:
          safetyLevel = 'yellow';
          safetyText = 'Classificação desconhecida';
      }

      if (hasInternationalDomain && safetyLevel === 'green') {
        safetyLevel = 'red';
        safetyText = 'Domínio internacional suspeito (possível phishing)';
      }

      return {
        email,
        exists,
        safetyLevel,
        safetyText,
        domain: email.split('@')[1],
        hasInternationalDomain,
        details: { classification, status, hasInternationalDomain }
      };
    });

    return { source: 'Verifalia', status: 'ok', data: { emails }, timestamp: new Date().toISOString() };
  }

  // --- EMAIL LIST VERIFY ---
  static normalizeEmailListVerify(emailListResults) {
    if (!emailListResults?.length) {
      return {
        source: 'EmailListVerify',
        status: 'ok',
        data: { emails: [] },
        timestamp: new Date().toISOString()
      };
    }

    const emails = emailListResults.map(result => {
      if (result.error) {
        return {
          email: result.email,
          exists: false,
          safetyLevel: 'yellow',
          safetyText: 'Erro ao verificar',
          domain: result.email.split('@')[1],
          details: { error: result.message }
        };
      }

      const email = result.email || 'desconhecido';
      const resultCode = result.result?.toLowerCase?.() || 'unknown';
      const internal = result.internalResult?.toLowerCase?.() || '';
      const isRole = result.isRole || false;
      const isFree = result.isFree || false;

      let exists = false;
      let safetyLevel = 'yellow';
      let safetyText = 'Desconhecido';

      switch (resultCode) {
        case 'ok':
        case 'ok_for_all':
        case 'valid':
          exists = true;
          safetyLevel = 'green';
          safetyText = 'E-mail válido e seguro';
          break;
        case 'unknown':
        case 'invalid':
        case 'dead_server':
        case 'invalid_mx':
          exists = false;
          safetyLevel = 'yellow';
          safetyText = 'E-mail não confirmado ou servidor instável';
          break;
        case 'disposable':
          exists = false;
          safetyLevel = 'yellow';
          safetyText = 'E-mail temporário';
          break;
        case 'spamtrap':
        case 'abuse':
        case 'do_not_mail':
          exists = false;
          safetyLevel = 'red';
          safetyText = 'E-mail perigoso ou armadilha de spam';
          break;
        default:
          if (internal === 'mailbox_ok') {
            exists = true;
            safetyLevel = 'green';
            safetyText = 'E-mail válido e ativo';
          }
      }

      return {
        email,
        exists,
        safetyLevel,
        safetyText,
        domain: email.split('@')[1],
        details: {
          result: resultCode,
          internalResult: internal,
          isRole,
          isFree
        }
      };
    });

    return {
      source: 'EmailListVerify',
      status: 'ok',
      data: { emails },
      timestamp: new Date().toISOString()
    };
  }

  // --- SAFE BROWSING ---
  static normalizeSafeBrowsing(sbResponse) {
    const hasMatches = sbResponse?.matches?.length > 0;

    if (!hasMatches) {
      return {
        source: 'SafeBrowsing',
        status: 'ok',
        data: { threat_detected: false, message: 'Nenhuma ameaça detectada' },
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
        message: `Ameaça detectada: ${match.threatType}`
      },
      timestamp: new Date().toISOString()
    };
  }

  // --- SPAMHAUS ---
  static normalizeSpamhaus(shResponse) {
    const listed = shResponse?.listed === true;
    return {
      source: 'Spamhaus',
      status: 'ok',
      data: {
        listed,
        message: listed
          ? `Domínio listado em ${shResponse.list_name || 'blacklist'}`
          : 'Domínio não encontrado em blacklists'
      },
      timestamp: new Date().toISOString()
    };
  }

  // --- ERROS ---
  static normalizeError(source, error) {
    let message = 'Erro desconhecido';
    if (error.response) {
      if ([401, 403].includes(error.response.status)) message = 'Credenciais inválidas';
      else if (error.response.status === 429) message = 'Limite de requisições excedido';
      else message = `Erro da API: ${error.response.status}`;
    } else if (error.request) message = 'Erro de rede';
    else message = error.message || 'Erro ao processar requisição';

    return { source, status: 'error', data: { message }, error: error.message, timestamp: new Date().toISOString() };
  }

  static normalizeNotConfigured(source) {
    return {
      source,
      status: 'not_configured',
      data: { message: `API ${source} não configurada` },
      timestamp: new Date().toISOString()
    };
  }
}

export default ApiNormalizer;
