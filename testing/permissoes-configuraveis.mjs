/**
 * Configuração editável de perfis para a futura área pessoal do responsável.
 * Somente modelo de dados e validação: NUNCA autentica ninguém nem libera escrita.
 * O backend Testing precisará verificar identidade do responsável antes de salvar.
 */
export const PERFIS_EDITAVEIS=Object.freeze(['Instrumentista','Projetor','Obreiro']);
export const PERMISSOES=Object.freeze([
  ['verCatalogo','Consultar catálogo'],
  ['verHistorico','Consultar histórico'],
  ['criarLista','Montar listas'],
  ['editarCatalogo','Editar catálogo'],
  ['editarHistorico','Editar histórico'],
  ['receberNotificacao','Receber notificações']
]);
export const CHAVES=Object.freeze(PERMISSOES.map(([key])=>key));

const padrao={
 Instrumentista:{verCatalogo:true,verHistorico:true,criarLista:true,editarCatalogo:true,editarHistorico:true,receberNotificacao:true},
 Projetor:{verCatalogo:true,verHistorico:true,criarLista:true,editarCatalogo:false,editarHistorico:false,receberNotificacao:true},
 Obreiro:{verCatalogo:true,verHistorico:true,criarLista:true,editarCatalogo:false,editarHistorico:false,receberNotificacao:true}
};
const depoisPalavra={
 Instrumentista:{},
 Projetor:{},
 Obreiro:{criarLista:false,receberNotificacao:false}
};
const copiar=x=>JSON.parse(JSON.stringify(x));
export function configuracaoPadrao(){
 return {versao:1,perfis:copiar(padrao),aposPalavra:copiar(depoisPalavra)};
}
export function validarConfiguracao(entrada){
 if(!entrada||typeof entrada!=='object'||Array.isArray(entrada)||entrada.versao!==1)
   throw new TypeError('Configuração de perfis inválida');
 const saida=configuracaoPadrao();
 for(const secao of ['perfis','aposPalavra']){
  const tabela=entrada[secao];
  if(!tabela||typeof tabela!=='object'||Array.isArray(tabela))
    throw new TypeError('Seção inválida: '+secao);
  if(Object.keys(tabela).some(p=>!PERFIS_EDITAVEIS.includes(p)))
    throw new RangeError('Perfil desconhecido');
  for(const perfil of PERFIS_EDITAVEIS){
   const p=tabela[perfil];
   if(!p||typeof p!=='object'||Array.isArray(p))throw new TypeError('Perfil ausente: '+perfil);
   if(Object.keys(p).some(k=>!CHAVES.includes(k)))throw new RangeError('Permissão desconhecida');
   if(secao==='perfis'&&CHAVES.some(k=>typeof p[k]!=='boolean'))
     throw new TypeError('Permissões incompletas: '+perfil);
   if(Object.values(p).some(v=>typeof v!=='boolean'))
     throw new TypeError('Permissão deve ser booleana');
   saida[secao][perfil]=copiar(p);
  }
 }
 return saida;
}
export function permissoesEfetivas(configuracao,perfil,{aposPalavra=false}={}){
 const c=validarConfiguracao(configuracao);
 if(!PERFIS_EDITAVEIS.includes(perfil))throw new RangeError('Perfil desconhecido');
 if(typeof aposPalavra!=='boolean')throw new TypeError('aposPalavra deve ser booleano');
 return Object.freeze({...c.perfis[perfil],...(aposPalavra?c.aposPalavra[perfil]:{})});
}
export function modificarPermissao(configuracao,{perfil,chave,valor,condicao='normal'}){
 const c=validarConfiguracao(configuracao);
 if(!PERFIS_EDITAVEIS.includes(perfil)||!CHAVES.includes(chave)||typeof valor!=='boolean')
   throw new TypeError('Edição de permissão inválida');
 if(!['normal','aposPalavra'].includes(condicao))throw new RangeError('Condição inválida');
 if(condicao==='normal')c.perfis[perfil][chave]=valor;
 else c.aposPalavra[perfil][chave]=valor;
 return c;
}
