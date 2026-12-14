/**
 * Modelo de permissões binárias para Testing. NÃO autentica e NÃO escreve.
 * "Acesso após a Palavra" é uma funcionalidade no mesmo nível das demais.
 * Quando false, bloqueia mutações e notificações após a Palavra; mantém leitura.
 */
export const CAMPOS_V3=Object.freeze(['verCatalogo','verHistorico','criarLista','editarCatalogo','editarHistorico','receberNotificacao','acessoAposPalavra']);
export const PERFIS_V3=Object.freeze(['Instrumentista','Projetor','Obreiro']);
const clone=x=>JSON.parse(JSON.stringify(x));
const mapValid=p=>p&&typeof p==='object'&&!Array.isArray(p)&&CAMPOS_V3.every(k=>typeof p[k]==='boolean')&&Object.keys(p).every(k=>CAMPOS_V3.includes(k));
export function configuracaoPadraoV3(){
 return {versao:2,perfis:{
 Instrumentista:{verCatalogo:true,verHistorico:true,criarLista:true,editarCatalogo:true,editarHistorico:true,receberNotificacao:true,acessoAposPalavra:true},
 Projetor:{verCatalogo:true,verHistorico:true,criarLista:true,editarCatalogo:false,editarHistorico:false,receberNotificacao:true,acessoAposPalavra:true},
 Obreiro:{verCatalogo:true,verHistorico:true,criarLista:true,editarCatalogo:false,editarHistorico:false,receberNotificacao:true,acessoAposPalavra:false}
 }};
}
export function validarPerfisV3(c){
 if(!c||c.versao!==2||!c.perfis||Object.keys(c.perfis).some(p=>!PERFIS_V3.includes(p))||PERFIS_V3.some(p=>!mapValid(c.perfis[p])))
 throw new TypeError('Perfis Testing inválidos');
 return clone(c);
}
export function validarPessoaV3(p){
 if(!p||!PERFIS_V3.includes(p.perfil)||!mapValid(p.permissoes))throw new TypeError('Pessoa Testing inválida');
 return clone(p);
}
export function atribuirPerfilV3(p,perfil,c){
 const pessoa=validarPessoaV3(p),cfg=validarPerfisV3(c);
 if(!PERFIS_V3.includes(perfil))throw new RangeError('Perfil inválido');
 pessoa.perfil=perfil;pessoa.permissoes=clone(cfg.perfis[perfil]);return pessoa;
}
export function modificarPermissaoPessoalV3(p,chave,permitido){
 const pessoa=validarPessoaV3(p);
 if(!CAMPOS_V3.includes(chave)||typeof permitido!=='boolean')throw new TypeError('Permissão inválida');
 pessoa.permissoes[chave]=permitido;return pessoa;
}
export function restaurarTodasPessoasV3(pessoas,c){
 const cfg=validarPerfisV3(c);
 if(!Array.isArray(pessoas))throw new TypeError('Pessoas inválidas');
 return pessoas.map(p=>{const pessoa=validarPessoaV3(p);pessoa.permissoes=clone(cfg.perfis[pessoa.perfil]);return pessoa});
}
export function permissoesPessoaisEfetivasV3(p,{aposPalavra=false}={}){
 const pessoa=validarPessoaV3(p);
 if(typeof aposPalavra!=='boolean')throw new TypeError('Momento inválido');
 const result={...pessoa.permissoes};
 if(aposPalavra&&!result.acessoAposPalavra){
  for(const key of ['criarLista','editarCatalogo','editarHistorico','receberNotificacao'])result[key]=false;
 }
 return Object.freeze(result);
}
