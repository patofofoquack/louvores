import test from 'node:test';
import assert from 'node:assert/strict';
import {configuracaoPadraoV3} from './permissoes-v3.mjs';
import {editarPessoaV4,alterarPadraoV4,restaurarTodasV4} from './permissoes-v4.mjs';
const cfg=configuracaoPadraoV3();
const p=(id)=>({id,perfil:'Projetor',permissoes:{...cfg.perfis.Projetor},personalizadas:{}});
test('seguindo padrão acompanha mudança',()=>{
 const [atual]=alterarPadraoV4([p('a')],'Projetor','editarCatalogo',true,cfg);
 assert.equal(atual.permissoes.editarCatalogo,true);
});
test('clicar mesmo valor marca personalização invisível',()=>{
 const b=editarPessoaV4(p('b'),'editarCatalogo',false,cfg);
 assert.equal(b.personalizadas.editarCatalogo,true);
 const [atual]=alterarPadraoV4([b],'Projetor','editarCatalogo',true,cfg);
 assert.equal(atual.permissoes.editarCatalogo,false);
});
test('mudanças por opção não congelam as demais',()=>{
 const b=editarPessoaV4(p('b'),'editarCatalogo',false,cfg);
 const [atual]=alterarPadraoV4([b],'Projetor','verHistorico',false,cfg);
 assert.equal(atual.permissoes.verHistorico,false);
 assert.equal(atual.permissoes.editarCatalogo,false);
});
test('reverter padrão não altera configuração personalizada',()=>{
 const b=editarPessoaV4(p('b'),'editarCatalogo',true,cfg);
 const [a]=alterarPadraoV4([b],'Projetor','editarCatalogo',true,cfg);
 const [c]=alterarPadraoV4([a],'Projetor','editarCatalogo',false,cfg);
 assert.equal(c.permissoes.editarCatalogo,true);
});
test('restauração geral apaga marcações e volta a seguir todos os padrões',()=>{
 const b=editarPessoaV4(p('b'),'editarCatalogo',false,cfg);
 const [restaurada]=restaurarTodasV4([b],cfg);
 assert.deepEqual(restaurada.personalizadas,{});
 assert.deepEqual(restaurada.permissoes,cfg.perfis.Projetor);
 assert.equal(b.personalizadas.editarCatalogo,true);
});
test('não permite permissão administrativa não prevista',()=>{
 assert.throws(()=>editarPessoaV4(p('b'),'administrar',true,cfg),/inválida/);
});
