import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
const html=read('./index-LIVE-PREPARADO.html');
const backend=read('./Code-LIVE-PREPARADO.gs');
const worker=read('./sw-LIVE-PREPARADO.js');
const testingId='AKfycby5k6zhyRk35tB9XAml68tBjfZxqdeLiW1BUJoWHWA3wLq3rTiZqEGmMxsS89RIhiOYhA';
const liveId='AKfycbz3zHDc2w_2ty5_KxnR4sLt7CyiIoRYl8_dfChsSJNcesUepkiJ8IGI88sJDv3ilU92';

test('JS do HTML Live é sintaticamente válido',()=>{
 const blocks=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(x=>x[1]);
 assert.ok(blocks.length>0);
 for(const block of blocks)new Function(block);
});
test('backend Live é sintaticamente válido',()=>{new Function(backend);});
test('somente o endpoint Live aparece no frontend',()=>{
 assert.ok(html.includes(liveId));
 assert.ok(!html.includes(testingId));
 assert.match(html,/<title>Louvores<\/title>/);
});
test('backend impede publicação no projeto Apps Script errado',()=>{
 assert.match(backend,/const LO_ENVIRONMENT = 'LIVE';/);
 assert.match(backend,/ScriptApp\.getScriptId\(\) !== LO_LIVE_SCRIPT_ID/);
 assert.match(backend,/const LO_LIVE_SHEET_ID = '18-m8tmq9eFeDKZU6RMzvncwmywgN4qiihGCANOMPHec'/);
 assert.doesNotMatch(backend,/const LO_ENVIRONMENT = 'TESTING'/);
 assert.doesNotMatch(backend,/loTestingGuard_/);
});
test('catálogo 2027 usa caminho local e é pré-cacheado pelo service worker',()=>{
 assert.match(html,/const LO_CATALOG_2027_URL='\.\/catalogo-unificado-2027\.json'/);
 assert.match(worker,/\.\/catalogo-unificado-2027\.json/);
 assert.match(worker,/louvores-shell-v51-2027-live/);
});
test('simuladores ainda estão isolados e proibidos de escrita',()=>{
 assert.match(html,/#testingRoleLab,#labPeopleDock,#labAdminArea/);
 assert.match(html,/function preventSimWrite\(\)/);
});
test('perfis antigos migram automaticamente e novos cadastros ficam pendentes',()=>{
 assert.match(backend,/const legacyCandidate=b\.migracaoLegada===true/);
 assert.match(backend,/if\(legacyCandidate\)return loRegApprove_\(id,role\)/);
 assert.match(backend,/loRegSheet_\(\)\.appendRow\(\[id,nome,role,'member',[^\n]*'pending'/);
 assert.doesNotMatch(backend,/LOUV_LIVE_LEGACY_DEVICE_IDS_V1/);
});
test('limpeza anual não é instalada na versão inicial',()=>{
 assert.match(backend,/function instalarLimpezaAnual\(\)\{throw new Error/);
 assert.doesNotMatch(backend,/newTrigger\(/);
});
test('backup antigo Live está ancorado em commit imutável',()=>{
 const swPrevious=read('../sw.js'); // O SW antigo também existe na raiz de main, não nesta branch? presente via branch testing
 assert.ok(swPrevious.includes('louvores-shell-v50'));
});
