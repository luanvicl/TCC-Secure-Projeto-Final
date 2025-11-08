// TCC Secure - Rota Agregadora de Verificação
// Autor: Luan Ladeira Victoni
// Centraliza e unifica os resultados das APIs de verificação

import express from "express";
import axios from "axios";
import logger from "../lib/logger.js";

const router = express.Router();

// 🔧 Função auxiliar para chamadas seguras
async function safeRequest(apiName, requestFn) {
  try {
    const data = await requestFn();
    logger.success(`${apiName} → Sucesso`);
    return { status: "ok", data };
  } catch (error) {
    logger.error(`${apiName} → Falha: ${error.message}`);
    return { status: "error", message: error.message };
  }
}

// 🔹 Rota agregadora
router.post("/", async (req, res) => {
  const { url, recipients } = req.body;
  const isEmailCheck = !!recipients;
  const resultados = {};

  logger.info(`🔍 Iniciando verificação: ${isEmailCheck ? "E-mail" : "URL"}`);

  // =======================
  // 🔹 VERIFICAÇÃO DE URLS
  // =======================
  if (url) {
    resultados.VirusTotal = await safeRequest("VirusTotal", async () => {
      const { data } = await axios.post("http://localhost:3000/api/virustotal", { url });
      return data;
    });

    resultados.SafeBrowsing = await safeRequest("SafeBrowsing", async () => {
      const { data } = await axios.post("http://localhost:3000/api/safebrowsing", { url });
      return data;
    });

    resultados.Spamhaus = await safeRequest("Spamhaus", async () => {
      const { data } = await axios.post("http://localhost:3000/api/spamhaus", { url });
      return data;
    });
  }

  // ===========================
  // 🔹 VERIFICAÇÃO DE E-MAILS
  // ===========================
  if (recipients) {
    resultados.AbstractAPI = await safeRequest("AbstractAPI", async () => {
      const { data } = await axios.post("http://localhost:3000/api/abstractapi", { recipients });
      return data;
    });

    resultados.Verifalia = await safeRequest("Verifalia", async () => {
      const { data } = await axios.post("http://localhost:3000/api/verifalia", { recipients });
      return data;
    });

    resultados.EmailListVerify = await safeRequest("EmailListVerify", async () => {
      const { data } = await axios.post("http://localhost:3000/api/emaillistverify", { recipients });
      return data;
    });
  }

  // ===============================
  // 🔹 Cálculo do Veredito
  // ===============================
  let veredito = "Segurança OK";
  let justificativa = "Nenhuma ameaça detectada.";

  if (url) {
    const detections = [];
    if (resultados.VirusTotal?.data?.positives > 0) detections.push("VirusTotal");
    if (resultados.SafeBrowsing?.data?.threat_detected) detections.push("SafeBrowsing");
    if (resultados.Spamhaus?.data?.listed) detections.push("Spamhaus");

    if (detections.length === 1) {
      veredito = "Alerta Amarelo";
      justificativa = `⚠️ Fonte ${detections[0]} identificou possível ameaça.`;
    } else if (detections.length > 1) {
      veredito = "Alerta Vermelho";
      justificativa = `🚨 Múltiplas fontes confirmam ameaça. Detectado por: ${detections.join(", ")}.`;
    }
  }

  if (recipients) {
    const emails = resultados.AbstractAPI?.data?.emails || [];
    const total = emails.length;
    const seguros = emails.filter(e => e.safetyLevel === "green").length;
    const amarelos = emails.filter(e => e.safetyLevel === "yellow").length;
    const vermelhos = emails.filter(e => e.safetyLevel === "red").length;

    if (vermelhos > 0) {
      veredito = "Alerta Vermelho";
      justificativa = `❌ ${vermelhos}/${total} e-mails com alto risco detectados.`;
    } else if (amarelos > 0) {
      veredito = "Alerta Amarelo";
      justificativa = `⚠️ ${amarelos}/${total} e-mails suspeitos detectados.`;
    } else {
      veredito = "Segurança OK";
      justificativa = `✅ Todos os e-mails parecem válidos e seguros.`;
    }
  }

  // ===============================
  // 🔹 Retorno final
  // ===============================
  const resultadoFinal = {
    tipo: isEmailCheck ? "email" : "url", // usado pelo popup.js
    veredito,
    justificativa,
    detalhes: resultados,
    timestamp: new Date().toISOString(),
  };

  logger.success(`✅ Verificação concluída: ${veredito}`);
  res.json(resultadoFinal);
});

export default router;
