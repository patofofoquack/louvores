import test from 'node:test';
import assert from 'node:assert/strict';
import {configuracaoPadrao} from './permissoes-configuraveis.mjs';
import {permissaoPessoalEfetiva,validarExcecoesPessoais} from './permissoes-pessoais.mjs';
const cfg=configuracaoPadrao();
test('pessoa herda o perfil sem exceções',()=>{
 assert.equal(permissaoPessoalEfetiva(cfg,{perfil:'Projetor'}).editarCatalogo,false);
});
test('exceção de uma pessoa não altera o perfil nem outras pessoas',()=>{
 const pessoa={perfil:'Projetor',excecoes:{editarCatalogo:true}};
 assert.equal(permissaoPessoalEfetiva(cfg,pessoa).editarCatalogo,true);
 assert.equal(permissaoPessoalEfetiva(cfg,{perfil:'Projetor'}).editarCatalogo,false);
 assert.equal(cfg.perfis.Projetor.editarCatalogo,false);
});
test('exceção pessoal depois da Palavra tem prioridade',()=>{
 const pessoa={perfil:'Obreiro',excecoes:{criarLista:true},aposPalavra:{criarLista:false}};
 assert.equal(permissaoPessoalEfetiva(cfg,pessoa).criarLista,true);
 assert.equal(permissaoPessoalEfetiva(cfg,pessoa,{aposPalavra:true}).criarLista,false);
});
test('exceção pessoal normal continua após Palavra sem regra pessoal específica',()=>{
 const pessoa={perfil:'Obreiro',excecoes:{criarLista:true}};
 assert.equal(permissaoPessoalEfetiva(cfg,pessoa,{aposPalavra:true}).criarLista,true);
});
test('rejeita valores inválidos',()=>{
 assert.throws(()=>validarExcecoesPessoais({virarAdministrador:true}),/inválidas/);
 assert.throws(()=>validarExcecoesPessoais({criarLista:'true'}),/inválidas/);
 assert.throws(()=>permissaoPessoalEfetiva(cfg,{perfil:'Administrador'}),/inválido/);
});
