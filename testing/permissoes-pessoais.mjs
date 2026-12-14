/**
 * Efeitos das permissões pessoais no Testing. Sem identidade, rede ou escrita.
 * Ordem: perfil geral -> exceção do perfil pós-Palavra ->
 * exceção pessoal normal -> exceção pessoal pós-Palavra.
 * A autorização real continua obrigatória no servidor isolado.
 */
import {permissoesEfetivas,CHAVES,PERFIS_EDITAVEIS} from './permissoes-configuraveis.mjs';
export function validarExcecoesPessoais(excecoes={}){
 if(!excecoes||typeof excecoes!=='object'||Array.isArray(excecoes)||
 Object.entries(excecoes).some(([key,value])=>!CHAVES.includes(key)||typeof value!=='boolean'))
 throw new TypeError('Exceções pessoais inválidas');
 return {...excecoes};
}
export function permissaoPessoalEfetiva(configuracao,pessoa,{aposPalavra=false}={}){
 if(!pessoa||typeof pessoa!=='object'||Array.isArray(pessoa)||!PERFIS_EDITAVEIS.includes(pessoa.perfil))
 throw new TypeError('Perfil pessoal inválido');
 const base=permissoesEfetivas(configuracao,pessoa.perfil,{aposPalavra});
 const excecoes=validarExcecoesPessoais(pessoa.excecoes??{});
 const pos=validarExcecoesPessoais(pessoa.aposPalavra??{});
 return Object.freeze({...base,...excecoes,...(aposPalavra?pos:{})});
}
