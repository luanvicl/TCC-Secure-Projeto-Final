// TCC Secure - Background Service Worker
// Autor: Luan Ladeira Victoni
// Gerencia comunicação entre popup e content scripts

console.log('TCC Secure background service worker iniciado');

// Listener para mensagens internas
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  
  // Repassar requisições para content scripts se necessário
  if (request.action === 'checkEmail') {
    handleEmailCheck(request, sender, sendResponse);
    return true; // Manter canal aberto
  }

  // Abrir popup automaticamente quando detectar ameaça
  if (request.action === 'openPopupWithThreat') {
    handleThreatDetected(request.data);
    return true;
  }

  // Mostrar notificação do Chrome (mantido para compatibilidade)
  if (request.action === 'showNotification') {
    showChromeNotification(request.data);
  }

  // Adicionar outros handlers conforme necessário
  return true;
});

async function handleEmailCheck(request, sender, sendResponse) {
  try {
    // Obter conteúdo do e-mail do content script
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'getEmailContent'
    });

    if (response && response.success) {
      // Repassar para popup ou fazer requisição ao backend
      sendResponse({
        success: true,
        data: response
      });
    } else {
      sendResponse({
        success: false,
        message: 'Não foi possível capturar conteúdo do e-mail'
      });
    }

  } catch (error) {
    console.error('Erro ao processar verificação de e-mail:', error);
    sendResponse({
      success: false,
      message: error.message
    });
  }
}

// Listener para instalação/atualização
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('TCC Secure instalado com sucesso');
    // Pode abrir página de boas-vindas ou instruções
  } else if (details.reason === 'update') {
    console.log('TCC Secure atualizado para versão:', chrome.runtime.getManifest().version);
  }
});

async function handleThreatDetected(threatData) {
  try {
    console.log('[TCC Secure] Ameaça detectada:', threatData.veredito);
    console.log('[TCC Secure] Justificativa:', threatData.justificativa);
    
    // Armazenar dados da ameaça para o popup usar
    await chrome.storage.local.set({
      autoThreatDetection: {
        data: threatData,
        timestamp: Date.now()
      }
    });
    console.log('[TCC Secure] Dados armazenados no storage local');

    // Abrir popup automaticamente (SEM notificação nativa do Chrome)
    await chrome.action.openPopup();
    console.log('[TCC Secure] Popup aberto automaticamente');

  } catch (error) {
    console.error('[TCC Secure] Erro ao abrir popup:', error);
  }
}

function showChromeNotification(result) {
  const isRedAlert = result.veredito === 'Alerta Vermelho';
  
  chrome.notifications.create({
    type: 'basic',
    iconUrl: '../assets/icon-128.png',
    title: `TCC Secure - ${result.veredito}`,
    message: result.justificativa || 'Site potencialmente perigoso detectado',
    priority: isRedAlert ? 2 : 1
  });
}

// NOTA: Service workers em Manifest V3 são efêmeros.
// Não manter estado persistente aqui. Use chrome.storage se necessário.
