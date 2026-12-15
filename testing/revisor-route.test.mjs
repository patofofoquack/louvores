import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./Code-TESTING-COMPLETO.gs', import.meta.url), 'utf8');

test('Revisor is served from a dedicated route on the existing Testing deployment', () => {
  assert.match(source, /if \(p\.app === 'revisor'\)/);
  assert.match(source, /LO_REVISOR_HTML_FILE_ID = '1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4'/);
  assert.match(source, /HtmlService\.createHtmlOutput\(source\)/);
});

test('Revisor persistence uses its own Drive JSON and folder', () => {
  assert.match(source, /LO_REVISOR_FOLDER_ID = '1jnhqtPLiX9Xk3sQ42Ai80hTrLi6lfhOJ'/);
  assert.match(source, /LO_REVISOR_DATA_NAME = 'revisoes-coletanea-2027-oficial\.json'/);
  assert.match(source, /function getRevisions\(\)/);
  assert.match(source, /function saveRevisions\(request\)/);
  assert.match(source, /function backupNow\(\)/);
  assert.match(source, /loTestingGuard_\(\)/);
});

test('Revisor accepts special CC record 0 as well as numbered songs', () => {
  assert.ok(source.includes("const validKey = k === '0' || /^[1-9]\\\\d{0,3}$/.test(k);"));
  assert.match(source, /Number\(k\) > 827/);
});

test('Existing Louvores API routes remain present', () => {
  for (const route of ['registro', 'historico', 'catalogo_manual']) {
    assert.ok(source.includes("p.action === '" + route + "'"), 'missing route ' + route);
  }
  assert.match(source, /function doPost\(e\)/);
});