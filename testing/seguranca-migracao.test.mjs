import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const backend=readFileSync(new URL('./Code-TESTING-COMPLETO.gs',import.meta.url),'utf8');
const frontend=readFileSync(new URL('./app-testing-2027.html',import.meta.url),'utf8');

test('migração automática exige janela E lista de aparelhos confiáveis no servidor',()=>{
 assert.match(backend,/LOUV_TESTING_LEGACY_MIGRATION_UNTIL/);
 assert.match(backend,/LOUV_TESTING_LEGACY_DEVICE_IDS_V1/);
 assert.match(backend,/legacyCandidate=b\.migracaoLegada===true&&legacyTrusted\.includes\(id\)/);
 assert.match(backend,/legacyCandidate&&legacyWindow/);
 assert.doesNotMatch(backend,/const legacyCandidate=b\.migracaoLegada===true;/);
});

test('frontend não pode decidir sozinho a autorização legada',()=>{
 assert.match(frontend,/migracaoLegada:loLegacyEligible/);
 assert.match(backend,/legacyTrusted\.includes\(id\)/);
});

test('nenhum mecanismo de limpeza anual fica ativado por simples leitura do script',()=>{
 assert.match(backend,/function preverLimpezaAnualTesting\(\)/);
 assert.match(backend,/function instalarLimpezaAnualTesting\(\)/);
 assert.doesNotMatch(backend,/^\s*instalarLimpezaAnualTesting\(\);\s*$/m);
});
