import test from 'node:test';
import assert from 'node:assert/strict';
import { prepararProjecaoCatalogos, visaoNaEdicao } from './projecao-catalogos.mjs';

const antigos = {songs:[
  {id:'001',name:'O SANGUE DE JESUS TEM PODER ( Dm )',cat:'Coletânea',key:'l:1'},
  {id:'002',name:'LOUVOR ANTIGO',cat:'Coletânea',key:'l:2'},
  {id:'AVULSO',name:'AVULSO DE EXEMPLO ( G )',cat:'Avulsos',key:'l:a'},
  {id:'AVULSO',name:'AVULSO DE EXEMPLO ( G )',cat:'Avulsos',key:'l:b'},
  {id:'001',name:'HINO INFANTIL',cat:'CIA',key:'l:cia'}
]};
const novos=[{numero:1,titulo:'O Sangue de Jesus Tem Poder'},{numero:2,titulo:'Novo Hino'},{numero:3,titulo:'Avulso de exemplo'}];

test('sugestões pendentes não viram vinculos confirmados',()=>{
 const result=prepararProjecaoCatalogos(antigos,novos,{
  1:{catalogoAntigo:{numero:'001',status:'pendente'}}
 });
 assert.equal(result.erros.length,0);
 assert.equal(result.contagem.confirmados,0);
 assert.equal(result.contagem.pendentes,3);
 assert.equal(result.linhas.find(x=>x.idInterno==='l:1').numero2027,null);
 assert.equal(result.linhas.find(x=>x.idInterno==='novo:2027:1').situacao,'novo-pendente-associacao');
});

test('confirmação preserva identidade e histórico de números',()=>{
 const result=prepararProjecaoCatalogos(antigos,novos,{
  1:{catalogoAntigo:{chaveAntiga:'l:1',numero:'001',status:'confirmado'}}
 });
 assert.deepEqual(result.erros,[]);
 assert.equal(result.linhas.find(x=>x.idInterno==='l:1').numero2027,1);
 assert.equal(visaoNaEdicao(result.linhas[0],'antiga').numero,1);
 assert.equal(visaoNaEdicao(result.linhas[0],'2027').numero,1);
 assert.equal(result.linhas.filter(x=>x.idInterno==='novo:2027:1').length,0);
});

test('avulso com títulos homônimos exige key real',()=>{
 const result=prepararProjecaoCatalogos(antigos,novos,{
  3:{catalogoAntigo:{numero:'AVULSO',titulo:'AVULSO DE EXEMPLO',status:'confirmado'}}
 });
 assert.ok(result.erros.some(x=>x.includes('AVULSO confirmado sem chaveAntiga')));
 assert.equal(result.contagem.confirmados,0);
 const ok=prepararProjecaoCatalogos(antigos,novos,{
  3:{catalogoAntigo:{numero:'AVULSO',chaveAntiga:'l:b',status:'confirmado'}}
 });
 assert.deepEqual(ok.erros,[]);
 assert.equal(ok.linhas.find(x=>x.idInterno==='l:b').numero2027,3);
 assert.equal(visaoNaEdicao(ok.linhas.find(x=>x.idInterno==='l:b'),'antiga').categoria,'Avulsos');
 assert.equal(visaoNaEdicao(ok.linhas.find(x=>x.idInterno==='l:b'),'2027').categoria,'Coletânea');
});

test('duplicação é rejeitada sem substituir vínculo anterior',()=>{
 const result=prepararProjecaoCatalogos(antigos,novos,{
  1:{catalogoAntigo:{chaveAntiga:'l:1',numero:'001',status:'confirmado'}},
  2:{catalogoAntigo:{chaveAntiga:'l:1',numero:'001',status:'confirmado'}}
 });
 assert.equal(result.contagem.confirmados,1);
 assert.ok(result.erros.some(x=>x.includes('Correspondência duplicada')));
 assert.equal(result.linhas.find(x=>x.idInterno==='novo:2027:2').situacao,'novo-pendente-associacao');
});

test('ainda sem revisão completa não marca removidos como definitivos',()=>{
 const result=prepararProjecaoCatalogos(antigos,novos,{
  2:{catalogoAntigo:{status:'sem-correspondencia'}}
 });
 const antiga=result.linhas.find(x=>x.idInterno==='l:2');
 assert.equal(visaoNaEdicao(antiga,'2027').categoria,'Sem vínculo');
 assert.equal(visaoNaEdicao(antiga,'2027',true).categoria,'Removidos');
 assert.equal(result.contagem.semCorrespondencia,1);
 assert.equal(result.linhas.find(x=>x.idInterno==='novo:2027:2').situacao,'novo-confirmado-sem-correspondencia');
});

test('CIA permanece separada em ambas as edições',()=>{
 const result=prepararProjecaoCatalogos(antigos,novos);
 const cia=result.linhas.find(x=>x.idInterno==='l:cia');
 assert.equal(visaoNaEdicao(cia,'antiga').categoria,'CIA');
 assert.equal(visaoNaEdicao(cia,'2027').categoria,'CIA');
 assert.equal(cia.numero2027,null);
});

test('números e chaves duplicados são reportados',()=>{
 const result=prepararProjecaoCatalogos(
  [...antigos.songs,{id:'001',name:'duplicado',cat:'Coletânea',key:'l:1'}],
  [...novos,{numero:1,titulo:'duplicado'}]
 );
 assert.ok(result.erros.some(x=>x.includes('Número antigo repetido')));
 assert.ok(result.erros.some(x=>x.includes('Identidade antiga repetida')));
 assert.ok(result.erros.some(x=>x.includes('Número 2027 repetido')));
});
