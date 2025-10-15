// TCC Secure - Algoritmo de Decisão
// Autor: Luan Ladeira Victoni
// Analisa resultados agregados e determina veredito final

/**
 * ALGORITMO DE DECISÃO - TCC SECURE
 * 
 * Este algoritmo combina os resultados de múltiplas APIs de segurança
 * para fornecer um veredito unificado.
 * 
 * REGRAS ATUAIS (podem ser modificadas conforme necessário):
 * 
 * 1. ALERTA VERMELHO (Perigo confirmado):
 *    - 2 ou mais serviços indicam ameaça confirmada
 *    - OU VirusTotal com 3+ engines positivos
 *    - OU PhishTank com URL verificada como phishing
 * 
 * 2. ALERTA AMARELO (Suspeita moderada):
 *    - 1 serviço indica ameaça
 *    - OU VirusTotal com 1-2 engines positivos
 * 
 * 3. SEGURANÇA OK (Nenhuma ameaça detectada):
 *    - Nenhum serviço detectou ameaças
 *    - OU todos os serviços retornaram erro/não configurado
 */

class DecisionEngine {
  /**
   * Limites configuráveis do algoritmo
   * IMPORTANTE: Ajuste estes valores conforme necessário
   */
  static THRESHOLDS = {
    VT_HIGH_RISK: 3,      // VirusTotal: 3+ engines = alto risco
    VT_MEDIUM_RISK: 1,    // VirusTotal: 1-2 engines = risco moderado
    MIN_SERVICES_RED: 2,  // Mínimo de serviços para alerta vermelho
    MIN_SERVICES_YELLOW: 1 // Mínimo de serviços para alerta amarelo
  };

  /**
   * Analisa os resultados agregados de todas as APIs
   * @param {Object} detalhes - Objeto com resultados de cada serviço
   * @returns {Object} - { veredito, justificativa }
   */
  static analyzeResults(detalhes) {
    const threats = this.detectThreats(detalhes);
    const threatCount = threats.confirmed + threats.suspected;

    // REGRA 1: Alerta Vermelho
    if (threats.confirmed >= this.THRESHOLDS.MIN_SERVICES_RED) {
      return {
        veredito: 'Alerta Vermelho',
        justificativa: this.buildJustification(threats, 'PERIGO: Múltiplas fontes confirmam ameaça')
      };
    }

    // REGRA 2: PhishTank verificado = vermelho imediato
    if (threats.phishtank_verified) {
      return {
        veredito: 'Alerta Vermelho',
        justificativa: 'PERIGO: URL confirmada como phishing pelo PhishTank'
      };
    }

    // REGRA 3: VirusTotal alto risco = vermelho
    if (threats.vt_positives >= this.THRESHOLDS.VT_HIGH_RISK) {
      return {
        veredito: 'Alerta Vermelho',
        justificativa: `PERIGO: ${threats.vt_positives} engines do VirusTotal detectaram ameaça`
      };
    }

    // REGRA 4: Alerta Amarelo (suspeita)
    if (threatCount >= this.THRESHOLDS.MIN_SERVICES_YELLOW || threats.vt_positives > 0) {
      return {
        veredito: 'Alerta Amarelo',
        justificativa: this.buildJustification(threats, 'ATENÇÃO: Ameaça potencial detectada')
      };
    }

    // REGRA 5: Segurança OK
    return {
      veredito: 'Segurança OK',
      justificativa: 'Nenhuma ameaça detectada pelos serviços de segurança'
    };
  }

  /**
   * Detecta ameaças em cada serviço
   * @param {Object} detalhes - Resultados normalizados
   * @returns {Object} - Contadores de ameaças
   */
  static detectThreats(detalhes) {
    const threats = {
      confirmed: 0,      // Ameaças confirmadas
      suspected: 0,      // Ameaças suspeitas
      vt_positives: 0,   // Positivos do VirusTotal
      phishtank_verified: false,
      services: []       // Lista de serviços que detectaram
    };

    // VirusTotal
    if (detalhes.VirusTotal && detalhes.VirusTotal.status === 'ok') {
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

    // PhishTank
    if (detalhes.PhishTank && detalhes.PhishTank.status === 'ok') {
      if (detalhes.PhishTank.data.in_database) {
        if (detalhes.PhishTank.data.verified) {
          threats.confirmed++;
          threats.phishtank_verified = true;
          threats.services.push('PhishTank (verificado)');
        } else {
          threats.suspected++;
          threats.services.push('PhishTank (suspeita)');
        }
      }
    }

    // Google Safe Browsing
    if (detalhes.SafeBrowsing && detalhes.SafeBrowsing.status === 'ok') {
      if (detalhes.SafeBrowsing.data.threat_detected) {
        threats.confirmed++;
        threats.services.push(`SafeBrowsing (${detalhes.SafeBrowsing.data.threat_type})`);
      }
    }

    // Spamhaus
    if (detalhes.Spamhaus && detalhes.Spamhaus.status === 'ok') {
      if (detalhes.Spamhaus.data.listed) {
        threats.confirmed++;
        threats.services.push('Spamhaus');
      }
    }

    return threats;
  }

  /**
   * Constrói justificativa detalhada
   * @param {Object} threats - Objeto de ameaças
   * @param {string} prefix - Prefixo da mensagem
   * @returns {string} - Justificativa formatada
   */
  static buildJustification(threats, prefix) {
    if (threats.services.length === 0) {
      return prefix;
    }

    const servicesList = threats.services.join(', ');
    return `${prefix}. Detectado por: ${servicesList}`;
  }
}

export default DecisionEngine;

/**
 * PARA MODIFICAR O ALGORITMO:
 * 
 * 1. Ajustar THRESHOLDS:
 *    - Aumente VT_HIGH_RISK para ser mais tolerante
 *    - Diminua para ser mais rigoroso
 * 
 * 2. Adicionar novas regras:
 *    - Insira condicionais adicionais em analyzeResults()
 *    - Mantenha a ordem: mais crítico primeiro
 * 
 * 3. Adicionar novos serviços:
 *    - Inclua detecção em detectThreats()
 *    - Atualize a lógica de contagem
 * 
 * 4. Criar níveis customizados:
 *    - Adicione novos vereditos (ex: "Alerta Laranja")
 *    - Ajuste as condições conforme necessário
 */