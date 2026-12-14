/**
 * Modelo INDEPENDENTE de atribuição de perfis para a bancada Testing.
 * Não é autenticação: NÃO use a afirmação do cliente como identidade.
 * A gravação deverá exigir responsável autenticado e verificação no backend.
 */
import { PERFIS_EDITAVEIS } from './permissoes-configuraveis.mjs';
const copiar=x=>JSON.parse(JSON.stringify(x));
const idValido=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9._:-]{0,79}$/i.test(x);
const dataValida=x=>typeof x==='string'&&!Number.isNaN(Date.parse(x))&&/^\d{4}-\d\d-\d\dT/.test(x);
export function criarCadastroTeste(usuarios=[]){
 if(!Array.isArray(usuarios))throw new TypeError('Usuários devem formar uma lista');
 const ids=new Set(),pessoas=usuarios.map(u=>{
  if(!u||typeof u!=='object'||Array.isArray(u)||!idValido(u.id)||
     typeof u.nome!=='string'||u.nome.trim().length<2||u.nome.length>120||
     !PERFIS_EDITAVEIS.includes(u.perfil))throw new TypeError('Usuário Testing inválido');
  if(ids.has(u.id))throw new RangeError('ID duplicado');
  ids.add(u.id);
  return {id:u.id,nome:u.nome.trim(),perfil:u.perfil};
 });
 return {versao:1,revisao:0,usuarios:pessoas,auditoria:[]};
}
export function validarCadastro(cadastro){
 if(!cadastro||typeof cadastro!=='object'||Array.isArray(cadastro)||
 cadastro.versao!==1||!Number.isSafeInteger(cadastro.revisao)||cadastro.revisao<0||
 !Array.isArray(cadastro.usuarios)||!Array.isArray(cadastro.auditoria))
 throw new TypeError('Cadastro Testing inválido');
 const validado=criarCadastroTeste(cadastro.usuarios);
 for(const a of cadastro.auditoria){
  if(!a||!idValido(a.usuario)||!idValido(a.responsavel)||!dataValida(a.quando)||
  !PERFIS_EDITAVEIS.includes(a.de)||!PERFIS_EDITAVEIS.includes(a.para))
  throw new TypeError('Auditoria inválida');
 }
 validado.revisao=cadastro.revisao;
 validado.auditoria=copiar(cadastro.auditoria);
 return validado;
}
/**
 * Aplicação pura com revisão otimista: impede sobrescrita silenciosa
 * de alterações simultâneas quando o backend vier a armazenar esse objeto.
 * O backend define o 'responsavel' a partir da sessão, NUNCA da requisição.
 */
export function atribuirPerfil(cadastro,{usuario,perfil,revisaoEsperada,responsavel,quando}){
 const atual=validarCadastro(cadastro);
 if(!Number.isSafeInteger(revisaoEsperada)||revisaoEsperada!==atual.revisao)
  throw new Error('Conflito de revisão: recarregue antes de alterar');
 if(!idValido(responsavel))throw new TypeError('Responsável autenticado obrigatório');
 if(!dataValida(quando))throw new TypeError('Data de auditoria inválida');
 if(!PERFIS_EDITAVEIS.includes(perfil))throw new RangeError('Perfil desconhecido');
 const pessoa=atual.usuarios.find(u=>u.id===usuario);
 if(!pessoa)throw new RangeError('Usuário não encontrado');
 if(pessoa.perfil===perfil)return atual; // operação idempotente: não registra falsa alteração
 const anterior=pessoa.perfil;
 pessoa.perfil=perfil;
 atual.revisao+=1;
 atual.auditoria.push({usuario,responsavel,quando,de:anterior,para:perfil});
 return atual;
}
export function listarHistoricoPerfis(cadastro,usuario){
 const c=validarCadastro(cadastro);
 if(!c.usuarios.some(u=>u.id===usuario))throw new RangeError('Usuário não encontrado');
 return copiar(c.auditoria.filter(a=>a.usuario===usuario));
}
