/**
 * Louvores — Testing. Projeto Apps Script INDEPENDENTE do projeto da igreja.
 * Esqueleto de publicação do HTML no Drive; não integra o backend antigo.
 * Falha em segurança se a configuração ainda não foi preenchida.
 *
 * Propriedades do script TESTING:
 *   TESTING_HTML_FILE_ID: ID do HTML Testing hospedado no Drive
 *   TESTING_SHEET_ID: ID da planilha Testing (nunca a oficial)
 *   TESTING_ENVIRONMENT: TESTING
 *
 * ATENÇÃO: Não usar IDs oficiais aqui. Publicar somente depois de revisar
 * a configuração e conferir isoladamente a planilha TESTING.
 */
function testingConfig_() {
  const p = PropertiesService.getScriptProperties();
  const env = p.getProperty('TESTING_ENVIRONMENT');
  const htmlId = p.getProperty('TESTING_HTML_FILE_ID');
  const sheetId = p.getProperty('TESTING_SHEET_ID');
  if (env !== 'TESTING' || !htmlId || !sheetId || htmlId === sheetId) {
    throw new Error('Testing não configurado: HTML, ambiente ou planilha ausentes.');
  }
  const sheet = SpreadsheetApp.openById(sheetId);
  if (!sheet || !sheet.getId() || sheet.getId() !== sheetId) {
    throw new Error('Planilha Testing inválida.');
  }
  return { htmlId: htmlId, sheetId: sheetId };
}

function doGet() {
  const cfg = testingConfig_();
  const source = DriveApp.getFileById(cfg.htmlId).getBlob().getDataAsString('UTF-8');
  if (!source || !/<!doctype html|<html/i.test(source)) {
    throw new Error('Arquivo HTML Testing vazio ou inválido.');
  }
  // Bloqueio temporário e deliberadamente conservador: jamais carregar um
  // frontend copiado da Stable com URL absoluta do Apps Script antigo.
  // Quando o backend TESTING tiver endpoint próprio auditado, substituir
  // por uma allowlist EXPLÍCITA do projeto TESTING, nunca remover às cegas.
  if (/https?:\\?\\/\\?\\/(?:script\\.google\\.com|script\\.googleusercontent\\.com)/i.test(source)) {
    throw new Error('Frontend Testing contém URL de Apps Script embutida; publicação bloqueada.');
  }
  return HtmlService.createHtmlOutput(source)
    .setTitle('Louvores — Testing')
    .addMetaTag('viewport', 'width=device-width,initial-scale=1');
}

/** Diagnóstico somente leitura para verificar o alvo antes de qualquer gravação. */
function verificarTesting() {
  const cfg = testingConfig_();
  const s = SpreadsheetApp.openById(cfg.sheetId);
  return { ambiente: 'TESTING', planilha: s.getName(), abas: s.getSheets().map(x => x.getName()) };
}

/* Não há funções de escrita no esqueleto. Elas só serão adicionadas após
 * auditar o backend original e testar o isolamento da planilha de testes. */
