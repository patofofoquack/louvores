/**
 * Adaptador de leitura da bancada Testing — SEM REDE E SEM ESCRITAS.
 * Entrada: registros fictícios no mesmo formato de exibição do catálogo.
 * Não importa nem conhece endpoint, planilha, Apps Script ou ID de produção.
 */
import { prepararProjecaoCatalogos } from './projecao-catalogos.mjs';
import { apresentarLouvor, prepararPreferenciasVisuais, capacidadesVisuais } from './perfis-visualizacao.mjs';

const clone = value => JSON.parse(JSON.stringify(value));

/** Rejeita snapshots inconsistentes e impede que associações presumidas sejam promovidas. */
export function criarSnapshotTesting({ catalogoAntigo, catalogo2027, revisoes = {}, historico = [] }) {
  if (!Array.isArray(historico)) throw new TypeError('Histórico Testing inválido');
  const projecao = prepararProjecaoCatalogos(catalogoAntigo, catalogo2027, revisoes);
  if (projecao.erros.length) throw new Error('Associações inconsistentes: ' + projecao.erros.join('; '));
  // Importante: a escolha de edição não pode se infiltrar nos registros do culto.
  for (const evento of historico) {
    if (!evento || typeof evento !== 'object' || Array.isArray(evento))
      throw new TypeError('Evento de histórico Testing inválido');
  }
  return clone({ linhas:projecao.linhas, contagem:projecao.contagem, historico });
}

export function consultarTesting(snapshot, preferencias = {}, {aposPalavra=false, associacoesFinalizadas=false}={}) {
  const { perfil, edicao } = prepararPreferenciasVisuais(preferencias);
  const capacidades = capacidadesVisuais(perfil, {aposPalavra});
  if (associacoesFinalizadas)
    throw new Error('O Testing não deve declarar associações finalizadas antes de autorização explícita');
  if (!snapshot || !Array.isArray(snapshot.linhas) || !Array.isArray(snapshot.historico))
    throw new TypeError('Snapshot Testing inválido');
  const musicas = snapshot.linhas.map(l=>apresentarLouvor(l,edicao,false));
  return clone({
    perfil, edicao, capacidades, musicas,
    contagem:snapshot.contagem,
    historico:snapshot.historico
  });
}
