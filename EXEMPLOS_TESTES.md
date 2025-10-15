# TCC Secure - Exemplos de URLs para Testes

**IMPORTANTE:** Este documento contém URLs públicas para testar o sistema TCC Secure.

⚠️ **AVISO DE SEGURANÇA** ⚠️
- NUNCA teste com URLs de phishing reais ou maliciosas
- NUNCA acesse diretamente URLs suspeitas
- Use apenas URLs sintéticas ou conhecidamente seguras
- Para fins acadêmicos/educacionais apenas

---

## URLs Seguras (para teste de falsos positivos)

Estas URLs são de sites legítimos e conhecidos. O sistema deve retornar **"Segurança OK"**.

```
https://www.google.com
https://www.github.com
https://www.microsoft.com
https://www.apple.com
https://www.amazon.com
https://www.wikipedia.org
https://www.youtube.com
https://www.linkedin.com
https://stackoverflow.com
https://www.reddit.com
```

**Objetivo:** Verificar que o sistema não gera falsos positivos em sites legítimos.

---

## URLs de Teste Sintéticas

Para simular cenários de teste, você pode usar os seguintes métodos:

### 1. Teste com VirusTotal (URL de teste oficial)

```
http://www.eicar.org/download/eicar.com.txt
```

Este é o arquivo de teste EICAR, usado mundialmente para testar antivírus.
- É INOFENSIVO (apenas texto)
- Detectado propositalmente por antivírus
- Aceito como padrão de teste em segurança

### 2. Google Safe Browsing Test URLs

Google fornece URLs de teste específicas para desenvolvedores:

```
http://testsafebrowsing.appspot.com/s/phishing.html
http://testsafebrowsing.appspot.com/s/malware.html
```

**IMPORTANTE:** Estas URLs são mantidas pelo Google especificamente para testes.
São seguras e não maliciosas.

---

## Como Testar Corretamente

### Teste 1: Verificação de URL Segura

1. Inicie o backend: `npm run dev`
2. Abra a extensão no navegador
3. Navegue para `https://www.google.com`
4. Clique no ícone da extensão
5. **Resultado esperado:** "Segurança OK" (verde)

### Teste 2: Verificação Manual de URL

1. Clique no ícone da extensão
2. Clique em "Verificar Manualmente"
3. Escolha "URL"
4. Cole: `https://www.github.com`
5. Clique em "Verificar"
6. **Resultado esperado:** "Segurança OK" (verde)

### Teste 3: Arquivo de Teste EICAR

1. Clique em "Verificar Manualmente"
2. Cole: `http://www.eicar.org/download/eicar.com.txt`
3. Clique em "Verificar"
4. **Resultado esperado:** "Alerta Vermelho" ou "Alerta Amarelo"
   (VirusTotal deve detectar)

### Teste 4: URL de Teste Safe Browsing

1. Clique em "Verificar Manualmente"
2. Cole: `http://testsafebrowsing.appspot.com/s/phishing.html`
3. Clique em "Verificar"
4. **Resultado esperado:** "Alerta Vermelho"
   (Safe Browsing deve detectar como SOCIAL_ENGINEERING)

### Teste 5: Verificação de Detalhes

1. Após qualquer verificação
2. Clique em "Detalhes"
3. **Resultado esperado:** Ver análise de cada serviço:
   - VirusTotal: X de Y engines
   - PhishTank: não listado / listado
   - SafeBrowsing: ameaça detectada / nenhuma ameaça
   - Spamhaus: não listado / listado

---

## Teste de E-mails (Verificação Manual)

### Exemplo de E-mail Seguro

```
Assunto: Reunião de Equipe
De: gerente@empresa.com.br
Para: equipe@empresa.com.br

Olá equipe,

Convido todos para a reunião de equipe na quinta-feira às 14h.

Atenciosamente,
Gerente
```

**Resultado esperado:** Depende das APIs configuradas. Se Email API não estiver configurada, retornará "not_configured".

### Exemplo de E-mail Suspeito (Simulado)

```
Assunto: URGENTE: Verifique sua conta
De: no-reply@bancoxyz.security.com
Para: voce@email.com

Prezado cliente,

Detectamos atividade suspeita. Clique aqui IMEDIATAMENTE:
http://bancoxyz-security.com/verificar.php

Seu acesso será bloqueado em 24 horas.
```

**Indicadores de phishing:**
- Senso de urgência excessivo
- Ameaças
- Link com domínio suspeito (não é o banco real)
- Erros gramaticais

---

## URLs de Phishing Conhecidas (NÃO ACESSAR!)

**ATENÇÃO:** As URLs abaixo são exemplos TEÓRICOS de padrões de phishing.
NÃO digite ou acesse estas URLs!

### Padrões Comuns de Phishing:

```
http://paypal-security-verify.com
http://amazon-account-update.net
http://apple-id-verification.org
http://microsoft-account-recovery.com
http://google-security-alert.net
```

**Características:**
- Domínio similar mas não exato
- Uso de palavras como "verify", "security", "update"
- TLD não oficial (.net, .org em vez de .com original)

**IMPORTANTE:** Estas são URLs FICTÍCIAS para ilustração.
Nunca acesse URLs suspeitas diretamente!

---

## Como Gerar Casos de Teste Adicionais

### Método 1: Usar Base de Dados PhishTank

PhishTank mantém base pública de URLs de phishing VERIFICADAS e ANTIGAS
(já neutralizadas):

https://www.phishtank.com/developer_info.php

Você pode baixar a base de dados e usar URLs antigas (já desativadas)
para testes.

### Método 2: Criar Domínios de Teste Locais

Configure domínios locais no arquivo hosts:

```
127.0.0.1 test-phishing.local
127.0.0.1 fake-bank.local
```

Use estes domínios apenas para testes internos.

---

## Logs de Teste

Ao executar testes, verifique o arquivo `logs/notas.log` para ver:

```
[13/10/2025 15:30:45] [INFO] [AGGREGATE] Iniciando verificação agregada
[13/10/2025 15:30:46] [SUCCESS] [VirusTotal] 0 de 75 engines marcaram como suspeita
[13/10/2025 15:30:46] [SUCCESS] [PhishTank] URL não encontrada na base de phishing
[13/10/2025 15:30:47] [SUCCESS] [SafeBrowsing] Nenhuma ameaça detectada
[13/10/2025 15:30:47] [SUCCESS] [Spamhaus] Domínio não encontrado em blacklists
[13/10/2025 15:30:47] [INFO] [AGGREGATE] Veredito: Segurança OK
```

---

## Checklist de Testes para TCC

Para validação completa do sistema, execute:

- [ ] Teste com URL segura conhecida (Google, GitHub)
- [ ] Teste com arquivo EICAR
- [ ] Teste com Safe Browsing test URL
- [ ] Teste de verificação manual de URL
- [ ] Teste de verificação manual de e-mail
- [ ] Verificação de detalhes técnicos
- [ ] Teste com API não configurada (verificar mensagem de erro)
- [ ] Teste com credencial inválida (verificar tratamento de erro)
- [ ] Verificação de logs gerados
- [ ] Teste de interface (cores, botões, responsividade)

---

## Métricas para Avaliar

Para o TCC, considere avaliar:

1. **Taxa de Falsos Positivos:**
   - Quantas URLs seguras foram marcadas como suspeitas?
   - Meta: 0% para sites conhecidos

2. **Taxa de Detecção:**
   - Quantas URLs de teste foram corretamente identificadas?
   - Meta: 100% para URLs de teste do Safe Browsing

3. **Tempo de Resposta:**
   - Quanto tempo leva para obter veredito?
   - Meta: < 5 segundos para verificação completa

4. **Concordância entre APIs:**
   - As APIs concordam nos resultados?
   - Analisar casos de divergência

---

## Boas Práticas de Teste

✅ **Fazer:**
- Testar com URLs públicas e seguras
- Usar URLs de teste oficiais (EICAR, Safe Browsing)
- Documentar todos os resultados
- Verificar logs após cada teste
- Testar cenários de erro (API offline, etc)

❌ **Não Fazer:**
- Acessar URLs de phishing reais
- Compartilhar URLs suspeitas com outros
- Testar sem conhecimento e precaução
- Exceder limites de rate das APIs

---

## Referências

- EICAR Test File: https://www.eicar.org/
- Safe Browsing Test: https://testsafebrowsing.appspot.com/
- PhishTank Database: https://www.phishtank.com/
- VirusTotal: https://www.virustotal.com/

---

**Para dúvidas sobre testes, consulte NOTAS.txt ou README.md**

**Desenvolvido para TCC - Ciências da Computação - UNIP 2025**
**Autor: Luan Ladeira Victoni**
