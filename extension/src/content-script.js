// TCC Secure - Content Script
// Autor: Luan Ladeira Victoni
// Captura conteúdo de e-mails em webmails populares

console.log('TCC Secure content script carregado');

// Detectar o webmail atual
const webmailType = detectWebmail();

// Listener para mensagens do popup/background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getEmailContent') {
    const emailData = extractEmailContent();
    sendResponse(emailData);
  }
  return true; // Manter canal aberto para resposta assíncrona
});

function detectWebmail() {
  const hostname = window.location.hostname;
  
  if (hostname.includes('mail.google.com')) {
    return 'gmail';
  } else if (hostname.includes('outlook')) {
    return 'outlook';
  }
  
  return 'unknown';
}

function extractEmailContent() {
  // IMPORTANTE: Esta função captura conteúdo de e-mails.
  // Atualmente implementada para Gmail e Outlook Web.
  // Para adicionar suporte a outros webmails:
  // 1. Adicionar detecção no detectWebmail()
  // 2. Criar função específica abaixo
  // 3. Adicionar no switch case

  switch (webmailType) {
    case 'gmail':
      return extractGmailContent();
    case 'outlook':
      return extractOutlookContent();
    default:
      return {
        success: false,
        message: 'Webmail não suportado'
      };
  }
}

function extractGmailContent() {
  // GMAIL: Seletores podem mudar. Verificar periodicamente.
  // Última atualização: 2025
  
  try {
    // Capturar corpo do e-mail
    const emailBody = document.querySelector('.a3s.aiL');
    const content = emailBody ? emailBody.innerText : '';

    // Capturar destinatários (campos To, Cc)
    const recipientElements = document.querySelectorAll('.g2[email]');
    const recipients = Array.from(recipientElements).map(el => 
      el.getAttribute('email')
    );

    // Capturar remetente
    const senderElement = document.querySelector('.gD');
    const sender = senderElement ? senderElement.getAttribute('email') : '';

    // Capturar assunto
    const subjectElement = document.querySelector('.hP');
    const subject = subjectElement ? subjectElement.innerText : '';

    return {
      success: true,
      webmail: 'gmail',
      content,
      recipients,
      sender,
      subject
    };

  } catch (error) {
    console.error('Erro ao extrair conteúdo Gmail:', error);
    return {
      success: false,
      message: 'Erro ao capturar e-mail do Gmail'
    };
  }
}

function extractOutlookContent() {
  // OUTLOOK WEB: Seletores podem mudar. Verificar periodicamente.
  // Última atualização: 2025
  
  try {
    // Capturar corpo do e-mail
    // Nota: Outlook Web usa estrutura complexa, pode necessitar ajustes
    const emailBody = document.querySelector('[role="document"]');
    const content = emailBody ? emailBody.innerText : '';

    // Capturar destinatários
    const recipientElements = document.querySelectorAll('[data-selection-toggle-mode]');
    const recipients = Array.from(recipientElements)
      .map(el => el.getAttribute('title'))
      .filter(email => email && email.includes('@'));

    // Capturar remetente
    const senderElement = document.querySelector('[aria-label*="De:"]');
    const sender = senderElement ? senderElement.innerText : '';

    // Capturar assunto
    const subjectElement = document.querySelector('[role="heading"]');
    const subject = subjectElement ? subjectElement.innerText : '';

    return {
      success: true,
      webmail: 'outlook',
      content,
      recipients,
      sender,
      subject
    };

  } catch (error) {
    console.error('Erro ao extrair conteúdo Outlook:', error);
    return {
      success: false,
      message: 'Erro ao capturar e-mail do Outlook'
    };
  }
}

// PARA ADICIONAR SUPORTE A OUTROS WEBMAILS:
// 
// 1. Adicionar no detectWebmail():
//    else if (hostname.includes('yahoo')) { return 'yahoo'; }
//
// 2. Criar função de extração:
//    function extractYahooContent() { ... }
//
// 3. Adicionar no switch de extractEmailContent():
//    case 'yahoo': return extractYahooContent();
//
// 4. Atualizar manifest.json com o domínio em matches e host_permissions
