/**
 * Projeção NÃO DESTRUTIVA entre o catálogo original e a Coletânea 2027.
 *
 * Fonte antiga: estrutura {songs:[{id,name,cat,key}]} do catalogo.json.
 * Fonte nova:  [{numero,titulo}], vindos do Revisor (sem letra).
 * Revisões:   { [numero2027]: { catalogoAntigo: {status, chaveAntiga, numero, titulo} } }
 *
 * Somente vínculos humanos CONFIRMADOS determinam identidade.
 * Sugestões/pendentes não implicam remoção nem equivalência definitiva.
 * Não grava dados; sem acesso a Drive/Sheets/Apps Script.
 */

const categoriasAntigas = new Set(['Coletânea', 'Avulsos', 'CIA']);

function padNumero(n) {
  if (n === null || n === undefined || n === '') return null;
  const v = Number(n);
  return Number.isInteger(v) && v > 0 ? v : null;
}

function idAntigo(l) { return l.key || `antigo:${l.cat}:${l.id}:${l.name}`; }
function idNovo(n) { return `novo:2027:${n}`; }

export function prepararProjecaoCatalogos(catalogoAntigo, catalogo2027, revisoes = {}) {
  const antigos = Array.isArray(catalogoAntigo) ? catalogoAntigo : catalogoAntigo?.songs;
  if (!Array.isArray(antigos) || !Array.isArray(catalogo2027)) throw new TypeError('Catálogos inválidos');
  const erros = [];
  const chaves = new Set(), numerosAntigos = new Map(), antigosPorChave = new Map(), novosPorNumero = new Map();

  for (const l of antigos) {
    if (!categoriasAntigas.has(l.cat)) { erros.push(`Categoria antiga desconhecida: ${l.cat}`); continue; }
    const key = idAntigo(l);
    if (chaves.has(key)) erros.push(`Identidade antiga repetida: ${key}`);
    chaves.add(key);
    antigosPorChave.set(key, l);
    if (l.cat === 'Coletânea' && padNumero(l.id) !== null) {
      const n = padNumero(l.id);
      if (numerosAntigos.has(n)) erros.push(`Número antigo repetido: ${n}`);
      numerosAntigos.set(n, l);
    }
  }
  for (const n of catalogo2027) {
    const numero = padNumero(n.numero);
    if (!numero) { erros.push(`Número inválido em 2027: ${n.numero}`); continue; }
    if (novosPorNumero.has(numero)) erros.push(`Número 2027 repetido: ${numero}`);
    novosPorNumero.set(numero, n);
  }

  const vinculos = new Map(), ocupados = new Map(), semCorrespondencia = new Set();
  for (const [numero, nova] of novosPorNumero) {
    const link = revisoes[numero]?.catalogoAntigo || revisoes[String(numero)]?.catalogoAntigo || {};
    if (link.status === 'sem-correspondencia') {
      semCorrespondencia.add(numero);
      continue;
    }
    if (link.status !== 'confirmado') continue;
    let registro = null;
    if (link.chaveAntiga) registro = antigosPorChave.get(link.chaveAntiga);
    else if (link.numero && String(link.numero).toUpperCase() !== 'AVULSO') {
      registro = numerosAntigos.get(padNumero(link.numero));
    } else if (String(link.numero).toUpperCase() === 'AVULSO') {
      // Sem key, título sozinho não é ID confiável: podem existir Avulsos homônimos.
      erros.push(`2027 nº ${numero}: AVULSO confirmado sem chaveAntiga`);
      continue;
    }
    if (!registro) { erros.push(`2027 nº ${numero}: correspondência confirmada não localizada`); continue; }
    const key = idAntigo(registro);
    if (ocupados.has(key)) {
      erros.push(`Correspondência duplicada: 2027 nº ${numero} e ${ocupados.get(key)} apontam para ${key}`);
      continue;
    }
    if (link.numero === 'AVULSO' && registro.cat !== 'Avulsos') {
      erros.push(`2027 nº ${numero}: registro informado como AVULSO pertence a ${registro.cat}`);
      continue;
    }
    if (link.numero && link.numero !== 'AVULSO' &&
        registro.cat === 'Coletânea' && padNumero(link.numero) !== padNumero(registro.id)) {
      erros.push(`2027 nº ${numero}: número antigo não corresponde à chave`);
      continue;
    }
    vinculos.set(numero, registro);
    ocupados.set(key, numero);
  }

  // Mantém identidade velha como base: trocar edição jamais altera a key.
  const linhas = antigos.map(l => {
    const key = idAntigo(l), novo = ocupados.get(key) ?? null;
    const e = novo == null ? null : novosPorNumero.get(novo);
    const antigaNum = l.cat === 'Coletânea' ? padNumero(l.id) : null;
    return {
      idInterno:key, categoriaAntiga:l.cat,
      numeroAntigo:antigaNum, referenciaAntiga:l.cat === 'Avulsos' ? 'AVULSO' : antigaNum,
      numero2027:novo,
      tituloAntigo:l.name, titulo2027:e?.titulo || null,
      titulo:e?.titulo || l.name,
      situacao:novo == null && l.cat === 'Coletânea' ? 'nao-vinculado' : 'vinculado-ou-categoria-legada',
      correspondenciaConfirmada:novo !== null
    };
  });

  for (const [numero, novo] of novosPorNumero) {
    if (vinculos.has(numero)) continue;
    linhas.push({
      idInterno:idNovo(numero), categoriaAntiga:null,
      numeroAntigo:null, referenciaAntiga:null, numero2027:numero,
      tituloAntigo:null, titulo2027:novo.titulo, titulo:novo.titulo,
      situacao:semCorrespondencia.has(numero) ? 'novo-confirmado-sem-correspondencia' : 'novo-pendente-associacao',
      correspondenciaConfirmada:false
    });
  }

  return {
    linhas, erros,
    contagem:{
      antigos:antigos.length, novos:novosPorNumero.size,
      confirmados:vinculos.size, semCorrespondencia:semCorrespondencia.size,
      pendentes:novosPorNumero.size-vinculos.size-semCorrespondencia.size
    }
  };
}

/** Removidos só são definitivos depois de concluir a revisão de TODOS os vínculos.
 * Enquanto houver vínculos pendentes, o louvor antigo é "sem vínculo", não "removido".
 */
export function visaoNaEdicao(linha, edicao, associacoesFinalizadas = false) {
  if (!['antiga','2027'].includes(edicao)) throw new Error('Edição desconhecida');
  if (edicao === 'antiga') return {
    idInterno:linha.idInterno, titulo:linha.tituloAntigo || linha.titulo,
    numero:linha.numeroAntigo, categoria:linha.categoriaAntiga || 'Somente 2027',
    subtitulo:linha.referenciaAntiga === 'AVULSO' ? 'AVULSO' : ''
  };
  const antigoSemNovo=linha.numero2027 == null && linha.categoriaAntiga === 'Coletânea';
  return {
    idInterno:linha.idInterno, titulo:linha.titulo2027 || linha.titulo,
    numero:linha.numero2027,
    categoria:antigoSemNovo ? (associacoesFinalizadas ? 'Removidos' : 'Sem vínculo') :
      (linha.categoriaAntiga === 'CIA' ? 'CIA' :
       linha.categoriaAntiga === 'Avulsos' && linha.numero2027 == null ? 'Avulsos' : 'Coletânea'),
    subtitulo:antigoSemNovo && linha.numeroAntigo !== null ? `Antigo nº ${String(linha.numeroAntigo).padStart(3,'0')}` : ''
  };
}
