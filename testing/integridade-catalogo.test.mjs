import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const catalogo = JSON.parse(readFileSync(new URL('./catalogo-unificado-2027.json', import.meta.url), 'utf8'));
const items = catalogo.items;
const numero = value => String(value ?? '').trim().replace(/^0+(?=\d)/, '');

test('catálogo 2027 mantém estrutura válida e IDs únicos', () => {
  assert.ok(Array.isArray(items) && items.length > 0);
  const ids = new Set();
  for (const item of items) {
    assert.ok(typeof item.id === 'string' && item.id.trim(), 'ID vazio');
    assert.ok(!ids.has(item.id), `ID repetido: ${item.id}`);
    ids.add(item.id);
    for (const edicao of ['edicao2018', 'edicao2027']) {
      assert.ok(item[edicao] && typeof item[edicao] === 'object', `${item.id}: ${edicao} ausente`);
    }
  }
});

test('números da Coletânea 2027 não colidem e pertencem a títulos', () => {
  const numeros = new Set();
  for (const item of items) {
    const novo = item.edicao2027;
    if (novo.categoria !== 'Coletânea') continue;
    const n = numero(novo.numero);
    assert.ok(n, `${item.id}: louvor de Coletânea sem número`);
    assert.ok(!numeros.has(n), `número repetido na Coletânea 2027: ${n}`);
    assert.ok(String(novo.nome || '').trim(), `${item.id}: título 2027 vazio`);
    numeros.add(n);
  }
});

test('contracapa CC mantém identificação entre as duas edições', () => {
  const cc = items.filter(x => numero(x.edicao2027.numero) === 'CC');
  assert.equal(cc.length, 1);
  assert.equal(cc[0].id, 'l:r4Dww2G6xy');
  assert.equal(cc[0].edicao2018.numero, 'CC');
  assert.equal(cc[0].edicao2027.categoria, 'Coletânea');
});

test('excluídos 2027 não recebem número novo que disputaria pesquisa numérica', () => {
  for (const item of items.filter(x => x.edicao2027.categoria === 'Excluídos')) {
    assert.ok(!numero(item.edicao2027.numero), `${item.id}: excluído com número novo`);
  }
});
