#!/usr/bin/env node

// TCC Secure - Script de Build da Extensão
// Autor: Luan Ladeira Victoni
// Empacota a extensão em arquivo .zip para instalação

const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const EXTENSION_DIR = path.join(__dirname, '../extension');
const OUTPUT_DIR = path.join(__dirname, '../dist');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'tcc-secure-extension.zip');

async function buildExtension() {
  console.log('🔨 TCC Secure - Build da Extensão');
  console.log('==================================');

  // Verificar se diretório da extensão existe
  if (!fs.existsSync(EXTENSION_DIR)) {
    console.error('❌ Erro: Diretório da extensão não encontrado:', EXTENSION_DIR);
    process.exit(1);
  }

  // Criar diretório de output se não existir
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log('✓ Diretório dist/ criado');
  }

  // Remover .zip anterior se existir
  if (fs.existsSync(OUTPUT_FILE)) {
    fs.unlinkSync(OUTPUT_FILE);
    console.log('✓ Arquivo anterior removido');
  }

  // Criar stream de output
  const output = fs.createWriteStream(OUTPUT_FILE);
  const archive = archiver('zip', {
    zlib: { level: 9 } // Máxima compressão
  });

  return new Promise((resolve, reject) => {
    output.on('close', () => {
      const sizeMB = (archive.pointer() / 1024 / 1024).toFixed(2);
      console.log('✓ Extensão empacotada com sucesso!');
      console.log(`📦 Tamanho: ${sizeMB} MB`);
      console.log(`📍 Localização: ${OUTPUT_FILE}`);
      console.log('');
      console.log('Para instalar a extensão:');
      console.log('1. Abra Chrome/Edge e acesse: chrome://extensions/');
      console.log('2. Ative "Modo do desenvolvedor" (canto superior direito)');
      console.log('3. Clique em "Carregar sem compactação"');
      console.log('4. Selecione a pasta: extension/');
      console.log('');
      console.log('OU extraia o .zip e carregue a pasta extraída');
      resolve();
    });

    archive.on('error', (err) => {
      console.error('❌ Erro ao criar .zip:', err);
      reject(err);
    });

    archive.on('warning', (err) => {
      if (err.code === 'ENOENT') {
        console.warn('⚠️  Aviso:', err);
      } else {
        reject(err);
      }
    });

    // Pipe archive data to file
    archive.pipe(output);

    // Adicionar todos os arquivos da extensão
    archive.directory(EXTENSION_DIR, 'tcc-secure-extension');

    // Finalizar
    archive.finalize();
  });
}

// Executar build
buildExtension().catch((error) => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
});
