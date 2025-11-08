// TCC Secure - Popup Script
// Autor: Luan Ladeira Victoni
// Gerencia a interface do popup da extensão

const BACKEND_URL = 'http://localhost:3000'; // ALTERAR SE BACKEND RODAR EM OUTRA PORTA

// Elementos do DOM
const statusIndicator = document.getElementById('statusIndicator');
const statusTitle = document.getElementById('statusTitle');
const statusMessage = document.getElementById('statusMessage');
const detailsBtn = document.getElementById('detailsBtn');
const manualCheckBtn = document.getElementById('manualCheckBtn');
const manualCheckForm = document.getElementById('manualCheckForm');
const detailsPanel = document.getElementById('detailsPanel');
const detailsContent = document.getElementById('detailsContent');
const checkType = document.getElementById('checkType');
const urlInputGroup = document.getElementById('urlInputGroup');
const emailInputGroup = document.getElementById('emailInputGroup');
const cancelCheckBtn = document.getElementById('cancelCheckBtn');
const submitCheckBtn = document.getElementById('submitCheckBtn');
const closeDetailsBtn = document.getElementById('closeDetailsBtn');

let currentVerdict = null;

// 🔍 Verificar se há detecção automática armazenada
async function checkAutoThreatDetection() {
  try {
    const result = await chrome.storage.local.get('autoThreatDetection');
    if (result.autoThreatDetection) {
      const { data, timestamp } = result.autoThreatDetection;
      const isRecent = (Date.now() - timestamp) < 5000;
      if (isRecent) {
        await chrome.storage.local.remove('autoThreatDetection');
        return result.autoThreatDetection;
      }
    }
    return null;
  } catch (error) {
    console.error('[TCC Secure] Erro ao verificar detecção automática:', error);
    return null;
  }
}

// ⚙️ Inicialização do popup
document.addEventListener('DOMContentLoaded', async () => {
  const autoDetection = await checkAutoThreatDetection();
  if (autoDetection) {
    currentVerdict = autoDetection.data;
    displayVerdict(autoDetection.data);
  } else {
    checkCurrentPage();
  }
  setupEventListeners();
});

// 🧠 Eventos principais
function setupEventListeners() {
  manualCheckBtn.addEventListener('click', () => {
    manualCheckForm.style.display = 'block';
    detailsPanel.style.display = 'none';
  });

  detailsBtn.addEventListener('click', () => {
    if (currentVerdict) showDetails(currentVerdict);
  });

  checkType.addEventListener('change', (e) => {
    if (e.target.value === 'url') {
      urlInputGroup.style.display = 'block';
      emailInputGroup.style.display = 'none';
    } else {
      urlInputGroup.style.display = 'none';
      emailInputGroup.style.display = 'block';
    }
  });

  cancelCheckBtn.addEventListener('click', () => {
    manualCheckForm.style.display = 'none';
  });

  submitCheckBtn.addEventListener('click', handleManualCheck);
  closeDetailsBtn.addEventListener('click', () => {
    detailsPanel.style.display = 'none';
  });
}

// 🌐 Verificar página atual (modo automático)
async function checkCurrentPage() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) {
      updateStatus('warning', 'Nenhuma página', 'Não foi possível detectar a página atual');
      return;
    }
    const result = await checkURL(tab.url);
    currentVerdict = result;
    displayVerdict(result);
  } catch (error) {
    updateStatus('error', 'Backend Offline', '❌ Execute "node server/index.js" e tente novamente.');
  }
}

// ✅ Validações básicas
function validateURL(urlString) {
  try {
    const urlObj = new URL(urlString);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

// 🧾 Verificação manual
async function handleManualCheck() {
  const type = checkType.value;
  try {
    submitCheckBtn.disabled = true;
    submitCheckBtn.textContent = 'Verificando...';
    let result;

    if (type === 'url') {
      const url = document.getElementById('urlInput').value.trim();
      if (!url) return updateStatus('error', 'URL obrigatória', 'Informe uma URL para verificar');
      if (!validateURL(url)) return updateStatus('error', 'URL inválida', 'Insira uma URL válida');
      result = await checkURL(url);
    } else {
      const recipients = document.getElementById('emailRecipients').value.trim();
      if (!recipients) return updateStatus('error', 'E-mail obrigatório', 'Informe pelo menos um e-mail');
      const emails = recipients.split(',').map(e => e.trim()).filter(e => e);
      const invalidEmails = emails.filter(email => !validateEmail(email));
      if (invalidEmails.length > 0)
        return updateStatus('error', 'E-mail inválido', `Verifique: ${invalidEmails.join(', ')}`);
      result = await checkEmailRecipients(recipients);
    }

    currentVerdict = result;
    displayVerdict(result);
    manualCheckForm.style.display = 'none';
  } catch (error) {
    alert('❌ ERRO: Não foi possível conectar ao backend.\n\n' + error.message);
  } finally {
    submitCheckBtn.disabled = false;
    submitCheckBtn.textContent = 'Verificar';
  }
}

// 🌎 Checar URL
async function checkURL(url) {
  const response = await fetch(`${BACKEND_URL}/api/check/aggregate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  });
  if (!response.ok) throw new Error('Falha na verificação de URL');
  return await response.json();
}

// 📧 Checar E-mails
async function checkEmailRecipients(recipients) {
  const response = await fetch(`${BACKEND_URL}/api/check/aggregate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recipients: recipients.split(',').map(r => r.trim()).filter(r => r)
    })
  });
  if (!response.ok) throw new Error('Falha na verificação de e-mails');
  return await response.json();
}

// 🧩 Exibir veredito final
function displayVerdict(result) {
  if (!result) return updateStatus('warning', 'Sem resultado', 'Não foi possível obter veredito');

  const { veredito, justificativa } = result;
  let status;

  if (veredito === 'Alerta Vermelho') status = 'danger';
  else if (veredito === 'Alerta Amarelo') status = 'warning';
  else status = 'safe';

  updateStatus(status, veredito, justificativa || 'Verificação concluída');
  detailsBtn.style.display = 'inline-flex';
}

// 🖼️ Atualizar o cartão principal
function updateStatus(type, title, message) {
  statusIndicator.className = 'status-indicator ' + type;
  statusTitle.textContent = title;
  statusMessage.textContent = message;
}

// 🧾 Exibir detalhes completos
async function showDetails(result) {
  if (!result || !result.detalhes || Object.keys(result.detalhes).length === 0) {
    detailsContent.innerHTML = `
      <div class="no-data">
        <p>🔍 Nenhuma verificação foi realizada ainda.</p>
        <p>Use o botão <strong>“Verificar Manualmente”</strong> para iniciar uma análise.</p>
      </div>`;
    detailsPanel.style.display = 'block';
    return;
  }

  let html = '<div class="details-grid">';

  // Detectar tipo de verificação (email / url)
  let tipo = result.tipo || null;
  if (!tipo) {
    const detalhes = Object.keys(result.detalhes);
    if (detalhes.some(a => ['AbstractAPI', 'Verifalia', 'EmailListVerify'].includes(a))) tipo = 'email';
    else if (detalhes.some(a => ['VirusTotal', 'SafeBrowsing', 'Spamhaus'].includes(a))) tipo = 'url';
  }

  if (!tipo) {
    detailsContent.innerHTML = `
      <div class="no-data">
        <p>⚠️ Nenhum dado de verificação detectado.</p>
        <p>Por favor, realize uma verificação para ver os detalhes.</p>
      </div>`;
    detailsPanel.style.display = 'block';
    return;
  }

  // Status das Integrações
  html += '<div class="api-section">';
  html += '<h3>📊 Status das Integrações</h3>';
  html += '<div class="integration-status">';

  const usedApis = Object.keys(result.detalhes || {}).filter(api => {
    if (tipo === 'email' && ['VirusTotal', 'SafeBrowsing', 'Spamhaus'].includes(api)) return false;
    if (tipo === 'url' && ['AbstractAPI', 'Verifalia', 'EmailListVerify'].includes(api)) return false;
    return true;
  });

  usedApis.forEach(apiName => {
    const apiData = result.detalhes[apiName];
    const status =
      apiData && apiData.status === 'ok'
        ? 'ativa'
        : apiData && apiData.status === 'not_configured'
        ? 'não configurada'
        : 'erro';
    const statusClass =
      status === 'ativa'
        ? 'status-active'
        : status === 'não configurada'
        ? 'status-not-configured'
        : 'status-error';

    html += `<div class="integration-item ${statusClass}">`;
    html += `<span class="integration-name">${apiName}</span>`;
    html += `<span class="integration-badge">${status}</span>`;
    html += '</div>';
  });

  html += '</div></div>';

  // Detalhes das APIs usadas
  Object.entries(result.detalhes).forEach(([apiName, apiData]) => {
    if (!apiData || apiData.status !== 'ok') return;

    if (tipo === 'email' && ['VirusTotal', 'SafeBrowsing', 'Spamhaus'].includes(apiName)) return;
    if (tipo === 'url' && ['AbstractAPI', 'Verifalia', 'EmailListVerify'].includes(apiName)) return;

    html += `<div class="api-section">`;
    html += `<h3>${apiName} <span class="api-badge">✓ Ativa</span></h3>`;

    if (apiData.data && !apiData.data.emails) {
      html += '<div class="api-result">';
      if (apiName === 'VirusTotal') {
        html += `<p><strong>Detecções:</strong> ${apiData.data.positives || 0} / ${apiData.data.total || 0}</p>`;
        html += `<p><strong>Mensagem:</strong> ${apiData.data.message}</p>`;
      } else if (apiName === 'SafeBrowsing') {
        html += `<p><strong>Ameaça detectada:</strong> ${apiData.data.threat_detected ? '⚠️ Sim' : '✓ Não'}</p>`;
        html += `<p><strong>Mensagem:</strong> ${apiData.data.message}</p>`;
      } else if (apiName === 'Spamhaus') {
        html += `<p><strong>Listado:</strong> ${apiData.data.listed ? '⚠️ Sim' : '✓ Não'}</p>`;
        html += `<p><strong>Mensagem:</strong> ${apiData.data.message}</p>`;
      }
      html += '</div>';
    }

    if (apiData.data && apiData.data.emails) {
      apiData.data.emails.forEach(email => {
        const safetyBadge =
          email.safetyLevel === 'green'
            ? '✓ Seguro'
            : email.safetyLevel === 'red'
            ? '✗ Perigoso'
            : '⚠ Atenção';
        const safetyClass =
          email.safetyLevel === 'green'
            ? 'classification-deliverable'
            : email.safetyLevel === 'red'
            ? 'classification-risky'
            : 'classification-unknown';

        html += '<div class="email-result">';
        html += `<p><strong>E-mail:</strong> ${email.email}</p>`;
        html += `<p><strong>Nível de Segurança:</strong> <span class="${safetyClass}">${safetyBadge}</span></p>`;
        html += `<p><strong>Existe:</strong> ${email.exists ? '✓ Sim' : '✗ Não'}</p>`;
        html += `<p><strong>Status:</strong> ${email.safetyText}</p>`;
        html += `<p><strong>Domínio:</strong> ${email.domain}</p>`;

        if (email.hasInternationalDomain) {
          html += '<div class="warning-box">⚠️ Domínio internacional suspeito</div>';
        }

        if (email.details) {
          html += '<details class="tech-details"><summary>Ver detalhes técnicos</summary>';
          html += '<div class="tech-details-content">';
          Object.entries(email.details).forEach(([key, value]) => {
            const displayValue =
              typeof value === 'boolean'
                ? value ? 'Sim' : 'Não'
                : typeof value === 'number'
                ? (value * 100).toFixed(0) + '%'
                : String(value);
            html += `<p><strong>${key}:</strong> ${displayValue}</p>`;
          });
          html += '</div></details>';
        }

        html += '</div>';
      });
    }

    html += '</div>';
  });

  html += '</div>';
  detailsContent.innerHTML = html;
  detailsPanel.style.display = 'block';
}
