import test from 'node:test';
import assert from 'node:assert/strict';
import { EDICOES, numeroDaEdicao, categoriaNaEdicao, apresentacao, ordenarNaEdicao,
  pesquisarNaEdicao, selecionadosNaEdicao, criarRetratoHistorico, validarCatalogo
} from './catalogo-unificado.mjs';

const dados = [
  {idInterno:'L125', numeroAntigo:125, numero2027:347, titulo:'Grande é o Senhor'},
  {idInterno:'L210', numeroAntigo:210, numero2027:89, titulo:'Meu Salvador'},
  {idInterno:'L305', numeroAntigo:305, numero2027:null, titulo:'Glória a Jesus'},
  {idInterno:'N410', numeroAntigo:null, numero2027:410, titulo:'Louvor Novo'}
];

test('troca de edição converte somente o número exibido', () => {
  assert.equal(numeroDaEdicao(dados[0], EDICOES.ANTIGA), 125);
  assert.equal(numeroDaEdicao(dados[0], EDICOES.NOVA), 347);
  assert.equal(apresentacao(dados[0], EDICOES.NOVA).idInterno, 'L125');
});

test('ordem acompanha a edição sem modificar a origem', () => {
  assert.deepEqual(ordenarNaEdicao(dados, EDICOES.ANTIGA).map(x=>x.idInterno),
    ['L125','L210','L305','N410']);
  assert.deepEqual(ordenarNaEdicao(dados, EDICOES.NOVA).map(x=>x.idInterno),
    ['L210','L125','N410','L305']);
  assert.deepEqual(dados.map(x=>x.idInterno), ['L125','L210','L305','N410']);
});

test('pesquisa numérica respeita a edição escolhida', () => {
  assert.deepEqual(pesquisarNaEdicao(dados, EDICOES.ANTIGA, '125').map(x=>x.idInterno), ['L125']);
  assert.deepEqual(pesquisarNaEdicao(dados, EDICOES.NOVA, '347').map(x=>x.idInterno), ['L125']);
  assert.deepEqual(pesquisarNaEdicao(dados, EDICOES.NOVA, '125'), []);
  assert.deepEqual(pesquisarNaEdicao(dados, EDICOES.NOVA, '089').map(x=>x.idInterno), ['L210']);
});

test('remoção não inventa novo número e conserva referência antiga', () => {
  assert.equal(categoriaNaEdicao(dados[2], EDICOES.NOVA), 'Removidos');
  assert.deepEqual(apresentacao(dados[2], EDICOES.NOVA), {
    idInterno:'L305', titulo:'Glória a Jesus', numero:null, categoria:'Removidos',
    subtitulo:'(Antigo nº 305)'
  });
  assert.deepEqual(pesquisarNaEdicao(dados, EDICOES.NOVA, '305').map(x=>x.idInterno), ['L305']);
});

test('seleção não se altera ao trocar numeração', () => {
  const ids=['L125','L210'];
  assert.deepEqual(selecionadosNaEdicao(dados, ids, EDICOES.ANTIGA).map(x=>x.numero), [125,210]);
  assert.deepEqual(selecionadosNaEdicao(dados, ids, EDICOES.NOVA).map(x=>x.numero), [347,89]);
  assert.deepEqual(ids, ['L125','L210']);
});

test('histórico guarda retrato da edição de registro', () => {
  const retrato=criarRetratoHistorico(dados, ['L125','L210'], EDICOES.ANTIGA);
  assert.equal(retrato.catalogoUtilizado,'antiga');
  assert.deepEqual(retrato.itens.map(x=>x.numero), [125,210]);
  // Não utiliza a preferência atual para reescrever a numeração histórica.
  selecionadosNaEdicao(dados,['L125','L210'],EDICOES.NOVA);
  assert.deepEqual(retrato.itens.map(x=>x.numero),[125,210]);
});

test('validação impede números repetidos e IDs repetidos', () => {
  assert.deepEqual(validarCatalogo(dados), []);
  const erros=validarCatalogo([...dados, {...dados[0], titulo:''}]);
  assert.ok(erros.some(x=>x.includes('idInterno repetido')));
  assert.ok(erros.some(x=>x.includes('numeroAntigo duplicado')));
  assert.ok(erros.some(x=>x.includes('numero2027 duplicado')));
  assert.ok(erros.some(x=>x.includes('título ausente')));
});
