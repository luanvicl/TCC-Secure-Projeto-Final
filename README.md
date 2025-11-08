# 🛡️ TCC Secure — Detector de Phishing

Sistema completo para **verificação de URLs e e-mails** contra ameaças de *phishing*, integrando múltiplas APIs de segurança.  
Desenvolvido como projeto de TCC por **Luan Ladeira Victoni** — Curso de **Ciência da Computação (UNIP)**.

---

## 🚀 Como Iniciar o Projeto

### 🧩 Backend
Execute o servidor responsável por integrar as APIs e aplicar as regras de decisão:

```bash
node server/index.js
```

O backend ficará disponível em:  
👉 [http://localhost:3000](http://localhost:3000)

---

### 💻 Frontend
Interface do dashboard e painel de visualização:

```bash
npm run dev
```

Por padrão, roda em:  
👉 [http://localhost:8080](http://localhost:8080)

---

## 🔑 Configuração das Chaves de API

Crie um arquivo `.env` na raiz do projeto com as credenciais abaixo  
(baseando-se no modelo `.env.example`):

```env
VT_API_KEY=sua_chave_virustotal
SAFE_BROWSING_KEY=sua_chave_google
ABSTRACTAPI_KEY=sua_chave_abstractapi
VERIFALIA_USERNAME=seu_usuario_verifalia
VERIFALIA_PASSWORD=sua_senha_verifalia
EMAIL_LIST_VERIFY_KEY=sua_chave_emaillistverify
```

> ⚠️ **Importante:** Verifique se as variáveis têm os mesmos nomes do código, incluindo o `EMAIL_LIST_VERIFY_KEY`.

---

## 🧠 APIs Integradas

### 🔍 Verificação de URLs
| Serviço | Função Principal |
|----------|------------------|
| **VirusTotal** | Análise de ameaças com base em múltiplos mecanismos antivírus |
| **Google Safe Browsing** | Detecção de sites de phishing e malware conhecidos |
| **Spamhaus** | Checagem de listagem em blacklists e reputação de domínios |

### ✉️ Verificação de E-mails
| Serviço | Função Principal |
|----------|------------------|
| **AbstractAPI** | Validação de estrutura, domínio e reputação do e-mail |
| **Verifalia** | Teste real de entregabilidade e classificação de risco |
| **EmailListVerify** | Verificação de existência e integridade da caixa de entrada |

---

## 🌐 Extensão Chrome

1. Gere a versão da extensão:
   ```bash
   node scripts/build-extension.js
   ```
2. Acesse `chrome://extensions/`
3. Ative **Modo do Desenvolvedor**
4. Clique em **Carregar sem compactação**
5. Selecione a pasta `extension/`

A extensão permite:
- Verificação automática da página atual;
- Checagem manual de URLs e destinatários de e-mail;
- Exibição de detalhes técnicos e níveis de risco.

---

## ⚙️ Estrutura do Projeto

```
TCC-Secure/
 ├── server/
 │   ├── routes/         # Rotas de integração com as APIs externas
 │   ├── lib/            # Normalizadores, logger e decisão
 │   └── index.js        # Servidor principal (backend)
 ├── extension/          # Códigos da extensão Chrome
 ├── public/             # Dashboard e assets
 ├── scripts/            # Scripts utilitários (build da extensão)
 ├── .env.example        # Exemplo de configuração de credenciais
 └── README.md           # Documentação do projeto
```

---

## 🧩 Funcionalidades

✅ Verificação de segurança em tempo real (URLs e e-mails)  
✅ Exibição visual com níveis de alerta:  
- 🟢 **Seguro**  
- 🟡 **Atenção (Suspeito)**  
- 🔴 **Perigoso (Phishing detectado)**  
✅ Interface integrada ao navegador via extensão  
✅ Sistema de decisão baseado em consenso entre múltiplas APIs  
✅ Logs detalhados e auditoria no backend  

---

## 🧑‍💻 Autor

**Luan Ladeira Victoni**  
📘 Projeto de Conclusão de Curso — UNIP (Ciência da Computação, 2025)  
🔗 GitHub: [github.com/luanvictoni](https://github.com/luanvictoni)

---

## 🛠️ Licença

Este projeto é de uso acadêmico e educativo.  
© 2025 — Luan Ladeira Victoni. Todos os direitos reservados.
