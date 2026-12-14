/** Regras puras da bancada do catálogo duplo. Sem acesso a rede ou ao histórico real. */
export const EDICOES = Object.freeze({ ANTIGA: 'antiga', NOVA: '2027' });

export function numeroDaEdicao(louvor, edicao) {
  if (edicao !== EDICOES.ANTIGA && edicao !== EDICOES.NOVA) throw new Error('Edição desconhecida');
  const raw = edicao === EDICOES.ANTIGA ? louvor.numeroAntigo : louvor.numero2027;
  if (raw === null || raw === undefined || raw === '') return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function categoriaNaEdicao(louvor, edicao) {
  if (numeroDaEdicao(louvor, EDICOES.ANTIGA) !== null &&
      numeroDaEdicao(louvor, EDICOES.NOVA) === null) return 'Removidos';
  return 'Coletânea';
}

export function apresentacao(louvor, edicao) {
  const numero = numeroDaEdicao(louvor, edicao);
  const removido = categoriaNaEdicao(louvor, edicao) === 'Removidos';
  return {
    idInterno: louvor.idInterno,
    titulo: louvor.titulo,
    numero,
    categoria: removido ? 'Removidos' : 'Coletânea',
    subtitulo: removido ? `(Antigo nº ${numeroDaEdicao(louvor, EDICOES.ANTIGA)})` : ''
  };
}

/** Não altera a ordem física das linhas nem a identidade do louvor. */
export function ordenarNaEdicao(louvores, edicao) {
  return [...louvores].sort((a, b) => {
    const na = numeroDaEdicao(a, edicao);
    const nb = numeroDaEdicao(b, edicao);
    if (na === null && nb !== null) return 1;
    if (nb === null && na !== null) return -1;
    if (na !== nb) return na - nb;
    return a.titulo.localeCompare(b.titulo, 'pt-BR');
  });
}

/** Número é consultado SOMENTE na edição selecionada; título é comum às duas. */
export function pesquisarNaEdicao(louvores, edicao, termo) {
  const q = String(termo ?? '').trim().toLocaleLowerCase('pt-BR');
  if (!q) return [...louvores];
  const numerico = /^\d+$/.test(q);
  return louvores.filter(louvor => {
    if (numerico) {
      const n = numeroDaEdicao(louvor, edicao);
      // Removidos não têm número principal na edição nova, mas o antigo permanece localizável.
      return (n !== null && String(n) === String(Number(q))) ||
        (categoriaNaEdicao(louvor, edicao) === 'Removidos' &&
          String(numeroDaEdicao(louvor, EDICOES.ANTIGA)) === String(Number(q)));
    }
    return String(louvor.titulo).toLocaleLowerCase('pt-BR').includes(q);
  });
}

/** IDs preservam a identidade da música; rótulos não são persistidos como IDs. */
export function selecionadosNaEdicao(louvores, ids, edicao) {
  const mapa = new Map(louvores.map(l => [l.idInterno, l]));
  return ids.map(id => mapa.get(id)).filter(Boolean).map(l => apresentacao(l, edicao));
}

/** O histórico é um retrato, não uma visualização dinâmica. */
export function criarRetratoHistorico(louvores, ids, edicao) {
  return {
    catalogoUtilizado: edicao,
    itens: selecionadosNaEdicao(louvores, ids, edicao).map(
      ({idInterno, titulo, numero, categoria, subtitulo}) => ({
        idInterno, titulo, numero, categoria, subtitulo
      })
    )
  };
}

export function validarCatalogo(louvores) {
  const erros = [];
  const ids = new Set(), antigos = new Set(), novos = new Set();
  for (const [i, l] of louvores.entries()) {
    const contexto = `linha ${i + 1}`;
    if (!l.idInterno || typeof l.idInterno !== 'string') erros.push(`${contexto}: idInterno ausente`);
    else if (ids.has(l.idInterno)) erros.push(`${contexto}: idInterno repetido ${l.idInterno}`);
    else ids.add(l.idInterno);
    if (!String(l.titulo ?? '').trim()) erros.push(`${contexto}: título ausente`);
    for (const [campo, set] of [['numeroAntigo', antigos], ['numero2027', novos]]) {
      const raw = l[campo];
      if (raw === null || raw === undefined || raw === '') continue;
      const n = Number(raw);
      if (!Number.isInteger(n) || n <= 0) erros.push(`${contexto}: ${campo} inválido`);
      else if (set.has(n)) erros.push(`${contexto}: ${campo} duplicado ${n}`);
      else set.add(n);
    }
    if (numeroDaEdicao(l, EDICOES.ANTIGA) === null && numeroDaEdicao(l, EDICOES.NOVA) === null)
      erros.push(`${contexto}: sem número em ambas as edições (tratar avulsos separadamente)`);
  }
  return erros;
}
