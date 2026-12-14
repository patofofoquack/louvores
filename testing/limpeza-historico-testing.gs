/**
 * Louvores — limpeza anual do Histórico (SOMENTE TESTING).
 *
 * Acrescentar ao Code.gs do Apps Script TESTING independente.
 * Requer as funções existentes: loTestingGuard_, loSpreadsheet_, loCultosSheet_,
 * loSongsSheet_, loDate, loBool e LO_TZ.
 *
 * Não instalar no projeto Live. A rotina diária só é criada quando
 * instalarLimpezaAnualTesting() for executada manualmente no projeto TESTING.
 * Nenhum dado é apagado sem um backup completo confirmado.
 */
const LO_LIMPEZA_TESTING_SCRIPT_LIVE = '1gcfNPV2CkCYijeoxYZ1y4JE56142blZNYaQqEPF0OCiBIh0CFomvd390';
const LO_LIMPEZA_TESTING_PLANILHA = '1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY';

/** Protege também caso este módulo seja colado por engano no projeto Live. */
function loLimpezaGuardTesting_() {
  const id = loTestingGuard_();
  if (id !== LO_LIMPEZA_TESTING_PLANILHA ||
      ScriptApp.getScriptId() === LO_LIMPEZA_TESTING_SCRIPT_LIVE ||
      loSpreadsheet_().getId() !== LO_LIMPEZA_TESTING_PLANILHA) {
    throw new Error('Limpeza bloqueada: ambiente não é o Testing esperado.');
  }
}

/** Calendário local: preserva o dia da data do culto, sem depender da hora. */
function loLimpezaLimite_(hoje) {
  const now = hoje || new Date();
  const date = new Date(now.getTime());
  const iso = Utilities.formatDate(date, LO_TZ, 'yyyy-MM-dd');
  const parts = iso.split('-').map(Number);
  // Define a data-limite exatamente um ano civil atrás.
  // 29/02 recua para o último dia de fevereiro quando necessário.
  const previous = new Date(Date.UTC(parts[0] - 1, parts[1] - 1, Math.min(
    parts[2], new Date(Date.UTC(parts[0] - 1, parts[1], 0)).getUTCDate())));
  return Utilities.formatDate(previous, 'UTC', 'yyyy-MM-dd');
}

/** Impede que datas corrompidas pareçam muito antigas e sejam excluídas. */
function loLimpezaDataValida_(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [ano, mes, dia] = iso.split('-').map(Number);
  if (ano < 1900 || ano > 2100 || mes < 1 || mes > 12 || dia < 1) return false;
  return dia <= new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

/** Somente anos completos. Um culto da data-limite ainda é preservado. */
function loLimpezaCandidatos_(rows, limite) {
  return rows.slice(1).map((r, idx) => ({
    linha: idx + 2,
    id: String(r[0] || '').trim(),
    data: loDate(r[1]),
    especial: loBool(r[6])
  })).filter(r => r.id && loLimpezaDataValida_(r.data) &&
    r.data < limite && !r.especial);
}

/** Seguro para abrir e conferir, não grava nem exclui. */
function preverLimpezaAnualTesting() {
  loLimpezaGuardTesting_();
  const a = loCultosSheet();
  const linhas = a.getDataRange().getValues();
  const limite = loLimpezaLimite_();
  const candidatos = loLimpezaCandidatos_(linhas, limite);
  const especiaisAntigos = linhas.slice(1).filter(r =>
    String(r[0] || '').trim() && loBool(r[6]) &&
    /^\d{4}-\d{2}-\d{2}$/.test(loDate(r[1])) && loDate(r[1]) < limite);
  return {
    ambiente: 'TESTING',
    simulacao: true,
    limiteExclusivo: limite,
    cultosElegiveis: candidatos.length,
    cultosEspeciaisProtegidos: especiaisAntigos.length,
    registros: candidatos.map(r => ({id: r.id, data: r.data}))
  };
}

/** Executada pelo gatilho diário somente depois de instalar no Testing. */
function limparCultosAntigosTesting() {
  loLimpezaGuardTesting_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('Outra operação está em andamento.');
  try {
    const ss = loSpreadsheet_();
    const a = loCultosSheet(), b = loSongsSheet();
    const rows = a.getDataRange().getValues();
    const limite = loLimpezaLimite_();
    const candidatos = loLimpezaCandidatos_(rows, limite);
    if (!candidatos.length) {
      return {ambiente: 'TESTING', excluidos: 0, motivo: 'Nenhum culto antigo elegível.'};
    }

    // Não avançar com IDs duplicados ou linhas de data corrompidas.
    const idsPlanilha = rows.slice(1).filter(r => String(r[0] || '').trim())
      .map(r => String(r[0]).trim());
    if (new Set(idsPlanilha).size !== idsPlanilha.length) {
      throw new Error('IDs repetidos na aba Cultos; exclusão bloqueada.');
    }

    const songRows = b.getDataRange().getValues();
    const candidateIds = new Set(candidatos.map(r => r.id));
    const matchingSongs = songRows.slice(1).filter(r => candidateIds.has(String(r[0] || '').trim())).length;

    // Backup integral ANTES de remover uma única linha.
    // A cópia fica no mesmo diretório da planilha Testing, quando disponível.
    const original = DriveApp.getFileById(ss.getId());
    const stamp = Utilities.formatDate(new Date(), LO_TZ, 'yyyy-MM-dd HHmmss');
    const name = 'BACKUP LIMPEZA ANUAL — TESTING — ' + stamp;
    const parents = original.getParents();
    const backup = parents.hasNext() ?
      original.makeCopy(name, parents.next()) : original.makeCopy(name);
    if (!backup || !backup.getId()) throw new Error('Falha ao criar backup.');
    const backupSS = SpreadsheetApp.openById(backup.getId());
    const backupCultos = backupSS.getSheetByName('Cultos');
    const backupSongs = backupSS.getSheetByName('Louvores do culto');
    const backupCatalog = backupSS.getSheetByName('Catálogo manual');
    if (!backupCultos || !backupSongs || !backupCatalog ||
        backupCultos.getLastRow() !== a.getLastRow() ||
        backupSongs.getLastRow() !== b.getLastRow() ||
        backupCatalog.getLastRow() !== ss.getSheetByName('Catálogo manual').getLastRow()) {
      throw new Error('Backup incompleto ou não confirmado; nada foi excluído.');
    }
    // Garantir que os IDs que serão removidos também existam no backup.
    const backedUpIds = new Set(backupCultos.getDataRange().getValues()
      .slice(1).map(r => String(r[0] || '').trim()));
    if (candidatos.some(r => !backedUpIds.has(r.id))) {
      throw new Error('Backup sem todos os cultos elegíveis; nada foi excluído.');
    }

    // Remover primeiro os louvores vinculados; linhas de baixo para cima.
    for (let i = songRows.length - 1; i > 0; i--) {
      if (candidateIds.has(String(songRows[i][0] || '').trim())) b.deleteRow(i + 1);
    }
    for (const r of candidatos.slice().sort((x,y) => y.linha - x.linha)) {
      a.deleteRow(r.linha);
    }
    SpreadsheetApp.flush();
    return {
      ambiente: 'TESTING', excluidos: candidatos.length,
      louvoresExcluidos: matchingSongs, backupId: backup.getId(),
      limiteExclusivo: limite
    };
  } finally { lock.releaseLock(); }
}

/** Instala no projeto Testing após executar e revisar preverLimpezaAnualTesting(). */
function instalarLimpezaAnualTesting() {
  loLimpezaGuardTesting_();
  const existentes = ScriptApp.getProjectTriggers().filter(t =>
    t.getHandlerFunction() === 'limparCultosAntigosTesting');
  if (existentes.length > 1) throw new Error('Gatilhos duplicados; revise antes de instalar.');
  if (!existentes.length) {
    ScriptApp.newTrigger('limparCultosAntigosTesting')
      .timeBased().everyDays(1).atHour(3).create();
  }
  return {ambiente:'TESTING', instalado:true, gatilhos:1};
}

/** Desliga a limpeza automática do Testing; não recupera exclusões anteriores. */
function desinstalarLimpezaAnualTesting() {
  loLimpezaGuardTesting_();
  const triggers = ScriptApp.getProjectTriggers().filter(t =>
    t.getHandlerFunction() === 'limparCultosAntigosTesting');
  triggers.forEach(t => ScriptApp.deleteTrigger(t));
  return {ambiente:'TESTING', removidos:triggers.length};
}
