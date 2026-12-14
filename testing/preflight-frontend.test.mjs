import test from 'node:test';
import assert from 'node:assert/strict';
import {auditarHtmlTesting, exigirHtmlTestingSeguro} from './preflight-frontend.mjs';
const html=x=>`<!doctype html><html lang="pt-BR"><body>${x}</body></html>`;
test('aceita interface offline isolada',()=>assert.equal(auditarHtmlTesting(html('<h1>Louvores Testing</h1>')).seguro,true));
test('rejeita URL direta Apps Script oficial',()=>{
 const s=html('<script>const API_URL="https://script.google.com/macros/s/AAA/exec";</script>');
 assert.equal(auditarHtmlTesting(s).seguro,false);
 assert.throws(()=>exigirHtmlTestingSeguro(s),/Apps Script/);
});
test('rejeita URL Apps Script em conteúdo com barras escapadas',()=>{
 const s=html('<script>const url="https:\\/\\/script.google.com\\/macros\\/s\\/AAA\\/exec"</script>');
 assert.equal(auditarHtmlTesting(s).seguro,false);
});
test('rejeita host googleusercontent e formulário externo',()=>{
 assert.equal(auditarHtmlTesting(html('<script>fetch("https://script.googleusercontent.com/macros/echo")</script>')).seguro,false);
 assert.equal(auditarHtmlTesting(html('<form action="https://example.com/send"></form>')).seguro,false);
});
test('rejeita documento incorreto',()=>assert.equal(auditarHtmlTesting('apenas texto').seguro,false));
test('aceita código inofensivo com referências genéricas sem endpoint',()=>{
 assert.equal(auditarHtmlTesting(html('<script>const x="Testing";</script>')).seguro,true);
});
