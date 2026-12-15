import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('./app-testing-2027.html',import.meta.url),'utf8');
const backend=readFileSync(new URL('./Code-TESTING-COMPLETO.gs',import.meta.url),'utf8');

test('o HTML Testing usa exclusivamente a implantação de Testing',()=>{
 const endpoints=[...html.matchAll(/https:\/\/script\.google\.com\/macros\/s\/([^/'"\\\s]+)\/exec/g)].map(m=>m[1]);
 assert.ok(endpoints.length>0, 'endpoint do Apps Script ausente');
 assert.deepEqual([...new Set(endpoints)],['AKfycby5k6zhyRk35tB9XAml68tBjfZxqdeLiW1BUJoWHWA3wLq3rTiZqEGmMxsS89RIhiOYhA']);
});

test('o backend continua explicitamente isolado da planilha e do script Live',()=>{
 assert.match(backend,/const LO_ENVIRONMENT = 'TESTING';/);
 assert.match(backend,/const LO_TESTING_SHEET_ID = '1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY';/);
 assert.match(backend,/LO_TESTING_SHEET_ID === LO_LIVE_SHEET_ID/);
 assert.match(backend,/ScriptApp\.getScriptId\(\) === LO_LIVE_SCRIPT_ID/);
 assert.match(backend,/function verificarTesting\(\)/);
});
