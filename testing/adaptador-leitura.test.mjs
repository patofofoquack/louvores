import test from 'node:test';
import assert from 'node:assert/strict';
import { criarSnapshotTesting, consultarTesting } from './adaptador-leitura.mjs';

const originais={
 catalogoAntigo:{songs:[
  {id:'001',name:'Original',cat:'Coletânea',key:'old:001'},
  {id:'AVULSO',name:'Canção avulsa',cat:'Avulsos',key:'old:a'},
  {id:'005',name:'Crianças',cat:'CIA',key:'old:cia'}
 ]},
 catalogo2027:[{numero:7,titulo:'Nova edição'},{numero:8,titulo:'Somente 2027'}],
 revisoes:{7:{catalogoAntigo:{status:'confirmado',chaveAntiga:'old:001',numero:'001'}}},
 historico:[{data:'14/12/2026',musicas:['old:001']}]
};
test('alternar edição não altera histórico nem identidade persistente',()=>{
 const entrada=structuredClone(originais),snapshot=criarSnapshotTesting(entrada);
 const original=consultarTesting(snapshot,{edicao:'antiga'});
 const novo=consultarTesting(snapshot,{edicao:'2027'});
 assert.deepEqual(entrada,originais);
 assert.deepEqual(original.historico,novo.historico);
 assert.equal(original.musicas.find(x=>x.idInterno==='old:001').numero,1);
 assert.equal(novo.musicas.find(x=>x.idInterno==='old:001').numero,7);
 assert.equal(original.musicas.find(x=>x.idInterno==='old:001').idInterno,
                    novo.musicas.find(x=>x.idInterno==='old:001').idInterno);
 assert.deepEqual(snapshot.historico,originais.historico);
});
test('sugestão pendente nunca cria vínculo',()=>{
 const entrada=structuredClone(originais);
 entrada.revisoes={7:{catalogoAntigo:{status:'pendente',chaveAntiga:'old:001'}}};
 const s=criarSnapshotTesting(entrada);
 assert.equal(s.contagem.confirmados,0);
 assert.equal(consultarTesting(s,{edicao:'2027'}).musicas.find(x=>x.idInterno==='old:001').categoria,'Sem vínculo');
});
test('associações duplicadas falham sem estado parcial',()=>{
 const entrada=structuredClone(originais);
 entrada.revisoes[8]={catalogoAntigo:{status:'confirmado',chaveAntiga:'old:001',numero:'001'}};
 assert.throws(()=>criarSnapshotTesting(entrada),/Associações inconsistentes/);
});
test('CIA e Avulsos não migram sem vínculo confirmado',()=>{
 const s=criarSnapshotTesting(originais);
 const v=consultarTesting(s,{edicao:'2027'});
 assert.equal(v.musicas.find(x=>x.idInterno==='old:a').categoria,'Avulsos');
 assert.equal(v.musicas.find(x=>x.idInterno==='old:cia').categoria,'CIA');
});
test('bloqueio do Obreiro é somente de interação, sem ocultar histórico',()=>{
 const s=criarSnapshotTesting(originais);
 const v=consultarTesting(s,{perfil:'Obreiro',edicao:'2027'},{aposPalavra:true});
 assert.equal(v.capacidades.criarLista,false);
 assert.equal(v.capacidades.receberNotificacao,false);
 assert.equal(v.historico.length,1);
});
test('não aceita sinalizar revisão finalizada prematuramente',()=>{
 const s=criarSnapshotTesting(originais);
 assert.throws(()=>consultarTesting(s,{}, {associacoesFinalizadas:true}),/autorização explícita/);
});
test('snapshot não compartilha referências mutáveis com entrada nem saída',()=>{
 const entrada=structuredClone(originais);
 const s=criarSnapshotTesting(entrada);
 s.historico[0].musicas.push('outro');
 const v=consultarTesting(s);
 v.historico[0].musicas.push('terceiro');
 assert.deepEqual(entrada,originais);
 assert.deepEqual(s.historico[0].musicas,['old:001','outro']);
});
