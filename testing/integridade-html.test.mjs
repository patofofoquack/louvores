import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html = readFileSync(new URL('./app-testing-2027.html', import.meta.url), 'utf8');

test('o arquivo publicado como frontend é HTML completo, não Apps Script', () => {
  assert.match(html, /^\s*<!doctype html>/i);
  assert.match(html, /<html\b[^>]*>/i);
  assert.match(html, /<\/head\s*>/i);
  assert.match(html, /<\/body\s*>/i);
  assert.match(html, /<\/html\s*>\s*$/i);
  assert.doesNotMatch(html, /function\s+doGet\s*\(/);
  assert.doesNotMatch(html, /const\s+LO_ENVIRONMENT\s*=\s*['"]TESTING['"]/);
});

test('o frontend conserva as áreas principais e a montagem', () => {
  assert.match(html, /id=["']save["']/);
  assert.match(html, /id=["']history["']/);
  assert.match(html, /function\s+renderSlots\s*\(/);
  assert.match(html, /function\s+loadHistory\s*\(/);
  assert.match(html, /id=["']loAdminPendingBadge["']/);
  assert.match(html, /<script\b/);
  assert.match(html, /<\/script\s*>/);
});

test('cabeçalho mantém o nome e perfil juntos com ícone de pessoa', () => {
  assert.match(html, /\.lo-profile-identity\{[^}]*row-gap:4px/);
  assert.match(html, /id="loProfileName"/);
  assert.match(html, /id="loConnectivityText"/);
  assert.match(html, /id="myAreaOpen"[^>]*><svg class="lo-user-icon"/);
  assert.doesNotMatch(html, /id="myAreaOpen"[^>]*>♙/);
});
