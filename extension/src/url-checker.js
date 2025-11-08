// TCC Secure - Verificador Automático de URLs
// Autor: Luan Ladeira Victoni
// Analisa automaticamente URLs visitadas e notifica sobre ameaças

console.log('TCC Secure URL checker carregado');

const BACKEND_URL = 'http://localhost:3000';
const CHECK_DELAY = 1000; // 1 segundo após carregamento

// Verificar URL automaticamente
setTimeout(async () => {
  const currentUrl = window.location.href;
  
  // Ignorar URLs internas do navegador
  if (currentUrl.startsWith('chrome://') || 
      currentUrl.startsWith('chrome-extension://') ||
      currentUrl.startsWith('about:')) {
    console.log('[TCC Secure] URL interna do navegador - Ignorando verificação');
    return;
  }

  console.log('[TCC Secure] ========== INICIANDO VERIFICAÇÃO AUTOMÁTICA ==========');
  console.log('[TCC Secure] URL:', currentUrl);
  
  try {
    const result = await checkUrlSafety(currentUrl);
    
    if (result && (result.veredito === 'Alerta Vermelho' || result.veredito === 'Alerta Amarelo')) {
      console.log('[TCC Secure] ⚠️ AMEAÇA DETECTADA ⚠️');
      console.log('[TCC Secure] Veredito:', result.veredito);
      console.log('[TCC Secure] Justificativa:', result.justificativa);
      
      // Abrir popup automaticamente (SEM notificação na página)
      chrome.runtime.sendMessage({
        action: 'openPopupWithThreat',
        data: result
      });
      console.log('[TCC Secure] Mensagem enviada para abrir popup automaticamente');
    } else if (result) {
      console.log('[TCC Secure] ✓ URL SEGURA - Nenhuma ameaça detectada');
      console.log('[TCC Secure] Veredito:', result.veredito);
    }
  } catch (error) {
    console.error('[TCC Secure] ❌ Erro ao verificar URL:', error);
  }
  console.log('[TCC Secure] ========== VERIFICAÇÃO CONCLUÍDA ==========');
}, CHECK_DELAY);

async function checkUrlSafety(url) {
  try {
    console.log('[TCC Secure] Enviando requisição para backend...');
    const response = await fetch(`${BACKEND_URL}/api/check/aggregate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url })
    });

    if (!response.ok) {
      console.error('[TCC Secure] Resposta do servidor com erro:', response.status);
      throw new Error('Erro na resposta do servidor');
    }

    const result = await response.json();
    console.log('[TCC Secure] Resposta do backend recebida:', result.veredito);
    return result;
  } catch (error) {
    console.error('[TCC Secure] Erro ao conectar com backend:', error);
    console.error('[TCC Secure] Verifique se o backend está rodando em', BACKEND_URL);
    return null;
  }
}

function showThreatNotification(result) {
  // Criar container de notificação
  const notification = document.createElement('div');
  notification.id = 'tcc-secure-notification';
  
  const isRedAlert = result.veredito === 'Alerta Vermelho';
  const bgColor = isRedAlert ? '#dc2626' : '#f59e0b';
  const icon = isRedAlert ? '⚠️' : '⚡';
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${bgColor};
    color: white;
    padding: 16px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 999999;
    max-width: 350px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    animation: slideIn 0.3s ease-out;
  `;
  
  notification.innerHTML = `
    <style>
      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      @keyframes slideOut {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(400px);
          opacity: 0;
        }
      }
    </style>
    <div style="display: flex; align-items: flex-start; gap: 12px;">
      <div style="font-size: 24px;">${icon}</div>
      <div style="flex: 1;">
        <div style="font-weight: bold; font-size: 16px; margin-bottom: 4px;">
          ${result.veredito}
        </div>
        <div style="font-size: 14px; opacity: 0.95;">
          ${result.justificativa || 'Este site pode ser perigoso'}
        </div>
        ${result.detalhes ? `
          <details style="margin-top: 8px; font-size: 13px;">
            <summary style="cursor: pointer; opacity: 0.9;">Ver detalhes</summary>
            <div style="margin-top: 4px; padding-left: 8px; border-left: 2px solid rgba(255,255,255,0.3);">
              ${formatDetails(result.detalhes)}
            </div>
          </details>
        ` : ''}
      </div>
      <button id="tcc-close-btn" style="
        background: transparent;
        border: none;
        color: white;
        font-size: 20px;
        cursor: pointer;
        padding: 0;
        width: 24px;
        height: 24px;
        line-height: 1;
      ">×</button>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Fechar ao clicar no X
  document.getElementById('tcc-close-btn').addEventListener('click', () => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => notification.remove(), 300);
  });
  
  // Auto-fechar após 15 segundos
  setTimeout(() => {
    if (document.getElementById('tcc-secure-notification')) {
      notification.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => notification.remove(), 300);
    }
  }, 15000);
}

function formatDetails(detalhes) {
  let html = '';
  
  for (const [service, data] of Object.entries(detalhes)) {
    if (data.status === 'ok' && data.data) {
      html += `<div style="margin-bottom: 4px;"><strong>${service}:</strong> `;
      
      if (service === 'VirusTotal' && data.data.positives > 0) {
        html += `${data.data.positives}/${data.data.total} engines detectaram ameaça`;
      } else if (service === 'PhishTank' && data.data.in_database) {
        html += data.data.verified ? 'Phishing verificado' : 'Suspeita de phishing';
      } else if (service === 'SafeBrowsing' && data.data.threat_detected) {
        html += `Ameaça: ${data.data.threat_type}`;
      } else if (service === 'Spamhaus' && data.data.listed) {
        html += 'Listado como spam';
      } else {
        html += 'Limpo';
      }
      
      html += '</div>';
    }
  }
  
  return html || 'Nenhum detalhe disponível';
}
