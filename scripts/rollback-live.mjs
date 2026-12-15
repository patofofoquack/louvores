#!/usr/bin/env node
/**
 * Louvores — rollback assistido e transacional por etapas.
 *
 * PREPARE (antes de publicar): node scripts/rollback-live.mjs prepare
 * CHECK (sem gravar):           node scripts/rollback-live.mjs check
 * RESTORE (emergencia):         node scripts/rollback-live.mjs restore --confirm=RESTAURAR_LIVE
 *
 * Requer Node >= 20, GITHUB_TOKEN e OAuth Google de USUARIO com:
 * GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN.
 * Nunca coloque segredos no repositorio. A autenticacao e uma configuracao previa.
 * O script NAO restaura a planilha (preserva cultos criados depois do lancamento).
 */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import process from 'node:process';

const REPO='patofofoquack/louvores';
const BRANCH='main';
const BASELINE_COMMIT='5853f506539be4bfe49fcd973faab4b4d7c4f932';
const LIVE_SCRIPT_ID='1gcfNPV2CkCYijeoxYZ1y4JE56142blZNYaQqEPF0OCiBIh0CFomvd390';
const LIVE_DEPLOYMENT_ID='AKfycbz3zHDc2w_2ty5_KxnR4sLt7CyiIoRYl8_dfChsSJNcesUepkiJ8IGI88sJDv3ilU92';
const LIVE_SHEET_ID='18-m8tmq9eFeDKZU6RMzvncwmywgN4qiihGCANOMPHec';
const LIVE_SHEET_BACKUP_ID='1KHmhttDrfrIV-hiylPqEf_h3D7VRpTQ7ukIm32e4tm8';
const STATE_FILE=new URL('../rollback/.live-rollback-state.json',import.meta.url);
const SCRIPT_BACKUP_FILE=new URL('../rollback/private/live-script-published.json',import.meta.url);
const PWA_FILES=['index.html','sw.js','manifest.webmanifest','catalogo.json','icon-192.png','icon-512.png'];
const cmd=process.argv[2];
const sha256=x=>createHash('sha256').update(x).digest('hex');
const die=message=>{throw new Error(message)};
const enc=encodeURIComponent;

async function request(url,{method='GET',token,body,github=false,contentType='application/json'}={}){
 const headers={'Authorization':'Bearer '+token,'Accept':github?'application/vnd.github+json':'application/json'};
 if(body!==undefined)headers['Content-Type']=contentType;
 if(github){headers['X-GitHub-Api-Version']='2022-11-28';headers['User-Agent']='louvores-rollback';}
 const response=await fetch(url,{method,headers,body:body===undefined?undefined:(contentType==='application/json'?JSON.stringify(body):body)});
 const text=await response.text();let result;
 try{result=JSON.parse(text)}catch{result=text}
 if(!response.ok)die(method+' '+url+' => HTTP '+response.status+' '+JSON.stringify(result).slice(0,420));
 return result;
}
function required(name){return process.env[name]||die('Variavel de ambiente ausente: '+name)}
async function googleToken(){
 const params=new URLSearchParams({client_id:required('GOOGLE_CLIENT_ID'),
  client_secret:required('GOOGLE_CLIENT_SECRET'),refresh_token:required('GOOGLE_REFRESH_TOKEN'),
  grant_type:'refresh_token'});
 const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params});
 const data=await response.json();
 if(!response.ok||!data.access_token)die('OAuth Google nao autorizado: '+JSON.stringify(data).slice(0,350));
 return data.access_token;
}
async function context(){
 const github=required('GITHUB_TOKEN');
 const google=await googleToken();
 const gh=(path,opts={})=>request('https://api.github.com/repos/'+REPO+path,{...opts,token:github,github:true});
 const gs=(path,opts={})=>request('https://script.googleapis.com/v1/projects/'+enc(LIVE_SCRIPT_ID)+path,{...opts,token:google});
 const drive=(path,opts={})=>request('https://www.googleapis.com/drive/v3/files/'+enc(LIVE_SHEET_ID)+path,{...opts,token:google});
 const baseline=await gh('/git/commits/'+BASELINE_COMMIT);
 const main=await gh('/git/ref/heads/'+BRANCH);
 const active=await gs('/deployments/'+enc(LIVE_DEPLOYMENT_ID));
 const sheet=await drive('?fields=id,name,mimeType');
 if(sheet.id!==LIVE_SHEET_ID||sheet.mimeType!=='application/vnd.google-apps.spreadsheet')die('Planilha Live incorreta');
 if(active.deploymentId!==LIVE_DEPLOYMENT_ID)die('Implantacao Live incorreta');
 if(!Number.isInteger(active.deploymentConfig?.versionNumber))die('Implantacao sem numero de versao');
 const baselineTree=await gh('/git/trees/'+baseline.tree.sha);
 const baselineFiles=Object.fromEntries(baselineTree.tree.filter(x=>x.type==='blob').map(x=>[x.path,x.sha]));
 for(const file of PWA_FILES)if(!baselineFiles[file])die('Snapshot nao contem '+file);
 return {gh,gs,google,baseline,main,active,sheet,baselineFiles};
}
async function readState(){
 let state;try{state=JSON.parse(await readFile(STATE_FILE,'utf8'))}catch{die('Snapshot local inexistente. Execute PREPARE ANTES da primeira publicacao do Live.')}
 if(state.baselineCommit!==BASELINE_COMMIT||state.scriptId!==LIVE_SCRIPT_ID||
   state.deploymentId!==LIVE_DEPLOYMENT_ID||state.liveSheetId!==LIVE_SHEET_ID||
   state.liveSheetBackupId!==LIVE_SHEET_BACKUP_ID||!Number.isInteger(state.originalVersion))
   die('Manifesto de backup inconsistente. Nada foi alterado.');
 return state;
}
async function prepare(c){
 if(c.main.object.sha!==BASELINE_COMMIT)
   die('Main ja divergiu do marco inicial. Nao capturar snapshot tardio como se fosse pre-migracao.');
 // A versao implantada e IMUTAVEL e pode ser reativada sem sobrescrever o projeto.
 const version=c.active.deploymentConfig.versionNumber;
 const source=await c.gs('/content?versionNumber='+version);
 if(!Array.isArray(source.files)||source.files.length===0)die('Nao foi possivel guardar codigo publicado no Apps Script');
 const state={
  schema:1,capturedAt:new Date().toISOString(),repository:REPO,baselineCommit:BASELINE_COMMIT,
  originalTreeSha:c.baseline.tree.sha,pwaFiles:Object.fromEntries(PWA_FILES.map(p=>[p,c.baselineFiles[p]])),
  scriptId:LIVE_SCRIPT_ID,deploymentId:LIVE_DEPLOYMENT_ID,originalVersion:version,
  liveSheetId:LIVE_SHEET_ID,liveSheetBackupId:LIVE_SHEET_BACKUP_ID,
  scriptSnapshotSHA256:sha256(JSON.stringify(source)),
 };
 await mkdir(new URL('../rollback/private/',import.meta.url),{recursive:true});
 await writeFile(SCRIPT_BACKUP_FILE,JSON.stringify(source,null,2),'utf8');
 await writeFile(STATE_FILE,JSON.stringify(state,null,2),'utf8');
 console.log('SNAPSHOT PREPARADO: versao Apps Script '+version+', commit '+BASELINE_COMMIT.slice(0,8)+'.');
 console.log('Planilha Live preservada; backup independente: '+LIVE_SHEET_BACKUP_ID);
 console.log('ATENCAO: preserve os arquivos em rollback/private e .live-rollback-state.json fora do GitHub.');
}
async function check(c,state){
 const ver=await c.gs('/versions/'+state.originalVersion);
 if(ver.versionNumber!==state.originalVersion)die('Versao antiga nao encontrada no Apps Script.');
 for(const f of PWA_FILES)if(state.pwaFiles[f]!==c.baselineFiles[f])die('Arquivo original divergente: '+f);
 console.log('PRE-FLIGHT OK. GitHub main em '+c.main.object.sha.slice(0,8)+
  '; Apps Script publicado v'+c.active.deploymentConfig.versionNumber+
  '; versao para restaurar v'+state.originalVersion+'.');
 console.log('Rollback restaura os 6 arquivos PWA e a implantacao EXISTENTE, preservando IDs.');
 console.log('A planilha NUNCA e revertida automaticamente.');
}
async function restore(c,state){
 await check(c,state);
 if(!process.argv.includes('--confirm=RESTAURAR_LIVE'))
   die('Por seguranca use: node scripts/rollback-live.mjs restore --confirm=RESTAURAR_LIVE');
 const currentVersion=c.active.deploymentConfig.versionNumber;
 const originalDescription=c.active.deploymentConfig.description||'';
 let deploymentChanged=false;
 let githubRestored=false;
 try{
  if(currentVersion!==state.originalVersion){
   await c.gs('/deployments/'+enc(LIVE_DEPLOYMENT_ID),{method:'PUT',
    body:{deploymentId:LIVE_DEPLOYMENT_ID,
     deploymentConfig:{scriptId:LIVE_SCRIPT_ID,versionNumber:state.originalVersion,
      description:'ROLLBACK emergencia — Louvores Live'}}});
   deploymentChanged=true;
  }
  // Um unico commit restaura os arquivos PWA, sem apagar historico ou commits
  // intermediarios e sem forcar a branch main para tras.
  const head=await c.gh('/git/commits/'+c.main.object.sha);
  const currentTree=await c.gh('/git/trees/'+head.tree.sha);
  const currentFiles=Object.fromEntries(currentTree.tree.filter(x=>x.type==='blob').map(x=>[x.path,x.sha]));
  const changes=PWA_FILES.filter(path=>currentFiles[path]!==state.pwaFiles[path]);
  if(changes.length){
   const tree=await c.gh('/git/trees',{method:'POST',body:{
    base_tree:head.tree.sha,
    tree:changes.map(path=>({path,mode:'100644',type:'blob',sha:state.pwaFiles[path]}))
   }});
   const commit=await c.gh('/git/commits',{method:'POST',body:{
    message:'rollback(live): restaurar PWA anterior a migracao',
    tree:tree.sha,parents:[c.main.object.sha]
   }});
   await c.gh('/git/refs/heads/main',{method:'PATCH',body:{sha:commit.sha,force:false}});
   githubRestored=true;
   console.log('PWA RESTAURADO em commit '+commit.sha.slice(0,8)+'.');
  }else console.log('PWA ja estava na versao anterior.');
  const verify=await c.gs('/deployments/'+enc(LIVE_DEPLOYMENT_ID));
  if(verify.deploymentConfig?.versionNumber!==state.originalVersion)die('Versao Apps Script nao confirmou restauracao!');
  console.log('ROLLBACK CONCLUIDO. Apps Script v'+state.originalVersion+'; planilha Live preservada.');
  console.log('Se o navegador estiver exibindo cache antigo, recarregue a pagina/app apos sincronizar.');
 }catch(error){
  console.error('FALHA PARCIAL OU TOTAL NO ROLLBACK: '+error.message);
  // Se a parte GitHub ja foi restaurada, preservar o Apps Script restaurado
  // para nao criar um estado misto mais perigoso durante uma falha de verificacao.
  if(deploymentChanged&&!githubRestored){
   try{
    const now=await c.gs('/deployments/'+enc(LIVE_DEPLOYMENT_ID));
    if(now.deploymentConfig?.versionNumber===state.originalVersion){
     await c.gs('/deployments/'+enc(LIVE_DEPLOYMENT_ID),{method:'PUT',body:{
      deploymentId:LIVE_DEPLOYMENT_ID,
      deploymentConfig:{scriptId:LIVE_SCRIPT_ID,versionNumber:currentVersion,description:originalDescription}
     }});
     console.error('Apps Script devolvido a versao anterior ao comando: v'+currentVersion);
    }
   }catch(compensation){console.error('ATENCAO: compensacao do Apps Script falhou: '+compensation.message)}
  }
  throw error;
 }
}
async function main(){
 if(!['prepare','check','restore'].includes(cmd))die('Uso: prepare | check | restore --confirm=RESTAURAR_LIVE');
 const c=await context();
 if(cmd==='prepare')return prepare(c);
 const state=await readState();
 if(cmd==='check')return check(c,state);
 return restore(c,state);
}
main().catch(e=>{console.error('ERRO: '+e.message);process.exitCode=1;});
