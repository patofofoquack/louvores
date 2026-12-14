/**
 * Regras de apresentação para a futura bancada Testing.
 * NÃO contém acesso à planilha, URLs, rede, dados da igreja ou funções de escrita.
 * A decisão real de autorização deve ser revalidada no backend isolado.
 */
export const PERFIS = Object.freeze(['Instrumentista','Projetor','Obreiro']);
export const EDICOES = Object.freeze(['antiga','2027']);

export function normalizarPerfil(perfil) {
  if (!PERFIS.includes(perfil)) throw new RangeError('Perfil desconhecido');
  return perfil;
}

export function normalizarEdicao(edicao) {
  if (!EDICOES.includes(edicao)) throw new RangeError('Edição desconhecida');
  return edicao;
}

/**
 * Preferência de edição é APENAS da interface: não entra no histórico nem
 * modifica o identificador permanente dos louvores.
 */
export function prepararPreferenciasVisuais({perfil='Instrumentista',edicao='antiga'}={}) {
  return {perfil:normalizarPerfil(perfil),edicao:normalizarEdicao(edicao)};
}

/**
 * Política de tela, não verificação de segurança. O backend precisa aplicar
 * as mesmas restrições e não deve confiar neste objeto.
 * O bloqueio do Obreiro começa depois da Palavra, conforme regra do projeto.
 */
export function capacidadesVisuais(perfil,{aposPalavra=false}={}) {
  normalizarPerfil(perfil);
  if (typeof aposPalavra!=='boolean') throw new TypeError('aposPalavra deve ser booleano');
  const obreiroBloqueado=perfil==='Obreiro'&&aposPalavra;
  return Object.freeze({
    verCatalogo:true,
    verHistorico:true,
    criarLista:!obreiroBloqueado,
    editarCatalogo:perfil==='Instrumentista',
    editarHistorico:perfil==='Instrumentista',
    receberNotificacao:!obreiroBloqueado
  });
}

/**
 * Projeta somente os dados de visualização e mantém imutável o histórico.
 * Nunca insere a edição escolhida em um registro de culto.
 */
export function apresentarLouvor(linha,edicao,associacoesFinalizadas=false) {
  normalizarEdicao(edicao);
  if (!linha||typeof linha!=='object') throw new TypeError('Linha inválida');
  const semVinculo=edicao==='2027'&&linha.categoriaAntiga==='Coletânea'&&linha.numero2027==null;
  if(edicao==='antiga')return Object.freeze({
    idInterno:linha.idInterno,
    titulo:linha.tituloAntigo??linha.titulo,
    numero:linha.numeroAntigo,
    categoria:linha.categoriaAntiga??'Somente 2027'
  });
  return Object.freeze({
    idInterno:linha.idInterno,
    titulo:linha.titulo2027??linha.titulo,
    numero:linha.numero2027,
    categoria:semVinculo?(associacoesFinalizadas?'Removidos':'Sem vínculo'):
      linha.categoriaAntiga==='CIA'?'CIA':
      linha.categoriaAntiga==='Avulsos'&&linha.numero2027==null?'Avulsos':'Coletânea'
  });
}
