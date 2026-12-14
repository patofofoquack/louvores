/**
 * Permissões pessoais v4 — herança por opção, sem terceiro estado visual.
 * A marca personalizadas[chave] só é gravada após intervenção individual.
 * Modelo puro, sem rede, sem autenticação e sem escrita no backend.
 */
import {CAMPOS_V3, PERFIS_V3, validarPerfisV3} from './permissoes-v3.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const validFlags=p=>p&&typeof p==='object'&&!Array.isArray(p)&&Object.entries(p).every(([k,v])=>CAMPOS_V3.includes(k)&&v===true);
export function normalizarPessoaV4(p,config){
 const cfg=validarPerfisV3(config);
 if(!p||!PERFIS_V3.includes(p.perfil))throw new TypeError('Pessoa inválida');
 if(!p.permissoes||CAMPOS_V3.some(k=>typeof p.permissoes[k]!=='boolean')||Object.keys(p.permissoes).some(k=>!CAMPOS_V3.includes(k)))
 throw new TypeError('Permissões inválidas');
 const flags=p.personalizadas??{};
 if(!validFlags(flags))throw new TypeError('Marcações pessoais inválidas');
 return clone({...p,personalizadas:flags});
}
export function editarPessoaV4(p,chave,valor,cfg){
 const pessoa=normalizarPessoaV4(p,cfg);
 if(!CAMPOS_V3.includes(chave)||typeof valor!=='boolean')throw new TypeError('Permissão inválida');
 pessoa.permissoes[chave]=valor;
 pessoa.personalizadas[chave]=true; // mesmo se igual ao padrão
 return pessoa;
}
export function alterarPadraoV4(pessoas,perfil,chave,valor,cfg){
 if(!PERFIS_V3.includes(perfil)||!CAMPOS_V3.includes(chave)||typeof valor!=='boolean')throw new TypeError('Padrão inválido');
 if(!Array.isArray(pessoas))throw new TypeError('Pessoas inválidas');
 return pessoas.map(p=>{const pessoa=normalizarPessoaV4(p,cfg);
  if(pessoa.perfil===perfil&&!pessoa.personalizadas[chave])pessoa.permissoes[chave]=valor;
  return pessoa;
 });
}
export function restaurarTodasV4(pessoas,cfg){
 const config=validarPerfisV3(cfg);
 if(!Array.isArray(pessoas))throw new TypeError('Pessoas inválidas');
 return pessoas.map(p=>{
  const pessoa=normalizarPessoaV4(p,config);
  pessoa.permissoes=clone(config.perfis[pessoa.perfil]);
  pessoa.personalizadas={};
  return pessoa;
 });
}
