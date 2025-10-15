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

// Inicializar ao abrir popup
document.addEventListener('DOMContentLoaded', () => {
  checkCurrentPage();
  setupEventListeners();
});

function setupEventListeners() {
  manualCheckBtn.addEventListener('click', () => {
    manualCheckForm.style.display = 'block';
    detailsPanel.style.display = 'none';
  });

  detailsBtn.addEventListener('click', () => {
    if (currentVerdict) {
      showDetails(currentVerdict);
    }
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

async function checkCurrentPage() {
  try {
    // Obter URL da aba ativa
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.url) {
      updateStatus('warning', 'Nenhuma página', 'Não foi possível detectar a página atual');
      return;
    }

    // Verificar URL
    const result = await checkURL(tab.url);
    currentVerdict = result;
    displayVerdict(result);

  } catch (error) {
    console.error('Erro ao verificar página:', error);
    updateStatus('error', 'Erro', 'Não foi possível verificar a página. Verifique se o backend está rodando.');
  }
}

async function handleManualCheck() {
  const type = checkType.value;
  
  try {
    submitCheckBtn.disabled = true;
    submitCheckBtn.textContent = 'Verificando...';

    let result;
    if (type === 'url') {
      const url = document.getElementById('urlInput').value.trim();
      if (!url) {
        alert('Por favor, insira uma URL');
        return;
      }
      result = await checkURL(url);
    } else {
      const content = document.getElementById('emailContent').value.trim();
      const recipients = document.getElementById('emailRecipients').value.trim();
      
      if (!content) {
        alert('Por favor, insira o conteúdo do e-mail');
        return;
      }

      result = await checkEmail(content, recipients);
    }

    currentVerdict = result;
    displayVerdict(result);
    manualCheckForm.style.display = 'none';

  } catch (error) {
    console.error('Erro na verificação manual:', error);
    alert('Erro ao verificar. Verifique se o backend está rodando.');
  } finally {
    submitCheckBtn.disabled = false;
    submitCheckBtn.textContent = 'Verificar';
  }
}

async function checkURL(url) {
  const response = await fetch(`${BACKEND_URL}/api/check/aggregate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  });

  if (!response.ok) {
    throw new Error('Falha na verificação');
  }

  return await response.json();
}

async function checkEmail(content, recipients) {
  const response = await fetch(`${BACKEND_URL}/api/check/email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      content,
      recipients: recipients.split(',').map(r => r.trim()).filter(r => r)
    })
  });

  if (!response.ok) {
    throw new Error('Falha na verificação');
  }

  return await response.json();
}

function displayVerdict(result) {
  if (!result || !result.veredito) {
    updateStatus('warning', 'Sem resultado', 'Não foi possível obter veredito');
    return;
  }

  const { veredito, justificativa } = result;

  // Mapear veredito para status
  let status;
  if (veredito === 'Alerta Vermelho') {
    status = 'danger';
  } else if (veredito === 'Alerta Amarelo') {
    status = 'warning';
  } else {
    status = 'safe';
  }

  updateStatus(status, veredito, justificativa);
  detailsBtn.style.display = 'inline-flex';
}

function updateStatus(type, title, message) {
  statusIndicator.className = 'status-indicator ' + type;
  statusTitle.textContent = title;
  statusMessage.textContent = message;
}

function showDetails(result) {
  if (!result || !result.detalhes) {
    detailsContent.innerHTML = '<p>Nenhum detalhe disponível</p>';
    detailsPanel.style.display = 'block';
    return;
  }

  const { detalhes } = result;
  let html = '<div class="details-list">';

  for (const [service, data] of Object.entries(detalhes)) {
    html += `
      <div class="detail-item">
        <h4>${service}</h4>
        <p><strong>Status:</strong> ${data.status}</p>
        ${data.threat_count !== undefined ? `<p><strong>Ameaças:</strong> ${data.threat_count}</p>` : ''}
        ${data.message ? `<p>${data.message}</p>` : ''}
      </div>
    `;
  }

  html += '</div>';
  detailsContent.innerHTML = html;
  detailsPanel.style.display = 'block';
}
