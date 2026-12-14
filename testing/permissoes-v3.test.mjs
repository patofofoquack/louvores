import test from 'node:test';
import assert from 'node:assert/strict';
import {configuracaoPadraoV3,validarPerfisV3,validarPessoaV3,modificarPermissaoPessoalV3,restaurarTodasPessoasV3,permissoesPessoaisEfetivasV3,atribuirPerfilV3} from './permissoes-v3.mjs';
const c=configuracaoPadraoV3();
const pessoa=(perfil='Obreiro')=>({id:'ficticio',nome:'Teste',perfil,permissoes:{...c.perfis[perfil]}});
test('pós-Palavra é uma chave binária do mesmo conjunto',()=>{
 assert.equal(c.perfis.Obreiro.acessoAposPalavra,false);
 assert.equal(c.perfis.Projetor.acessoAposPalavra,true);
 assert.equal(permissoesPessoaisEfetivasV3(pessoa(),{aposPalavra:true}).criarLista,false);
 assert.equal(permissoesPessoaisEfetivasV3(pessoa(),{aposPalavra:true}).verHistorico,true);
});
test('switch muda uma pessoa sem afetar perfil ou outras pessoas',()=>{
 const p=pessoa(),out=modificarPermissaoPessoalV3(p,'criarLista',false);
 assert.equal(out.permissoes.criarLista,false);
 assert.equal(p.permissoes.criarLista,true);
 assert.equal(c.perfis.Obreiro.criarLista,true);
});
test('restaurar todas repõe regras dos perfis e mantém sua atribuição',()=>{
 const input=[modificarPermissaoPessoalV3(pessoa(),'editarCatalogo',true),modificarPermissaoPessoalV3(pessoa('Projetor'),'verHistorico',false)];
 const out=restaurarTodasPessoasV3(input,c);
 assert.equal(out[0].perfil,'Obreiro');assert.equal(out[1].perfil,'Projetor');
 assert.deepEqual(out[0].permissoes,c.perfis.Obreiro);
 assert.deepEqual(out[1].permissoes,c.perfis.Projetor);
 assert.equal(input[0].permissoes.editarCatalogo,true);
});
test('trocar perfil redefine todos os switches ao novo perfil',()=>{
 const p=modificarPermissaoPessoalV3(pessoa(),'editarCatalogo',true);
 const out=atribuirPerfilV3(p,'Projetor',c);
 assert.equal(out.perfil,'Projetor');
 assert.deepEqual(out.permissoes,c.perfis.Projetor);
});
test('rejeitar privilégios não declarados e valores inválidos',()=>{
 assert.throws(()=>modificarPermissaoPessoalV3(pessoa(),'administrar',true),/inválida/);
 assert.throws(()=>modificarPermissaoPessoalV3(pessoa(),'criarLista','sim'),/inválida/);
 assert.throws(()=>validarPerfisV3({...c,perfis:{...c.perfis,Admin:{}}}),/inválidos/);
 assert.throws(()=>validarPessoaV3({...pessoa(),permissoes:{...pessoa().permissoes,admin:true}}),/inválida/);
});
