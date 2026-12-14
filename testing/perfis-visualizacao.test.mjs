import test from 'node:test';
import assert from 'node:assert/strict';
import {PERFIS,prepararPreferenciasVisuais,capacidadesVisuais,apresentarLouvor} from './perfis-visualizacao.mjs';

test('somente Instrumentista altera catálogo e histórico',()=>{
 for(const perfil of PERFIS){
  const c=capacidadesVisuais(perfil);
  assert.equal(c.editarHistorico,perfil==='Instrumentista');
  assert.equal(c.editarCatalogo,perfil==='Instrumentista');
  assert.equal(c.verCatalogo,true);
  assert.equal(c.verHistorico,true);
  assert.equal(c.criarLista,true);
 }
});

test('Obreiro não cria lista nem recebe notificações depois da Palavra',()=>{
 const antes=capacidadesVisuais('Obreiro',{aposPalavra:false});
 const depois=capacidadesVisuais('Obreiro',{aposPalavra:true});
 assert.equal(antes.criarLista,true);
 assert.equal(antes.receberNotificacao,true);
 assert.equal(depois.criarLista,false);
 assert.equal(depois.receberNotificacao,false);
 assert.equal(depois.verHistorico,true);
 assert.equal(capacidadesVisuais('Projetor',{aposPalavra:true}).criarLista,true);
});

test('preferências rejeitam perfis e edições desconhecidos',()=>{
 assert.deepEqual(prepararPreferenciasVisuais(),{perfil:'Instrumentista',edicao:'antiga'});
 assert.throws(()=>prepararPreferenciasVisuais({perfil:'Admin'}),/Perfil desconhecido/);
 assert.throws(()=>prepararPreferenciasVisuais({edicao:'2028'}),/Edição desconhecida/);
 assert.throws(()=>capacidadesVisuais('Obreiro',{aposPalavra:'sim'}),/booleano/);
});

test('edição preserva ID e não muda os dados de entrada',()=>{
 const linha={idInterno:'l:22',titulo:'Nome atual',tituloAntigo:'Nome antigo',titulo2027:'Nome novo',categoriaAntiga:'Coletânea',numeroAntigo:22,numero2027:47};
 const original=structuredClone(linha);
 const antiga=apresentarLouvor(linha,'antiga'),nova=apresentarLouvor(linha,'2027');
 assert.equal(antiga.idInterno,nova.idInterno);
 assert.equal(antiga.numero,22);
 assert.equal(nova.numero,47);
 assert.deepEqual(linha,original);
});

test('Sem vínculo não vira Removidos antes da conclusão',()=>{
 const linha={idInterno:'l:23',tituloAntigo:'Antigo',titulo:'Antigo',categoriaAntiga:'Coletânea',numeroAntigo:23,numero2027:null};
 assert.equal(apresentarLouvor(linha,'2027').categoria,'Sem vínculo');
 assert.equal(apresentarLouvor(linha,'2027',true).categoria,'Removidos');
});
