class DecisionEngine {
  static THRESHOLDS = {
    VT_HIGH_RISK: 3,
    VT_MEDIUM_RISK: 1,
    MIN_SERVICES_RED: 2,
    MIN_SERVICES_YELLOW: 1
  };

  static analyzeResults(detalhes) {
    const threats = this.detectThreats(detalhes);
    const threatCount = threats.confirmed + threats.suspected;

    if (threats.confirmed >= this.THRESHOLDS.MIN_SERVICES_RED) {
      return {
        veredito: 'Alerta Vermelho',
        justificativa: this.buildJustification(threats, 'PERIGO: Múltiplas fontes confirmam ameaça')
      };
    }

    if (threats.vt_positives >= this.THRESHOLDS.VT_HIGH_RISK) {
      return {
        veredito: 'Alerta Vermelho',
        justificativa: `PERIGO: ${threats.vt_positives} engines do VirusTotal detectaram ameaça`
      };
    }

    if (threatCount >= this.THRESHOLDS.MIN_SERVICES_YELLOW || threats.vt_positives > 0) {
      return {
        veredito: 'Alerta Amarelo',
        justificativa: this.buildJustification(threats, 'ATENÇÃO: Ameaça potencial detectada')
      };
    }

    return {
      veredito: 'Segurança OK',
      justificativa: 'Nenhuma ameaça detectada'
    };
  }

  static detectThreats(detalhes) {
    const threats = {
      confirmed: 0,
      suspected: 0,
      vt_positives: 0,
      services: []
    };

    if (detalhes.VirusTotal && detalhes.VirusTotal.status === 'ok' && detalhes.VirusTotal.data) {
      const positives = detalhes.VirusTotal.data.positives || 0;
      threats.vt_positives = positives;

      if (positives >= this.THRESHOLDS.VT_HIGH_RISK) {
        threats.confirmed++;
        threats.services.push(`VirusTotal (${positives} engines)`);
      } else if (positives >= this.THRESHOLDS.VT_MEDIUM_RISK) {
        threats.suspected++;
        threats.services.push(`VirusTotal (${positives} engines)`);
      }
    }

    const emailAPIs = ['AbstractAPI', 'Verifalia', 'EmailListVerify'];
    const emailResults = {
      green: 0,
      yellow: 0,
      red: 0,
      totalAPIs: 0
    };

    emailAPIs.forEach(apiName => {
      if (detalhes[apiName] && detalhes[apiName].status === 'ok' && detalhes[apiName].data.emails) {
        const emails = detalhes[apiName].data.emails;
        emailResults.totalAPIs++;
        
        emails.forEach(email => {
          if (email.safetyLevel === 'green') {
            emailResults.green++;
          } else if (email.safetyLevel === 'yellow') {
            emailResults.yellow++;
          } else if (email.safetyLevel === 'red') {
            emailResults.red++;
          }
        });
      }
    });

    // Lógica de decisão baseada em consenso das APIs
    if (emailResults.totalAPIs >= 2) {
      // Se 2+ APIs dizem vermelho, confirmar ameaça
      if (emailResults.red >= 2) {
        threats.confirmed++;
        threats.services.push(`E-mail de alto risco (${emailResults.red}/${emailResults.totalAPIs} APIs)`);
      }
      // Se maioria é vermelho (mais de 50%), confirmar ameaça
      else if (emailResults.red > emailResults.totalAPIs / 2) {
        threats.confirmed++;
        threats.services.push(`E-mail de alto risco (${emailResults.red}/${emailResults.totalAPIs} APIs)`);
      }
      // Se 2+ APIs dizem amarelo E nenhum verde, suspeito
      else if (emailResults.yellow >= 2 && emailResults.green === 0) {
        threats.suspected++;
        threats.services.push(`E-mail com problemas (${emailResults.yellow}/${emailResults.totalAPIs} APIs)`);
      }
      // Se 1 vermelho + 1 amarelo E nenhum verde, suspeito
      else if (emailResults.red >= 1 && emailResults.yellow >= 1 && emailResults.green === 0) {
        threats.suspected++;
        threats.services.push('E-mail com indicadores de risco');
      }
      // Se maioria é verde (mais de 50%), não marcar como ameaça
      // Isso garante que e-mails válidos não sejam marcados incorretamente
    }
    // Se apenas 1 API respondeu
    else if (emailResults.totalAPIs === 1) {
      // Só marcar como ameaça se for vermelho
      if (emailResults.red >= 1) {
        threats.suspected++;
        threats.services.push('E-mail potencialmente perigoso');
      }
      // Não marcar amarelo de apenas 1 API como ameaça
    }

    if (detalhes.SafeBrowsing && detalhes.SafeBrowsing.status === 'ok') {
      if (detalhes.SafeBrowsing.data.threat_detected) {
        threats.confirmed++;
        threats.services.push(`SafeBrowsing (${detalhes.SafeBrowsing.data.threat_type})`);
      }
    }

    if (detalhes.Spamhaus && detalhes.Spamhaus.status === 'ok') {
      if (detalhes.Spamhaus.data.listed) {
        threats.confirmed++;
        threats.services.push('Spamhaus');
      }
    }

    return threats;
  }

  static buildJustification(threats, prefix) {
    if (threats.services.length === 0) {
      return prefix;
    }

    const servicesList = threats.services.join(', ');
    return `${prefix}. Detectado por: ${servicesList}`;
  }
}

export default DecisionEngine;
