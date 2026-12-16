import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const backend=readFileSync(new URL('./Code-TESTING-COMPLETO.gs',import.meta.url),'utf8');
const frontend=readFileSync(new URL('./app-testing-2027.html',import.meta.url),'utf8');

const registration=backend.slice(backend.indexOf('function loRegRegister_(b){'),backend.indexOf('// Conta administrativa única',backend.indexOf('function loRegRegister_(b){')));
const afterAppend=registration.slice(registration.indexOf("loRegSheet_().appendRow([id,nome,role,'member'"));

test('migração Testing só autoriza cadastro existente antes do corte e na janela do servidor',()=>{
 assert.match(backend,/function loRegLegacyRecord_\(record\)/);
 assert.match(backend,/LOUV_TESTING_LEGACY_MIGRATION_CUTOFF/);
 assert.match(backend,/LOUV_TESTING_LEGACY_MIGRATION_UNTIL/);
 assert.match(backend,/const legacyCandidate=loRegLegacyRecord_\(old\);/);
 assert.match(registration,/if\(!\(legacyCandidate&&legacyWindow\)\)throw Error/);
 assert.match(registration,/if\(legacyCandidate&&legacyWindow\)return loRegApprove_\(id,loRegRole_\(old\.solicitado\)\);/);
});

test('flag de migração do navegador não concede perfil privilegiado a cadastro novo',()=>{
 // O frontend pode informar sua origem, mas a decisão de autorização é do servidor.
 assert.match(frontend,/migracaoLegada:loLegacyEligible/);
 assert.doesNotMatch(registration,/legacyCandidate=b\.migracaoLegada/);
 assert.match(registration,/const legacyCandidate=loRegLegacyRecord_\(old\);/);
 assert.match(registration,/loRegSheet_\(\)\.appendRow\(\[id,nome,role,'member',[^\n]*'pending'/);
 assert.doesNotMatch(afterAppend,/loRegApprove_\(/);
 assert.match(afterAppend,/loRegNotifyAdmin_\('novo',nome,role\)/);
});

test('credencial existente não pode ser substituída por segredo diferente',()=>{
 assert.match(registration,/else if\(old\.chaveHash!==hash\)/);
 assert.match(registration,/Credencial incompatível/);
});

test('nenhum mecanismo de limpeza anual fica ativado por simples leitura do script',()=>{
 assert.match(backend,/function preverLimpezaAnualTesting\(\)/);
 assert.match(backend,/function instalarLimpezaAnualTesting\(\)/);
 assert.doesNotMatch(backend,/^\s*instalarLimpezaAnualTesting\(\);\s*$/m);
});
