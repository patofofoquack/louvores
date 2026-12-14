import test from 'node:test';
import assert from 'node:assert/strict';
import {configuracaoPadrao,validarConfiguracao,permissoesEfetivas,modificarPermissao} from './permissoes-configuraveis.mjs';

test('padrão mantém as decisões combinadas',()=>{
 const c=configuracaoPadrao();
 assert.equal(permissoesEfetivas(c,'Instrumentista').editarHistorico,true);
 assert.equal(permissoesEfetivas(c,'Projetor').editarHistorico,false);
 assert.equal(permissoesEfetivas(c,'Obreiro',{aposPalavra:true}).criarLista,false);
 assert.equal(permissoesEfetivas(c,'Obreiro',{aposPalavra:true}).receberNotificacao,false);
 assert.equal(permissoesEfetivas(c,'Obreiro',{aposPalavra:true}).verHistorico,true);
});
test('edições criam versão nova sem mudar entrada',()=>{
 const c=configuracaoPadrao();
 const novo=modificarPermissao(c,{perfil:'Projetor',chave:'editarCatalogo',valor:true});
 assert.equal(c.perfis.Projetor.editarCatalogo,false);
 assert.equal(permissoesEfetivas(novo,'Projetor').editarCatalogo,true);
});
test('regras condicionais podem ser editadas pelo responsável',()=>{
 const novo=modificarPermissao(configuracaoPadrao(),{perfil:'Obreiro',chave:'criarLista',valor:true,condicao:'aposPalavra'});
 assert.equal(permissoesEfetivas(novo,'Obreiro',{aposPalavra:true}).criarLista,true);
});
test('rejeita perfis, chaves e dados inválidos',()=>{
 const c=configuracaoPadrao();
 assert.throws(()=>modificarPermissao(c,{perfil:'Admin',chave:'criarLista',valor:true}),/inválida/);
 assert.throws(()=>modificarPermissao(c,{perfil:'Obreiro',chave:'excluirTodos',valor:true}),/inválida/);
 assert.throws(()=>modificarPermissao(c,{perfil:'Obreiro',chave:'criarLista',valor:'sim'}),/inválida/);
 const corrupto=configuracaoPadrao();
 corrupto.perfis.Projetor.editarHistorico='sim';
 assert.throws(()=>validarConfiguracao(corrupto),/incompletas/);
});
test('configuração não concede autenticação administrativa',()=>{
 const c=configuracaoPadrao();
 assert.equal(Object.hasOwn(c,'admin'),false);
 assert.equal(Object.hasOwn(c,'usuarioResponsavel'),false);
});
