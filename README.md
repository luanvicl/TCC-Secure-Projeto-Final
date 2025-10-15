# TCC Secure - Sistema de Detecção de Phishing

**Trabalho de Conclusão de Curso - 2025**  
**Autor:** Luan Ladeira Victoni  
**Curso:** Ciências da Computação  
**Instituição:** UNIP (Universidade Paulista)

---

## 📋 Sobre o Projeto

O **TCC Secure** é uma extensão de navegador (Chrome/Edge) que auxilia usuários inexperientes ou idosos a detectar tentativas de phishing em URLs e conteúdos de e-mail. O sistema utiliza múltiplas APIs de segurança reconhecidas mundialmente para fornecer análises precisas e vereditos fáceis de entender através de um sistema de cores semafórico.

### Principais Características

- ✅ **Extensão de Navegador**: Manifest V3 para Chrome e Edge
- ✅ **Backend Node.js**: Proxy seguro para APIs externas
- ✅ **Múltiplas Fontes**: VirusTotal, PhishTank, Safe Browsing, Spamhaus
- ✅ **Algoritmo de Decisão**: Análise agregada com vereditos claros
- ✅ **Sistema de Logs**: Registro detalhado de todas as operações
- ✅ **Dashboard Local**: Interface web para monitoramento e controle

---

## 🚀 Pré-requisitos

- **Node.js** versão 16 ou superior ([Download](https://nodejs.org/))
- **npm** (incluído com Node.js)
- Navegador **Chrome** ou **Edge**
- Credenciais de API (veja seção de Configuração)

---

## ⚙️ Configuração Inicial

### 1. Clonar o Repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd TCC-Secure
```

### 2. Instalar Dependências

```bash
npm install
```

### 3. Configurar Variáveis de Ambiente

**IMPORTANTE:** As credenciais de API NUNCA devem ser incluídas no código-fonte.

1. Copie o arquivo de exemplo:
```bash
cp .env.example .env
```

2. Edite o arquivo `.env` e adicione suas chaves de API:

```env
VT_API_KEY=sua_chave_virustotal_aqui
PHISHTANK_API_KEY=sua_chave_phishtank_aqui
SAFE_BROWSING_KEY=sua_chave_safebrowsing_aqui
```

#### Como Obter as Chaves de API:

**VirusTotal:**
- Acesse: https://www.virustotal.com/
- Crie uma conta gratuita
- Vá em Perfil → API Key
- Copie a chave e adicione no `.env`

**PhishTank:**
- Acesse: https://www.phishtank.com/api_info.php
- Solicite API key mencionando uso educacional/TCC
- Adicione no `.env` quando receber

**Google Safe Browsing:**
- Acesse: https://console.cloud.google.com/
- Crie um projeto ou selecione existente
- Ative a Safe Browsing API
- Crie credenciais (API Key)
- Adicione no `.env`

**Spamhaus (Opcional):**
- Usa DNS público por padrão (gratuito para uso acadêmico)
- Para uso comercial: https://www.spamhaus.org/

### 4. Usando GitHub Secrets (Alternativa Segura)

Se você publicar o projeto no GitHub, use Secrets em vez de `.env`:

1. Vá para Settings → Secrets and variables → Actions
2. Adicione cada variável como um secret separado
3. No repositório local, use variáveis de ambiente do sistema

**Linux/Mac:**
```bash
export VT_API_KEY="sua_chave_aqui"
export PHISHTANK_API_KEY="sua_chave_aqui"
export SAFE_BROWSING_KEY="sua_chave_aqui"
```

**Windows PowerShell:**
```powershell
$env:VT_API_KEY="sua_chave_aqui"
$env:PHISHTANK_API_KEY="sua_chave_aqui"
$env:SAFE_BROWSING_KEY="sua_chave_aqui"
```

**Windows CMD:**
```cmd
set VT_API_KEY=sua_chave_aqui
set PHISHTANK_API_KEY=sua_chave_aqui
set SAFE_BROWSING_KEY=sua_chave_aqui
```

---

## 🎯 Como Usar

### Iniciar o Backend

```bash
npm run dev
```

O servidor iniciará em `http://localhost:3000` e mostrará:
- Status do servidor
- Credenciais configuradas
- Dashboard disponível

### Instalar a Extensão

**Opção 1: Modo Desenvolvedor (Recomendado para testes)**

1. Abra Chrome/Edge
2. Acesse `chrome://extensions/` (ou `edge://extensions/`)
3. Ative **"Modo do desenvolvedor"** (canto superior direito)
4. Clique em **"Carregar sem compactação"**
5. Selecione a pasta `extension/` do projeto
6. A extensão aparecerá na barra de ferramentas

**Opção 2: Gerar arquivo .zip**

```bash
npm run build-extension
```

O arquivo `.zip` será gerado em `dist/tcc-secure-extension.zip`

### Usar a Extensão

1. **Verificação Automática:**
   - Navegue para qualquer página
   - Clique no ícone da extensão
   - Veja o veredito instantâneo

2. **Verificação Manual:**
   - Clique no ícone da extensão
   - Clique em "Verificar Manualmente"
   - Escolha verificar URL ou E-mail
   - Cole o conteúdo e clique em "Verificar"

3. **Ver Detalhes:**
   - Após qualquer verificação
   - Clique em "Detalhes"
   - Veja análise completa de cada serviço

---

## 📊 Dashboard Local

Acesse `http://localhost:3000` para:
- Ver status do backend
- Monitorar logs em tempo real
- Baixar extensão empacotada
- Ver estatísticas de uso
- Ler documentação integrada

---

## 🧪 Testes

### URLs de Teste Públicas

Para testar o sistema, use estas URLs públicas conhecidas:

**URLs Seguras:**
- `https://www.google.com`
- `https://www.github.com`
- `https://www.microsoft.com`

**URLs de Teste de Phishing (SINTÉTICAS - NÃO MALICIOSAS):**
- Consulte o arquivo `EXEMPLOS_TESTES.md` para lista completa
- NUNCA teste com URLs de phishing reais

### Executar Testes Unitários

```bash
npm run test
```

---

## 📁 Estrutura do Projeto

```
TCC-Secure/
├── extension/              # Extensão de navegador
│   ├── manifest.json       # Configuração Manifest V3
│   ├── src/
│   │   ├── popup.html      # Interface do popup
│   │   ├── popup.js        # Lógica do popup
│   │   ├── content-script.js  # Captura de e-mails
│   │   ├── background.js   # Service worker
│   │   └── styles.css      # Estilos
│   └── assets/
│       └── icon-128.png    # Ícone da extensão
├── server/                 # Backend Node.js
│   ├── index.js            # Servidor principal
│   ├── routes/             # Rotas de API
│   │   ├── virustotal.js
│   │   ├── phishtank.js
│   │   ├── safebrowsing.js
│   │   ├── spamhaus.js
│   │   └── emailReader.js
│   └── lib/                # Bibliotecas
│       ├── api-normalizer.js  # Normalização de respostas
│       ├── decision.js     # Algoritmo de decisão
│       └── logger.js       # Sistema de logs
├── scripts/
│   └── build-extension.js  # Script de empacotamento
├── logs/                   # Logs (gerado automaticamente)
│   └── notas.log
├── README.md               # Este arquivo
├── NOTAS.txt               # Explicações detalhadas
├── EXEMPLOS_TESTES.md      # URLs de teste
├── .env.example            # Exemplo de variáveis
├── .env                    # Credenciais (NÃO COMMITADO)
└── package.json            # Dependências

```

---

## 🔒 Segurança e Boas Práticas

### NUNCA faça:
- ❌ Incluir credenciais no código
- ❌ Commitar o arquivo `.env`
- ❌ Compartilhar suas chaves de API
- ❌ Testar com URLs de phishing reais

### SEMPRE faça:
- ✅ Usar `.env` para credenciais
- ✅ Verificar que `.gitignore` inclui `.env`
- ✅ Usar GitHub Secrets em repositórios públicos
- ✅ Respeitar limites de rate das APIs
- ✅ Mencionar uso educacional ao solicitar APIs

---

## 📚 Scripts Disponíveis

```bash
npm run dev              # Inicia servidor em modo desenvolvimento
npm run build-extension  # Gera .zip da extensão
npm run test             # Executa testes unitários
npm run lint             # Verifica qualidade do código
```

---

## 🐛 Troubleshooting

### Erro: "API Key não configurada"
- Verifique se o arquivo `.env` existe
- Confirme que as chaves estão corretas
- Reinicie o servidor após editar `.env`

### Erro: "Credenciais inválidas"
- Verifique se as chaves de API estão ativas
- Confirme que não expirou o período de teste
- Verifique limites de rate (requisições/dia)

### Extensão não aparece
- Verifique se o "Modo do desenvolvedor" está ativo
- Recarregue a extensão em `chrome://extensions/`
- Verifique erros no console da extensão

### Backend não conecta
- Confirme que a porta 3000 está livre
- Verifique firewall/antivírus
- Tente mudar a porta no `.env` (variável PORT)

---

## 📖 Documentação Adicional

- **NOTAS.txt**: Explicações detalhadas de cada arquivo
- **EXEMPLOS_TESTES.md**: URLs públicas para testes
- Documentação inline: Cada arquivo contém comentários explicativos

---

## 📞 Suporte Acadêmico

Este é um projeto de TCC com fins educacionais.

**Desenvolvedor:** Luan Ladeira Victoni  
**Orientador:** [Nome do orientador]  
**Instituição:** UNIP - Universidade Paulista  
**Curso:** Ciências da Computação  
**Ano:** 2025

---

## 📄 Licença

Este projeto é desenvolvido para fins acadêmicos (TCC).

---

## 🙏 Agradecimentos

- APIs utilizadas: VirusTotal, PhishTank, Google Safe Browsing, Spamhaus
- Comunidade open-source
- Orientadores e professores da UNIP

---

**Commit Inicial Sugerido:**
```bash
git add .
git commit -m "feat: init TCC Secure - extension + backend + docs"
git push origin main
```
