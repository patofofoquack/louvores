import test from 'node:test';
import assert from 'node:assert/strict';
import {criarCadastroTeste,atribuirPerfil,validarCadastro,listarHistoricoPerfis} from './atribuicao-perfis.mjs';
const cadastro=()=>criarCadastroTeste([
 {id:'teste.maria',nome:'Pessoa fictícia A',perfil:'Projetor'},
 {id:'teste.joao',nome:'Pessoa fictícia B',perfil:'Obreiro'}
]);
const pedido=()=>({usuario:'teste.maria',perfil:'Instrumentista',revisaoEsperada:0,responsavel:'responsavel.teste',quando:'2026-12-14T15:00:00.000Z'});
test('atribuição preserva entrada e cria trilha de auditoria',()=>{
 const original=cadastro(),novo=atribuirPerfil(original,pedido());
 assert.equal(original.usuarios[0].perfil,'Projetor');
 assert.equal(novo.usuarios[0].perfil,'Instrumentista');
 assert.equal(novo.revisao,1);
 assert.deepEqual(listarHistoricoPerfis(novo,'teste.maria'),[
 {usuario:'teste.maria',responsavel:'responsavel.teste',quando:'2026-12-14T15:00:00.000Z',de:'Projetor',para:'Instrumentista'}
 ]);
});
test('não aceita revisão desatualizada nem sobrescreve cadastro',()=>{
 const primeira=atribuirPerfil(cadastro(),pedido());
 assert.throws(()=>atribuirPerfil(primeira,pedido()),/Conflito de revisão/);
});
test('mesmo perfil não incrementa revisão nem cria auditoria falsa',()=>{
 const original=cadastro(),novo=atribuirPerfil(original,{...pedido(),perfil:'Projetor'});
 assert.equal(novo.revisao,0);
 assert.equal(novo.auditoria.length,0);
});
test('IDs duplicados e perfis desconhecidos são rejeitados',()=>{
 assert.throws(()=>criarCadastroTeste([{id:'x',nome:'Pessoa A',perfil:'Projetor'},{id:'x',nome:'Pessoa B',perfil:'Obreiro'}]),/duplicado/);
 assert.throws(()=>atribuirPerfil(cadastro(),{...pedido(),perfil:'Administrador'}),/Perfil desconhecido/);
 assert.throws(()=>atribuirPerfil(cadastro(),{...pedido(),responsavel:''}),/Responsável/);
});
test('nenhuma atribuição eleva o responsável ou altera permissões',()=>{
 const original=cadastro(),novo=atribuirPerfil(original,pedido());
 assert.deepEqual(Object.keys(novo).sort(),['auditoria','revisao','usuarios','versao']);
 assert.equal(Object.hasOwn(novo,'admin'),false);
 assert.equal(Object.hasOwn(novo.usuarios[0],'permissoes'),false);
 assert.deepEqual(validarCadastro(novo),novo);
});
