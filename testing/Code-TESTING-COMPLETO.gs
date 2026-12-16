/**
 * Louvores — Apps Script Testing consolidado (14/12/2026).
 * Arquivo único: backend de cadastros e permissões + limpeza anual.
 * SOMENTE para o projeto Apps Script Testing. Nunca instalar no Live.
 * A limpeza NÃO é ativada ao colar/implantar este arquivo.
 * Antes de habilitá-la, executar preverLimpezaAnualTesting(), revisar
 * os candidatos e então instalarLimpezaAnualTesting() manualmente.
 */

/**
 * Louvores — Apps Script TESTING (isolado)
 * Base: Code.gs fornecido pelo responsável em 14/12/2026.
 *
 * INSTRUÇÕES: Crie um NOVO projeto Apps Script autônomo (não use o projeto LIVE),
 * cole este arquivo, salve e execute verificarTesting() para autorizar leitura.
 * Execute testarEscritaTesting() para criar/remover UMA aba temporária na
 * planilha de testes. Configure uma senha de TESTES de 12+ caracteres em
 * Configurações do projeto > Propriedades do script: LOUVORES_PIN.
 * Somente depois crie uma implantação Web App do NOVO projeto.
 * Não rode instalarLimpezaAnual() em Testing.
 *
 * Esta versão reproduz o contrato histórico/POST existente. A alternância
 * 2018/2027 pertence ao frontend e ao JSON unificado, ambos independentes.
 */
const LO_ENVIRONMENT = 'TESTING';
const LO_TESTING_SHEET_ID = '1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY';
const LO_LIVE_SHEET_ID = '18-m8tmq9eFeDKZU6RMzvncwmywgN4qiihGCANOMPHec';
const LO_LIVE_SCRIPT_ID = '1gcfNPV2CkCYijeoxYZ1y4JE56142blZNYaQqEPF0OCiBIh0CFomvd390';

/** Falha fechada caso o arquivo seja colado no projeto Live. */
function loTestingGuard_() {
  if (LO_ENVIRONMENT !== 'TESTING' ||
      !LO_TESTING_SHEET_ID ||
      LO_TESTING_SHEET_ID === LO_LIVE_SHEET_ID ||
      ScriptApp.getScriptId() === LO_LIVE_SCRIPT_ID) {
    throw new Error('BLOQUEADO: este código só pode rodar no projeto TESTING independente.');
  }
  return LO_TESTING_SHEET_ID;
}

function loSpreadsheet_() {
  return SpreadsheetApp.openById(loTestingGuard_());
}

/** Diagnóstico seguro, somente leitura. */
function verificarTesting() {
  const id = loTestingGuard_();
  const ss = loSpreadsheet_();
  const obrigatorias = ['Cultos', 'Louvores do culto', 'Catálogo manual'];
  const abas = ss.getSheets().map(x => x.getName());
  if (obrigatorias.some(x => abas.indexOf(x) < 0)) {
    throw new Error('Planilha TESTING não contém todas as abas necessárias.');
  }
  return {ambiente: 'TESTING', projeto: ScriptApp.getScriptId(),
    planilha: ss.getName(), planilhaId: id, abas: abas};
}

/** Abre por 14 dias a migração única dos aparelhos com dados locais anteriores.
 * Executar manualmente uma vez no Apps Script TESTING após publicar esta versão.
 * Aparelhos novos (sem marca local de uso anterior) continuam aguardando aprovação.
 */
function abrirMigracaoLegadaTesting() {
  const id = loTestingGuard_();
  verificarTesting();
  const now = new Date();
  const cutoff = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const until = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)
    .toISOString().replace(/\.\d{3}Z$/, 'Z');
  const props = PropertiesService.getScriptProperties();
  props.setProperty('LOUV_TESTING_LEGACY_MIGRATION_CUTOFF', cutoff);
  props.setProperty('LOUV_TESTING_LEGACY_MIGRATION_UNTIL', until);
  return {ambiente:'TESTING', migracaoLegadaAtiva:true, desde:cutoff, ate:until, planilhaId:id};
}

/** Prova real de escrita isolada: cria e remove uma aba temporária. */
function testarEscritaTesting() {
  const ss = loSpreadsheet_();
  verificarTesting();
  const nome = '__LOUV_TEST_DIAGNOSTICO_' + Date.now();
  const aba = ss.insertSheet(nome);
  try {
    aba.getRange('A1').setValue('TESTING ISOLADO');
    SpreadsheetApp.flush();
    if (aba.getRange('A1').getValue() !== 'TESTING ISOLADO') {
      throw new Error('A gravação de teste não foi confirmada.');
    }
    return {sucesso: true, ambiente: 'TESTING', planilhaId: ss.getId()};
  } finally {
    ss.deleteSheet(aba);
  }
}

const LO_TZ = 'America/Sao_Paulo';
const LO_SHEET_CULTOS = 'Cultos';
const LO_SHEET_SONGS = 'Louvores do culto';
const LO_SHEET_OVERRIDES = 'Catálogo manual';
function loEnsureColumns(sheet, headers) {
  const existing=sheet.getRange(1,1,1,headers.length).getValues()[0];
  headers.forEach((h,i)=>{if(!existing[i])sheet.getRange(1,i+1).setValue(h);});
}
function loSongsSheet(){const s=loSheet(LO_SHEET_SONGS);loEnsureColumns(s,['culto_id','ordem','catalogo_id','numero','nome','personalizado','tom','apos_palavra','operacao_id']);return s;}
function loCultosSheet(){
  const s=loSheet(LO_SHEET_CULTOS);
  loEnsureColumns(s,['culto_id','data_culto','criado_em','atualizado_em','versao','ebd','especial','titulo','encerrado','catalogo_edicao','montado_por']);
  return s;
}
function loCatalogSheet(){
  const ss=loSpreadsheet_();
  let s=ss.getSheetByName(LO_SHEET_OVERRIDES);
  if(!s){s=ss.insertSheet(LO_SHEET_OVERRIDES);s.setFrozenRows(1)}
  loEnsureColumns(s,['id','referencia','categoria','numero','nome','tom','excluido','versao','atualizado_em']);
  return s;
}
function loBool(x){return x===true||String(x).toLowerCase()==='true'}
function loCatalogRows(){return loCatalogSheet().getDataRange().getValues().slice(1).filter(r=>r[0]).map(r=>({
  id:String(r[0]),ref:String(r[1]||''),cat:String(r[2]||''),numero:String(r[3]||''),nome:String(r[4]||''),tom:String(r[5]||''),excluido:loBool(r[6]),versao:Number(r[7])||1
}));}

function loSheet(name) {
  const s = loSpreadsheet_().getSheetByName(name);
  if (!s) throw new Error('Aba ausente: ' + name);
  return s;
}
function loJson(v, callback) {
  const payload = JSON.stringify(v).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  if (callback && /^louvoresCallback_[A-Za-z0-9_]{8,80}$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + payload + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(payload).setMimeType(ContentService.MimeType.JSON);
}
function loDate(value) {
  return value instanceof Date ? Utilities.formatDate(value, LO_TZ, 'yyyy-MM-dd') : String(value || '').slice(0, 10);
}
// Um culto expira 90 minutos após a confirmação do salvamento.
// A regra é calculada no servidor: não depende de algum celular permanecer aberto.
const LO_CULTO_DURATION_MS = 90 * 60 * 1000;
function loCultoExpired(criadoEm) {
  const created = criadoEm instanceof Date ? criadoEm.getTime() : Date.parse(String(criadoEm || ''));
  return Number.isFinite(created) && Date.now() >= created + LO_CULTO_DURATION_MS;
}
function consultarHistorico() {
  const cultos = loCultosSheet().getDataRange().getValues().slice(1);
  const musicas = loSongsSheet().getDataRange().getValues().slice(1);
  const byId = {};
  musicas.forEach(m => {
    const id = String(m[0] || ''); if (!id) return;
    if (!byId[id]) byId[id] = [];
    byId[id].push({ordem:Number(m[1])||0, catalogoId:String(m[2]||''), numero:String(m[3]||''), nome:String(m[4]||''), personalizado:m[5]===true || String(m[5]).toLowerCase()==='true',tom:String(m[6]||''),aposPalavra:loBool(m[7]),operacaoId:String(m[8]||'')});
  });
  return cultos.filter(r=>r[0]).map(r => ({
    id:String(r[0]), data:loDate(r[1]), criadoEm:r[2] instanceof Date?r[2].toISOString():String(r[2]||''), versao:Number(r[4])||1, ebd:loBool(r[5]),especial:loBool(r[6]),titulo:String(r[7]||''),encerrado:loBool(r[8])||loCultoExpired(r[2]),catalogoEdicao:String(r[9]||'2018')==='2027'?'2027':'2018',montadoPor:String(r[10]||''),
    musicas:(byId[String(r[0])]||[]).sort((a,b)=>a.ordem-b.ordem).map(({ordem,...m})=>m)
  })).sort((a,b)=>a.data.localeCompare(b.data)||(b.ebd-a.ebd)||(Date.parse(a.criadoEm||0)-Date.parse(b.criadoEm||0)));
}
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    loTestingGuard_();
    // Revisor de Letras: mesma implantação Testing, rota isolada e dados próprios.
    if (p.app === 'revisor') {
      const source = DriveApp.getFileById(LO_REVISOR_HTML_FILE_ID).getBlob().getDataAsString('UTF-8');
      if (!source || !source.includes('function cloudStart()') ||
          !source.includes('AQUILO QUE FUI NÃO SOU MAIS')) {
        throw new Error('HTML do Revisor ausente, incompleto ou inválido.');
      }
      return HtmlService.createHtmlOutput(source)
        .setTitle('Revisor de Letras — Coletânea 2027')
        .addMetaTag('viewport','width=device-width, initial-scale=1');
    }
    if (p.action === 'registro') return loJson(loRegStatus_(p.deviceId,p.adminToken),p.callback);
    if (p.action === 'admin_login_result') return loJson(loAdminLoginResult_(p.deviceId,p.attemptId),p.callback);
    if (p.action === 'resultado_senha') return loJson(loRegUnlockResult_(p.deviceId,p.attemptId),p.callback);
    if (p.action === 'resultado_salvamento') return loJson(loSaveAttemptResult_(p.deviceId,p.cultoId),p.callback);
    if (p.action === 'padroes_perfis') return loJson(loRegDefaultsPublic_(),p.callback);
    if (p.action === 'nome_disponivel') return loJson(loRegNameAvailable_(p.nome,p.deviceId),p.callback);
    if (p.action === 'admin_device_list') return loJson(loRegAdminDeviceList_(p.deviceId,p.adminToken),p.callback);
    if (p.action === 'historico') return loJson({sucesso:true,historico:consultarHistorico()},p.callback);
    if (p.action === 'catalogo_manual') return loJson({sucesso:true,mudancas:loCatalogRows()},p.callback);
    // Somente a rota sem ?action exibe a interface Testing; as APIs continuam JSON/JSONP.
    const htmlFileId = '1YDmRwOne8MXtPBR0cvZ8BeDHC57EqI7P';
    const source = DriveApp.getFileById(htmlFileId).getBlob().getDataAsString('UTF-8');
    const liveEndpoint = 'AKfycbz3zHDc2w_2ty5_KxnR4sLt7CyiIoRYl8_dfChsSJNcesUepkiJ8IGI88sJDv3ilU92';
    const testingEndpoint = 'AKfycby5k6zhyRk35tB9XAml68tBjfZxqdeLiW1BUJoWHWA3wLq3rTiZqEGmMxsS89RIhiOYhA';
    if (!source.includes('TESTING') || !source.includes(testingEndpoint) ||
        source.includes(liveEndpoint) || !source.includes('catalogo-unificado-2027.json')) {
      throw new Error('HTML Testing não passou na validação de isolamento.');
    }
    return HtmlService.createHtmlOutput(source)
      .setTitle('Louvores — Testing 2027')
      .addMetaTag('viewport','width=device-width, initial-scale=1');
  } catch (err) {
    if (!p.action) throw err; // Erro explícito na interface, sem esconder falha de publicação.
    return loJson({sucesso:false,erro:String(err.message||err)},p.callback);
  }
}

/* Registros Testing: acesso inicial Membro; autorização pessoal ou por senha. */
const LO_REG_ROLES={
 instrument:['viewList','buildList','viewHistory','viewCatalog','editHistory','editCatalog','afterWord','closeService','showAfterWord','notifications','share'],
 projection:['viewList','buildList','viewHistory','viewCatalog','editHistory','editCatalog','afterWord','closeService','showAfterWord','notifications','share'],
 worker:['viewList','buildList','viewHistory','viewCatalog','share'],
 member:['viewHistory','viewCatalog']
};
const LO_REG_PERMS=LO_REG_ROLES.instrument;
// Dependências obrigatórias. Desligar a base desliga dependentes; ligar um dependente liga suas bases.
const LO_REG_DEPENDENCIES={editHistory:['viewHistory'],editCatalog:['viewCatalog'],showAfterWord:['viewList'],afterWord:['showAfterWord'],closeService:['viewList']};
function loRegCascade_(values,key,enabled){
 const active=new Set(values);
 function turnOn(k){active.add(k);for(const parent of LO_REG_DEPENDENCIES[k]||[])turnOn(parent)}
 function turnOff(k){active.delete(k);for(const child of Object.keys(LO_REG_DEPENDENCIES))if((LO_REG_DEPENDENCIES[child]||[]).includes(k))turnOff(child)}
 enabled?turnOn(key):turnOff(key);
 return LO_REG_PERMS.filter(k=>active.has(k));
}
function loRegNormalize_(values){
 const active=new Set(values);
 // Em dados legados conflitantes, a base ausente prevalece: nunca elevar privilégios implicitamente.
 let changed=true;while(changed){changed=false;for(const key of [...active])if((LO_REG_DEPENDENCIES[key]||[]).some(parent=>!active.has(parent))){active.delete(key);changed=true}}
 return LO_REG_PERMS.filter(k=>active.has(k));
}
// Padrões dos quatro perfis centralizados no Apps Script Testing.
const LO_ROLE_DEFAULTS_PROP='LOUV_TESTING_ROLE_DEFAULTS_V2';
function loRegDefaults_(){
 let stored={};try{stored=JSON.parse(PropertiesService.getScriptProperties().getProperty(LO_ROLE_DEFAULTS_PROP)||'{}')}catch{}
 const out={};for(const role in LO_REG_ROLES){
  out[role]=loRegNormalize_(Array.isArray(stored[role])?LO_REG_PERMS.filter(p=>stored[role].includes(p)):LO_REG_ROLES[role].slice());
 }return out;
}
function loRegDefaultsPublic_(){return {sucesso:true,padroes:loRegDefaults_()};}
function loRegUpdateDefaults_(b){
 loRegAssertAdmin_(b.actorId,b.adminToken);
 const next=b.padroes,old=loRegDefaults_();
 if(!next||typeof next!=='object'||Array.isArray(next))throw Error('Padrões inválidos.');
 for(const role of Object.keys(LO_REG_ROLES)){
  if(!Array.isArray(next[role])||next[role].some(k=>!LO_REG_PERMS.includes(k)))throw Error('Permissões inválidas para '+role);
  old[role]=loRegNormalize_(LO_REG_PERMS.filter(p=>next[role].includes(p)));
 }
 PropertiesService.getScriptProperties().setProperty(LO_ROLE_DEFAULTS_PROP,JSON.stringify(old));
 return loRegDefaultsPublic_();
}
function loRegExceptions_(r){
 if(!r)return {};
 if(r.excecoes!==''){
  let obj={};try{obj=JSON.parse(r.excecoes)}catch{}
  const clean={};for(const k of LO_REG_PERMS)if(typeof obj?.[k]==='boolean')clean[k]=obj[k];
  return clean;
 }
 // Migração legada: diferenças do perfil antigo são preservadas como exceções.
 let before=[];try{before=JSON.parse(r.permissoes)}catch{}
 if(!Array.isArray(before))before=[];
 const old=new Set(before),baseline=new Set(LO_REG_ROLES[r.perfil]||LO_REG_ROLES.member),custom={};
 for(const k of LO_REG_PERMS)if(old.has(k)!==baseline.has(k))custom[k]=old.has(k);
 return custom;
}
function loRegEffective_(role,exceptions){
 const selected=new Set(loRegDefaults_()[role]||loRegDefaults_().member);
 for(const k of LO_REG_PERMS)if(typeof exceptions?.[k]==='boolean')exceptions[k]?selected.add(k):selected.delete(k);
 return loRegNormalize_(LO_REG_PERMS.filter(k=>selected.has(k)));
}

function loRegSheet_(){
 const ss=loSpreadsheet_();let sh=ss.getSheetByName('Registros');
 if(!sh){sh=ss.insertSheet('Registros');sh.getRange(1,1,1,10).setValues([['id','nome','perfil_solicitado','perfil_liberado','permissoes','status','criado_em','atualizado_em','permissoes_excecoes','credencial_hash']]);sh.setFrozenRows(1)}
 loEnsureColumns(sh,['id','nome','perfil_solicitado','perfil_liberado','permissoes','status','criado_em','atualizado_em','permissoes_excecoes','credencial_hash']);
 return sh;
}
function loRegId_(id){id=String(id||'');if(!/^dev_[a-zA-Z0-9_-]{18,90}$/.test(id))throw Error('ID do celular inválido.');return id}
function loRegRole_(role){if(!LO_REG_ROLES[role])throw Error('Perfil inválido.');return role}
function loRegAll_(){
 return loRegSheet_().getDataRange().getValues().slice(1).map((r,i)=>({
  row:i+2,id:String(r[0]||''),nome:String(r[1]||''),solicitado:String(r[2]||'member'),
  perfil:String(r[3]||'member'),permissoes:String(r[4]||'[]'),status:String(r[5]||'pending'),
  criadoEm:r[6]||'',atualizadoEm:r[7]||'',excecoes:String(r[8]||''),chaveHash:String(r[9]||'')
 })).filter(x=>x.id);
}
function loRegFind_(id){return loRegAll_().find(r=>r.id===loRegId_(id))}
// Segredo de dispositivo: somente via POST TLS; nunca colocado em URL ou HTML.
function loRegDeviceHash_(secret){
 const raw=String(secret||'');
 if(!/^[a-f0-9]{64}$/i.test(raw))throw Error('Credencial deste aparelho ausente ou inválida. Atualize o aplicativo.');
 const bytes=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,'louvores-device-v1:'+raw);
 return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/,'');
}
function loRegDeviceAssert_(id,secret){
 const r=loRegFind_(id);
 if(!r)throw Error('Aparelho não cadastrado.');
 if(!r.chaveHash)throw Error('Aparelho antigo sem credencial. Revalide-o com a senha da igreja ou entre como administrador.');
 if(loRegDeviceHash_(secret)!==r.chaveHash)throw Error('Credencial deste aparelho não corresponde ao cadastro. Acesso negado.');
 return r;
}
function loRegPerms_(r){
 if(!r||r.status!=='active')return loRegDefaults_().member.slice();
 return loRegEffective_(r.perfil,loRegExceptions_(r));
}
function loRegDateKey_(value){return value instanceof Date?value.toISOString():String(value||'')}
function loRegPublic_(r){return r?{id:r.id,nome:r.nome,solicitado:r.solicitado,perfil:r.status==='active'?r.perfil:'member',status:r.status,autorizado:r.status==='active',permissoes:loRegPerms_(r),personalizadas:Object.keys(loRegExceptions_(r)),deviceBound:!!r.chaveHash,solicitadoEm:loRegDateKey_(r.atualizadoEm)}:null}
/** Mesma identidade nominal independentemente de caixa, acentos e espaços. */
function loRegNameKey_(value){
 return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
}
function loRegNameConflict_(nome,exceptIds){
 const key=loRegNameKey_(nome);
 const skipped=new Set(Array.isArray(exceptIds)?exceptIds:[exceptIds]);
 // Os aparelhos administrativos usam a mesma identidade nominal.
 if([...skipped].some(id=>loRegAdminDevice_(id)))loAdminDevices_().forEach(id=>skipped.add(id));
 return loRegAll_().some(r=>r.status!=='disabled'&&!skipped.has(r.id)&&loRegNameKey_(r.nome)===key);
}
function loRegAssertNameFree_(nome,exceptIds){
 if(loRegNameConflict_(nome,exceptIds))throw Error('Esse nome já está em uso. Escolha um nome diferente.');
}
function loRegNameAvailable_(nome,deviceId){
 const name=String(nome||'').trim().replace(/\s+/g,' ').slice(0,70);
 const id=String(deviceId||'');
 if(name.length<2)return {sucesso:true,disponivel:false,motivo:'Informe pelo menos dois caracteres.'};
 return {sucesso:true,disponivel:!loRegNameConflict_(name,[id])};
}
/**
 * Aviso opt-in via email ao administrador. Chega ao celular pelo app de e-mail,
 * inclusive se o Louvores estiver fechado. Não interfere no registro se falhar.
 * Configurar LOUV_TESTING_ADMIN_NOTIFY_EMAIL nas propriedades do Apps Script Testing.
 */
function loRegNotifyAdmin_(kind,nome,role){
 const email=String(PropertiesService.getScriptProperties().getProperty('LOUV_TESTING_ADMIN_NOTIFY_EMAIL')||'dpoliv07@gmail.com').trim();
 if(!email.includes('@')||!email.split('@')[1].includes('.')||email.includes(' '))return;
 const roles={instrument:'Instrumentista',projection:'Projetor',worker:'Obreiro',member:'Membro'};
 const action=kind==='novo'?'Novo cadastro aguardando liberação':'Pedido de mudança de perfil';
 const message=['Louvores (Testing)','',action,'Pessoa: '+String(nome||'').slice(0,70),'Perfil: '+(roles[role]||role),'','Abra Minha área > Permissões pessoais para analisar o pedido.'].join(String.fromCharCode(10));
 try{MailApp.sendEmail(email,'Louvores Testing — '+action,message)}catch(e){console.warn('Aviso por e-mail não enviado:',String(e))}
}
function loRegRegister_(b){
 const hash=loRegDeviceHash_(b.deviceSecret);
 const id=loRegId_(b.deviceId),nome=String(b.nome||'').trim().replace(/\s+/g,' ').slice(0,70),role=loRegRole_(b.perfil);
 if(nome.length<2)throw Error('Informe seu nome.');
 const old=loRegFind_(id);
 if(!old||old.status==='pending')loRegAssertNameFree_(nome,[id]);
 // Migração Testing: somente cadastro já existente ANTES do corte no servidor.
 // Sinal local do navegador não é prova de perfil legado e não autoriza acesso.
 const props=PropertiesService.getScriptProperties();
 const until=props.getProperty('LOUV_TESTING_LEGACY_MIGRATION_UNTIL')||'';
 const untilMs=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(until)?Date.parse(until):NaN;
 const legacyWindow=Number.isFinite(untilMs)&&Date.now()<untilMs;
 const legacyCandidate=loRegLegacyRecord_(old);
 if(old){
  // Registros antigos sem credencial podem ser vinculados uma única vez,
  // somente quando o próprio navegador já foi identificado como legado.
  if(!old.chaveHash){
   if(!(legacyCandidate&&legacyWindow))throw Error('Cadastro antigo sem credencial. Use a senha da igreja para revalidar o aparelho.');
   loRegSheet_().getRange(old.row,10).setValue(hash);
   old.chaveHash=hash;
  }else if(old.chaveHash!==hash){
   throw Error('Credencial incompatível: outro navegador não pode assumir este cadastro.');
  }
  if(old.status==='pending'){
   loRegSheet_().getRange(old.row,2,1,2).setValues([[nome,role]]);
   loRegSheet_().getRange(old.row,8).setValue(new Date());
   if(legacyCandidate&&legacyWindow)return loRegApprove_(id,loRegRole_(old.solicitado));
   // Um registro pendente existente também gera uma nova solicitação/aviso.
   loRegNotifyAdmin_('novo',nome,role);
  }
  return {sucesso:true,registro:loRegPublic_(loRegFind_(id))};
 }
 loRegSheet_().appendRow([id,nome,role,'member',JSON.stringify(LO_REG_ROLES.member),'pending',new Date(),new Date(),'',hash]);
 // Cadastro novo nunca é aprovado com sinal enviado pelo cliente.
 loRegNotifyAdmin_('novo',nome,role);
 return {sucesso:true,registro:loRegPublic_(loRegFind_(id))};
}
// Conta administrativa única com até dois aparelhos autorizados.
// Uma senha forte configura os aparelhos; as ações exigem uma sessão curta,
// jamais bastando conhecer o ID público de um aparelho.
const LO_ADMIN_DEVICES_PROP='LOUV_TESTING_ADMIN_DEVICES_V1';
const LO_ADMIN_SECRET_PROP='LOUV_TESTING_ADMIN_SECRET';
function loAdminDevices_(){
 let v=[];try{v=JSON.parse(PropertiesService.getScriptProperties().getProperty(LO_ADMIN_DEVICES_PROP)||'[]')}catch{}
 return Array.isArray(v)?v.filter(x=>/^dev_[A-Za-z0-9_-]{18,90}$/.test(x)).slice(0,2):[];
}
function loRegAdminDevice_(id){return loAdminDevices_().includes(String(id||''))}
function loAdminCacheKey_(prefix,id,value){
 const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,prefix+'|'+id+'|'+value);
 return 'lo_adm_'+Utilities.base64EncodeWebSafe(digest).replace(/=+$/,'');
}
function loAdminSessionValid_(id,token){
 if(!loRegAdminDevice_(id)||!(/^[a-f0-9-]{65,160}$/i).test(String(token||'')))return false;
 return CacheService.getScriptCache().get(loAdminCacheKey_('session',id,token))==='authorized';
}
function loRegAssertAdmin_(id,token){
 id=loRegId_(id);
 if(!loAdminSessionValid_(id,token))throw Error('Sessão administrativa inválida ou expirada. Entre novamente na Minha área.');
}
function loAdminLoginResult_(deviceId,attemptId){
 const id=loRegId_(deviceId),key=loRegUnlockKey_(id,attemptId),saved=CacheService.getScriptCache().get('admin_'+key);
 return saved?JSON.parse(saved):{sucesso:true,estado:'processando'};
}
function loAdminLogin_(b){
 const id=loRegId_(b.deviceId),attemptId=String(b.attemptId||'');
 const key='admin_'+loRegUnlockKey_(id,attemptId);
 try{
  const props=PropertiesService.getScriptProperties();
  const secret=props.getProperty(LO_ADMIN_SECRET_PROP);
  if(!secret||secret.length<20)throw Error('Senha administrativa ainda não configurada no Apps Script Testing (mínimo 20 caracteres).');
  if(String(b.senha||'')!==secret)throw Error('Senha administrativa incorreta.');
  const devices=loAdminDevices_();
  if(!devices.includes(id)){
   if(devices.length>=2)throw Error('Já existem dois aparelhos administrativos. Revogue um no Apps Script Testing antes de adicionar outro.');
   devices.push(id);
  }
  const first=loRegFind_(devices[0]);
  const name=String(props.getProperty('LOUV_TESTING_ADMIN_NAME')||first?.nome||'Administrador').trim().replace(/\s+/g,' ').slice(0,70);
  const initialRole=first?.status==='active'?first.perfil:'instrument';
  const hash=loRegDeviceHash_(b.deviceSecret);
  let r=loRegFind_(id);
  if(!r){
   loRegSheet_().appendRow([id,name,initialRole,'member',JSON.stringify(LO_REG_ROLES.member),'pending',new Date(),new Date(),'',hash]);
  }else{
   if(r.chaveHash&&r.chaveHash!==hash)throw Error('Credencial do aparelho não corresponde à autorização anterior.');
   if(!r.chaveHash)loRegSheet_().getRange(r.row,10).setValue(hash);
   loRegSheet_().getRange(r.row,2,1,2).setValues([[name,r.status==='active'?r.solicitado:initialRole]]);
   if(r.status==='disabled')loRegSheet_().getRange(r.row,6).setValue('pending');
  }
  // Entrar novamente não redefine um perfil já autorizado.
  if(!r||r.status!=='active'){
   loRegApprove_(id,initialRole,first?.status==='active'?loRegPerms_(first):undefined,
    first?.status==='active'?Object.keys(loRegExceptions_(first)):undefined);
  }
  // Autoriza o novo aparelho apenas depois de confirmar o registro.
  props.setProperty(LO_ADMIN_DEVICES_PROP,JSON.stringify(devices));
  const token=Utilities.getUuid()+'-'+Utilities.getUuid();
  CacheService.getScriptCache().put(loAdminCacheKey_('session',id,token),'authorized',21600);
  const answer={sucesso:true,estado:'aprovado',adminToken:token,nome:name,aparelhos:devices.length};
  CacheService.getScriptCache().put(key,JSON.stringify(answer),180);
  return {sucesso:true,estado:'aprovado'};
 }catch(error){
  CacheService.getScriptCache().put(key,JSON.stringify({sucesso:false,estado:'recusado',erro:String(error.message||error)}),180);
  return {sucesso:false,estado:'recusado'};
 }
}
// Renovacao silenciosa apenas nos dois aparelhos previamente autorizados.
// Nao confia no ID publico: exige o segredo aleatorio persistente do aparelho.
function loAdminResume_(b){
 const id=loRegId_(b.deviceId),key='admin_'+loRegUnlockKey_(id,b.attemptId);
 try{
  if(!loRegAdminDevice_(id))throw Error('Aparelho não autorizado.');
  const r=loRegFind_(id);
  if(!r||r.status!=='active'||!r.chaveHash||r.chaveHash!==loRegDeviceHash_(b.deviceSecret))
   throw Error('Credencial deste aparelho inválida.');
  const token=Utilities.getUuid()+'-'+Utilities.getUuid();
  CacheService.getScriptCache().put(loAdminCacheKey_('session',id,token),'authorized',21600);
  CacheService.getScriptCache().put(key,JSON.stringify({sucesso:true,estado:'aprovado',adminToken:token,aparelhos:loAdminDevices_().length}),180);
  return {sucesso:true,estado:'aprovado'};
 }catch(error){
  CacheService.getScriptCache().put(key,JSON.stringify({sucesso:false,estado:'recusado',erro:String(error.message||error)}),180);
  return {sucesso:false,estado:'recusado'};
 }
}
function loRegLegacyRecord_(record){
 if(!record)return false;
 const cutoff=Date.parse(PropertiesService.getScriptProperties().getProperty('LOUV_TESTING_LEGACY_MIGRATION_CUTOFF')||'');
 const created=record.criadoEm instanceof Date?record.criadoEm.getTime():Date.parse(String(record.criadoEm||''));
 return Number.isFinite(cutoff)&&Number.isFinite(created)&&created<cutoff;
}
function loRegStatus_(id,token){
 const record=loRegFind_(id);
 return {sucesso:true,registro:loRegPublic_(record),admin:loAdminSessionValid_(id,token),migracaoLegada:loRegLegacyRecord_(record)};
}
function loRegUpdateIdentity_(b){
 const id=loRegId_(b.deviceId),r=loRegDeviceAssert_(id,b.deviceSecret);
 if(!r||r.status==='disabled')throw Error('Cadastro não disponível para edição.');
 const nome=String(b.nome||'').trim().replace(/\s+/g,' ').slice(0,70);
 if(nome.length<2)throw Error('Informe um nome com pelo menos dois caracteres.');
 const solicitado=loRegRole_(b.perfil);
 loRegAssertNameFree_(nome,[id]);
 // A escolha pessoal não aumenta nem remove privilégios concedidos;
 // o administrador pode ajustar permissões e perfil efetivo depois.
 // A pessoa administradora tem uma identidade única nos dois aparelhos.
 const linked=loRegAdminDevice_(id)?loAdminDevices_():[id];
 for(const linkedId of linked){
  const account=loRegFind_(linkedId);if(!account)continue;
  loRegSheet_().getRange(account.row,2,1,2).setValues([[nome,solicitado]]);
  loRegSheet_().getRange(account.row,8).setValue(new Date());
 }
 if(loRegAdminDevice_(id))PropertiesService.getScriptProperties().setProperty('LOUV_TESTING_ADMIN_NAME',nome);
 if(r.status==='active'&&solicitado!==r.perfil&&solicitado!==r.solicitado)loRegNotifyAdmin_('perfil',nome,solicitado);
 return {sucesso:true,registro:loRegPublic_(loRegFind_(id))};
}
function loRegApprove_(id,role,perms,personalizadas){
 const r=loRegFind_(id);if(!r)throw Error('Registro não encontrado.');
 role=loRegRole_(role);
 if(r.status==='disabled')throw Error('Registro desativado.');
 const base=loRegDefaults_()[role];
 const values=perms===undefined?base:perms;
 if(!Array.isArray(values)||values.some(p=>!LO_REG_PERMS.includes(p)))throw Error('Permissões inválidas.');
 if(personalizadas!==undefined&&(!Array.isArray(personalizadas)||personalizadas.some(p=>!LO_REG_PERMS.includes(p))))throw Error('Personalizações inválidas.');
 const normalized=loRegNormalize_(values),selected=new Set(normalized);
 // Preserva exceções explícitas e inclui dependências que divergirem do perfil.
 const keys=new Set(personalizadas===undefined?[]:personalizadas);
 for(const p of LO_REG_PERMS)if(selected.has(p)!==base.includes(p))keys.add(p);
 const custom={};for(const p of keys)custom[p]=selected.has(p);
 const effective=loRegEffective_(role,custom);
 loRegSheet_().getRange(r.row,3).setValue(role); // Aprovação consome a solicitação pendente.
 loRegSheet_().getRange(r.row,4,1,3).setValues([[role,JSON.stringify(effective),'active']]);
 loRegSheet_().getRange(r.row,9).setValue(JSON.stringify(custom));
 loRegSheet_().getRange(r.row,8).setValue(new Date());
 return {sucesso:true,registro:loRegPublic_(loRegFind_(id))};
}
// O POST é no-cors no navegador, portanto suas respostas não ficam acessíveis.
// Guardamos apenas o RESULTADO por tentativa (nunca a senha), por poucos minutos.
function loRegUnlockKey_(deviceId,attemptId){
 const id=loRegId_(deviceId),attempt=String(attemptId||'');
 if(!/^[A-Za-z0-9_-]{20,100}$/.test(attempt))throw Error('Tentativa inválida.');
 const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,id+'|'+attempt);
 return 'lo_unlock_'+Utilities.base64EncodeWebSafe(digest).replace(/=+$/,'');
}
function loRegUnlockResult_(deviceId,attemptId){
 const key=loRegUnlockKey_(deviceId,attemptId);
 const saved=CacheService.getScriptCache().get(key);
 return saved?JSON.parse(saved):{sucesso:true,estado:'processando'};
}
function loRegUnlockWithResult_(body){
 const key=loRegUnlockKey_(body.deviceId,body.attemptId);
 let outcome;
 try{
  const result=loRegUnlock_(body);
  outcome={sucesso:true,estado:'aprovado'};
  CacheService.getScriptCache().put(key,JSON.stringify(outcome),180);
  return result;
 }catch(error){
  // Mensagens operacionais, sem ecoar senha nem configuração sensível.
  outcome={sucesso:false,estado:'recusado',erro:String(error.message||error)};
  CacheService.getScriptCache().put(key,JSON.stringify(outcome),180);
  return outcome;
 }
}
function loRegUnlock_(b){
 const expected=PropertiesService.getScriptProperties().getProperty('LOUVORES_PIN');
 if(!expected||expected.length<12)throw Error('Senha de liberação não configurada.');
 if(String(b.senha||'')!==expected)throw Error('Senha incorreta.');
 const r=loRegFind_(b.deviceId);if(!r)throw Error('Registre o celular primeiro.');
 const hash=loRegDeviceHash_(b.deviceSecret);
 if(r.chaveHash&&r.chaveHash!==hash)throw Error('Este cadastro pertence a outro aparelho.');
 if(!r.chaveHash)loRegSheet_().getRange(r.row,10).setValue(hash);
 if(r.status==='active')return {sucesso:true,registro:loRegPublic_(loRegFind_(r.id))};
 if(r.status!=='pending')throw Error('Cadastro desativado: peça autorização ao administrador.');
 return loRegApprove_(r.id,r.solicitado);
}
function loRegRequire_(id,permission,secret){
 const r=loRegDeviceAssert_(id,secret);
 if(!r||r.status!=='active'||!loRegPerms_(r).includes(permission))throw Error('Aparelho sem permissão para esta ação.');
 return r;
}
function loRegAdminDeviceList_(id,token){
 loRegAssertAdmin_(id,token);
 const devices=loAdminDevices_();
 // Ambos são uma só pessoa; o painel lista a conta administrativa uma vez.
 return {sucesso:true,registros:loRegAll_().filter(r=>!devices.slice(1).includes(r.id)).map(loRegPublic_)};
}
function loRegAdminDeviceUpdate_(b){
 loRegAssertAdmin_(b.actorId,b.adminToken);
 const r=loRegFind_(b.targetId);if(!r)throw Error('Pessoa não cadastrada.');
 // Conta administrativa é uma só: perfil e permissões se aplicam aos dois aparelhos.
 if(loRegAdminDevice_(r.id)){
  const linked=loAdminDevices_().filter(id=>!!loRegFind_(id));
  const desired=b.perfil||r.solicitado;
  for(const id of linked)loRegApprove_(id,desired,b.permissoes,b.personalizadas);
  return {sucesso:true,registro:loRegPublic_(loRegFind_(r.id))};
 }
 return loRegApprove_(r.id,b.perfil||r.solicitado,b.permissoes,b.personalizadas);
}
function loRegAdminDeviceDisable_(b){
 loRegAssertAdmin_(b.actorId,b.adminToken);
 const r=loRegFind_(b.targetId);
 if(!r)throw Error('Cadastro não encontrado.');
 if(loRegAdminDevice_(r.id))throw Error('Revogue o aparelho administrativo nas propriedades do Apps Script, sem desativar a conta.');
 if(r.id===loRegId_(b.actorId))throw Error('Não é possível desativar o próprio aparelho administrador.');
 if(r.status==='disabled')return {sucesso:true};
 loRegSheet_().getRange(r.row,6).setValue('disabled');
 loRegSheet_().getRange(r.row,8).setValue(new Date());
 return {sucesso:true};
}
// Exclusao permanente de cadastro comum, sem permitir excluir administradores.
function loRegAdminDeviceDelete_(b){
 loRegAssertAdmin_(b.actorId,b.adminToken);
 const id=loRegId_(b.targetId);
 if(id===loRegId_(b.actorId)||loRegAdminDevice_(id))throw Error('Não é possível excluir um aparelho administrador.');
 const r=loRegFind_(id);
 if(!r)return {sucesso:true,excluido:true};
 loRegSheet_().deleteRow(r.row);
 return {sucesso:true,excluido:true};
}
function loRegAdminDeviceTransfer_(b){
 loRegAssertAdmin_(b.actorId,b.adminToken);
 const source=loRegFind_(b.sourceId),target=loRegFind_(b.targetId);
 if(!source||source.status!=='active'||!target)throw Error('Cadastro de origem ou destino inválido.');
 if(source.id===target.id)throw Error('Escolha aparelhos diferentes.');
 if(source.id===loRegId_(b.actorId)||target.id===loRegId_(b.actorId))throw Error('Transfira a administração manualmente pelo código.');
 if(target.status==='disabled')throw Error('O destino está desativado.');
 loRegAssertNameFree_(source.nome,[source.id,target.id]);
 const result=loRegApprove_(target.id,source.perfil,loRegPerms_(source),Object.keys(loRegExceptions_(source)));
 loRegSheet_().getRange(target.row,2).setValue(source.nome);
 loRegSheet_().getRange(target.row,3).setValue(source.perfil);
 loRegSheet_().getRange(source.row,6).setValue('disabled');
 loRegSheet_().getRange(source.row,8).setValue(new Date());
 return {sucesso:true,registro:loRegPublic_(loRegFind_(target.id))};
}
function loValidate(c) {
  if (!c || typeof c.id!=='string' || !/^[a-zA-Z0-9_-]{8,90}$/.test(c.id)) throw new Error('Identificador inválido.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.data) || isNaN(Date.parse(c.data+'T12:00:00Z'))) throw new Error('Data inválida.');
  if (!Array.isArray(c.musicas) || !c.musicas.length || c.musicas.length>80) throw new Error('Lista de músicas inválida.');
  const clean=c.musicas.map(m=>({catalogoId:String(m.catalogoId||'').slice(0,300),numero:String(m.numero||'').trim().slice(0,80),nome:String(m.nome||'').trim().slice(0,300),personalizado:!!m.personalizado,tom:String(m.tom||'').trim().slice(0,24),aposPalavra:loBool(m.aposPalavra),operacaoId:String(m.operacaoId||'').slice(0,90)}));
  if(clean.some(m=>!m.nome))throw new Error('Existe um louvor sem nome.');
  const d=new Date(c.data+'T12:00:00Z');
  if(Utilities.formatDate(d,'UTC','yyyy-MM-dd')!==c.data)throw new Error('Data inválida.');
  c.ebd=loBool(c.ebd);
  if(c.ebd && d.getUTCDay()!==0)throw new Error('EBD só é permitida aos domingos.');
  c.especial=loBool(c.especial);
  c.titulo=String(c.titulo||'').trim().slice(0,120);
  if(!c.especial)c.titulo='';
  if(c.catalogoEdicao!==undefined && c.catalogoEdicao!==null && !['2018','2027'].includes(String(c.catalogoEdicao)))throw new Error('Edição do catálogo inválida.');
  c.catalogoEdicao=String(c.catalogoEdicao||'2018');
  return clean;
}
function loRows(id,musicas) { return musicas.map((m,i)=>[id,i+1,m.catalogoId,m.numero,m.nome,m.personalizado,m.tom,!!m.aposPalavra,m.operacaoId||'']); }
function loPerform(op,c) {
  const songs=loValidate(c), a=loCultosSheet(), b=loSongsSheet();
  // Nenhuma senha de edição: autorização vem das permissões do aparelho.
  const hoje=Utilities.formatDate(new Date(),LO_TZ,'yyyy-MM-dd');
  // Acesso a datas passadas ou futuras é regido pelas permissões do aparelho.
  // Permissão do aparelho conferida no doPost, inclusive para datas antigas/futuras.
  const cultos=a.getDataRange().getValues();
  const index=cultos.findIndex((r,i)=>i>0&&String(r[0])===c.id);
  const oldRows=b.getDataRange().getValues().slice(1);
  const sunday=new Date(c.data+'T12:00:00Z').getUTCDay()===0;
  const sameDay=cultos.map((r,i)=>({r,i})).filter(x=>x.i>0&&x.r[0]&&String(x.r[0])!==c.id&&loDate(x.r[1])===c.data);

  if(op==='salvar') {
    if(index!==-1) {
      const same=consultarHistorico().find(x=>x.id===c.id);
      if(same && same.data===c.data && same.ebd===c.ebd && same.especial===c.especial && same.titulo===c.titulo && JSON.stringify(same.musicas)===JSON.stringify(songs))
        return {sucesso:true,id:c.id,versao:Number(cultos[index][4])||1,duplicado:true};
      throw new Error('Este identificador já pertence a outro repertório.');
    }
    // Duplicatas com outro ID: mesmo dia e mesma sequência de números e nomes.
    // Conferimos antes de alterar a planilha, sob LockService no doPost.
    const prior=consultarHistorico();
    const identical=prior.find(r=>r.data===c.data&&r.musicas.length===songs.length&&r.musicas.every((m,i)=>
      ((m.catalogoId && songs[i].catalogoId && String(m.catalogoId)===String(songs[i].catalogoId)) ||
       (String(m.numero).trim().toUpperCase()===String(songs[i].numero).trim().toUpperCase() &&
        String(m.nome).trim().toUpperCase()===String(songs[i].nome).trim().toUpperCase()))&&
      !!m.personalizado===!!songs[i].personalizado));
    if(identical)return {sucesso:true,id:identical.id,versao:identical.versao,duplicado:true};
    // No domingo, o primeiro culto é a EBD. Se o primeiro ainda não estiver
    // marcado, marque-o sem pedir PIN a ninguém: é regra do servidor.
    if(sunday&&sameDay.length){
      const first=sameDay[0];
      if(!loBool(first.r[5])){
        a.getRange(first.i+1,4,1,3).setValues([[new Date(),(Number(first.r[4])||1)+1,true]]);
      }
      c.ebd=false; // O culto seguinte é culto normal, mesmo que tenha vindo marcado.
    }
    // Escrevemos músicas antes do cabeçalho: em caso de falha, o histórico não anuncia um culto incompleto.
    const dest=b.getLastRow()+1;
    b.getRange(dest,1,songs.length,9).setNumberFormat('@');
    b.getRange(dest,1,songs.length,9).setValues(loRows(c.id,songs));
    SpreadsheetApp.flush();
    a.appendRow([c.id,c.data,new Date(),new Date(),1,c.ebd,c.especial,c.titulo,false,c.catalogoEdicao,String(c.montadoPor||'').slice(0,70)]);
    SpreadsheetApp.flush();
    return {sucesso:true,id:c.id,versao:1,duplicado:false};
  }
  if(index<0) throw new Error('Culto não encontrado.');
  const versao=Number(cultos[index][4])||1;
  if(Number(c.versao)!==versao) {
    const existing=consultarHistorico().find(x=>x.id===c.id);
    if(existing && existing.data===c.data && existing.ebd===c.ebd && existing.especial===c.especial && existing.titulo===c.titulo && JSON.stringify(existing.musicas)===JSON.stringify(songs))
      return {sucesso:true,id:c.id,versao,duplicado:true};
    throw new Error('O registro foi alterado; recarregue o histórico.');
  }
  const remaining=oldRows.filter(r=>String(r[0])!==c.id);
  const finalRows=[...remaining,...loRows(c.id,songs)];
  if(finalRows.length){b.getRange(2,1,finalRows.length,9).setNumberFormat('@');b.getRange(2,1,finalRows.length,9).setValues(finalRows);}
  if(oldRows.length>finalRows.length)b.getRange(finalRows.length+2,1,oldRows.length-finalRows.length,9).clearContent();
  a.getRange(index+1,2).setNumberFormat('@');a.getRange(index+1,2).setValue(c.data);
  a.getRange(index+1,4,1,5).setValues([[new Date(),versao+1,c.ebd,c.especial,c.titulo]]);
  // Edição associada ao registro: preservar a edição em edições posteriores.
  if(!String(cultos[index][9]||'').trim())a.getRange(index+1,10).setValue(c.catalogoEdicao);
  SpreadsheetApp.flush();
  return {sucesso:true,id:c.id,versao:versao+1};
}

// Alterações durante o culto: anexar louvores sem reescrever o repertório anterior.
function loAfterWord(body){
  const a=loCultosSheet(),b=loSongsSheet();
  const id=String(body.cultoId||'');
  const rows=a.getDataRange().getValues();
  const idx=rows.findIndex((r,i)=>i>0&&String(r[0])===id);
  if(idx<1)throw new Error('Culto não encontrado.');
  const row=rows[idx],date=loDate(row[1]),today=Utilities.formatDate(new Date(),LO_TZ,'yyyy-MM-dd');
  if(date!==today)throw new Error('Só é possível alterar o culto de hoje nesta tela.');
  const version=Number(row[4])||1,closed=loBool(row[8])||loCultoExpired(row[2]);
  const operation=String(body.operacaoId||'');
  if(!/^[a-zA-Z0-9_-]{8,90}$/.test(operation)&&body.action!=='encerrar_culto')throw new Error('Operação inválida.');
  const current=consultarHistorico().find(c=>c.id===id);
  if(!current)throw new Error('Repertório indisponível.');
  if(body.action==='adicionar_pos_palavra'&&current.musicas.some(m=>m.operacaoId===operation))
    return {sucesso:true,duplicado:true,versao:version};
  if(body.action==='desfazer_pos_palavra'&&!current.musicas.some(m=>m.operacaoId===operation))
    return {sucesso:true,duplicado:true,versao:version};
  if(body.action==='encerrar_culto'&&closed)
    return {sucesso:true,duplicado:true,versao:version,encerrado:true};
  if(version!==Number(body.versao))throw new Error('A lista mudou. Atualize antes de tentar novamente.');
  if(closed)throw new Error('Este culto já foi encerrado.');
  const sheetRows=b.getDataRange().getValues();
  if(body.action==='adicionar_pos_palavra'||body.action==='trocar_pos_palavra'){
    if(body.action==='trocar_pos_palavra'&&!current.musicas.some(m=>m.aposPalavra&&m.operacaoId===operation))throw new Error('Louvor acrescentado não encontrado.');
    if(body.action==='adicionar_pos_palavra'&&current.musicas.length>=80)throw new Error('Limite de 80 louvores atingido.');
    const raw=body.musica||{};
    const song={catalogoId:String(raw.catalogoId||'').slice(0,300),numero:String(raw.numero||'').trim().slice(0,80),nome:String(raw.nome||'').trim().slice(0,300),tom:String(raw.tom||'').trim().slice(0,24),personalizado:loBool(raw.personalizado),aposPalavra:true,operacaoId:operation};
    if(!song.nome)throw new Error('Louvor inválido.');
    if(body.action==='trocar_pos_palavra'){
      const idx=sheetRows.findIndex((r,i)=>i>0&&String(r[0])===id&&String(r[8]||'')===operation);
      if(idx<1||!loBool(sheetRows[idx][7]))throw new Error('Louvor não encontrado para troca.');
      b.getRange(idx+1,3,1,7).setValues([[song.catalogoId,song.numero,song.nome,song.personalizado,song.tom,true,operation]]);
    }else{
      const n=b.getLastRow()+1;
      b.getRange(n,1,1,9).setNumberFormat('@');
      b.getRange(n,1,1,9).setValues([[id,current.musicas.length+1,song.catalogoId,song.numero,song.nome,song.personalizado,song.tom,true,operation]]);
    }
  }else if(body.action==='excluir_pos_palavra'){
    const idx=sheetRows.findIndex((r,i)=>i>0&&String(r[0])===id&&String(r[8]||'')===operation);
    if(idx<1||!loBool(sheetRows[idx][7]))throw new Error('Louvor acrescentado não encontrado.');
    b.deleteRow(idx+1);
    // Evita posições duplicadas quando o louvor excluído não é o último.
    const remaining=b.getDataRange().getValues();
    const indexes=remaining.map((r,i)=>({r,i})).filter(x=>x.i>0&&String(x.r[0])===id)
      .sort((x,y)=>(Number(x.r[1])||0)-(Number(y.r[1])||0));
    indexes.forEach((x,i)=>{if(Number(x.r[1])!==i+1)b.getRange(x.i+1,2).setValue(i+1)});
  }else if(body.action==='desfazer_pos_palavra'){
    const last=current.musicas[current.musicas.length-1];
    if(!last||!last.aposPalavra||last.operacaoId!==operation)throw new Error('Só é possível desfazer a última adição.');
    for(let i=sheetRows.length-1;i>0;i--){if(String(sheetRows[i][0])===id&&String(sheetRows[i][8]||'')===operation){b.deleteRow(i+1);break}}
  }else if(body.action==='encerrar_culto'){
    a.getRange(idx+1,9).setValue(true);
  }else throw new Error('Ação inválida.');
  a.getRange(idx+1,4,1,2).setValues([[new Date(),version+1]]);
  SpreadsheetApp.flush();
  return {sucesso:true,versao:version+1,encerrado:body.action==='encerrar_culto'};
}


// Cancelamento para registros feitos por engano/testes.
// Remove o culto e suas músicas, diferentemente do encerramento normal.
function loCancelarCulto(body){
  const id=String(body.cultoId||'');
  if(!/^[a-zA-Z0-9_-]{8,90}$/.test(id))throw new Error('Identificador de culto inválido.');
  const a=loCultosSheet(),b=loSongsSheet(),rows=a.getDataRange().getValues();
  const idx=rows.findIndex((r,i)=>i>0&&String(r[0])===id);
  if(idx<1)throw new Error('Culto não encontrado. Atualize o Histórico.');
  const row=rows[idx],today=Utilities.formatDate(new Date(),LO_TZ,'yyyy-MM-dd');
  if(loDate(row[1])!==today)throw new Error('Só é possível cancelar o culto de hoje pela Lista.');
  if(loBool(row[8])||loCultoExpired(row[2]))throw new Error('Culto já encerrado.');
  if((Number(row[4])||1)!==Number(body.versao))throw new Error('O culto mudou. Atualize a lista antes de cancelar.');
  const songs=b.getDataRange().getValues();
  for(let i=songs.length-1;i>0;i--){if(String(songs[i][0])===id)b.deleteRow(i+1)}
  a.deleteRow(idx+1);
  SpreadsheetApp.flush();
  return {sucesso:true,cancelado:true,id};
}

// Exclusão de culto já registrado no Histórico, com verificação de versão.
// Sempre exigir PIN no servidor, mesmo quando o celular o memorizou.
function loExcluirCulto(body){
  const id=String(body.cultoId||'');
  if(!/^[a-zA-Z0-9_-]{8,90}$/.test(id))throw new Error('Identificador de culto inválido.');
  const a=loCultosSheet(),b=loSongsSheet(),rows=a.getDataRange().getValues();
  const idx=rows.findIndex((r,i)=>i>0&&String(r[0])===id);
  if(idx<1)throw new Error('Culto não encontrado. Recarregue o histórico.');
  const version=Number(rows[idx][4])||1;
  if(Number(body.versao)!==version)throw new Error('O culto foi alterado. Recarregue o histórico antes de excluir.');
  const songs=b.getDataRange().getValues();
  // Primeiro retiramos as músicas e depois o cabeçalho, mantendo as outras linhas.
  for(let i=songs.length-1;i>0;i--)if(String(songs[i][0])===id)b.deleteRow(i+1);
  a.deleteRow(idx+1);
  SpreadsheetApp.flush();
  return {sucesso:true,excluido:true,id};
}

function loCatalogWrite(body){
  const s=loCatalogSheet(), rows=s.getDataRange().getValues();
  const m=body.musica||{}, id=String(m.id||'');
  const ref=String(m.ref||'').slice(0,280);
  const existing=rows.findIndex((r,i)=>i>0 && String(r[0])===id);
  if(body.action==='excluir_musica'){
    if(existing<1)throw new Error('Louvor não encontrado para exclusão.');
    if(Number(m.versao)!==(Number(rows[existing][7])||1))throw new Error('Cadastro alterado por outra pessoa. Recarregue.');
    s.getRange(existing+1,7,1,3).setValues([[true,Number(rows[existing][7])+1,new Date()]]);
    return {sucesso:true,id,versao:Number(rows[existing][7])+1,excluido:true};
  }
  const cat=String(m.cat||'');
  const numero=String(m.numero||'').trim().slice(0,40);
  const nome=String(m.nome||'').trim().slice(0,240);
  const tom=String(m.tom||'').trim().slice(0,24);
  if(!['Coletânea','Avulsos','CIA'].includes(cat)||!nome)throw new Error('Categoria e nome obrigatórios.');
  if(tom && !/^[A-G](?:#|b)?(?:m|maj7|m7|7|sus2|sus4|add9)?(?:\/[A-G](?:#|b)?)?$/.test(tom))throw new Error('Tom inválido.');
  if(['criar_musica','criar_override','ocultar_base'].includes(body.action)){
    if(ref && rows.slice(1).some(r=>String(r[1])===ref))throw new Error('Já há uma correção desse louvor. Recarregue o catálogo.');
    const newId='manual_'+Utilities.getUuid().replace(/-/g,'');
    const r=s.getLastRow()+1;s.getRange(r,1,1,9).setNumberFormat('@');s.getRange(r,1,1,9).setValues([[newId,body.action==='criar_musica'?'':ref,cat,numero|| (cat==='CIA'?'CIA':'AVULSO'),nome,tom,body.action==='ocultar_base',1,new Date()]]);
    return {sucesso:true,id:newId,versao:1};
  }
  if(body.action!=='editar_musica')throw new Error('Operação de catálogo inválida.');
  if(existing<1)throw new Error('Louvor não encontrado.');
  if(Number(m.versao)!==(Number(rows[existing][7])||1))throw new Error('Cadastro alterado por outra pessoa. Recarregue.');
  const next=Number(rows[existing][7])+1;
  s.getRange(existing+1,2,1,8).setValues([[ref,cat,numero,nome,tom,false,next,new Date()]]);
  return {sucesso:true,id,versao:next};
}
// Exclusão automática somente após um backup integral no Drive.
// Instale o gatilho após conferir os primeiros registros especiais: instalarLimpezaAnual().
function limparCultosAntigos(){
 throw new Error('Limpeza automática desabilitada no ambiente TESTING.');
 /*
 const lock=LockService.getScriptLock();lock.waitLock(20000);
 try{
  const ss=loSpreadsheet_(),a=loCultosSheet(),b=loSongsSheet();
  const limit=new Date();limit.setFullYear(limit.getFullYear()-1);
  const cutoff=Utilities.formatDate(limit,LO_TZ,'yyyy-MM-dd');
  const rows=a.getDataRange().getValues();
  const expired=rows.map((r,i)=>({row:i+1,id:String(r[0]||''),date:loDate(r[1]),special:loBool(r[6])}))
    .filter(r=>r.row>1 && r.id && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && r.date<cutoff && !r.special);
  if(!expired.length)return {excluidos:0};
  // Se a cópia falhar, nenhuma exclusão será realizada.
  const backup=DriveApp.getFileById(ss.getId()).makeCopy('Backup Louvores '+Utilities.formatDate(new Date(),LO_TZ,'yyyy-MM-dd HHmmss'));
  if(!backup||!backup.getId())throw new Error('Backup não confirmado.');
  const ids=new Set(expired.map(r=>r.id));
  const songRows=b.getDataRange().getValues();
  for(let i=songRows.length-1;i>0;i--)if(ids.has(String(songRows[i][0])))b.deleteRow(i+1);
  for(const r of expired.sort((x,y)=>y.row-x.row))a.deleteRow(r.row);
  return {excluidos:expired.length,backupId:backup.getId()};
 }finally{lock.releaseLock()}
 */
}
function instalarLimpezaAnual(){
 throw new Error('Limpeza automática desabilitada no ambiente TESTING.');
 /*
 const existing=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='limparCultosAntigos');
 if(!existing.length)ScriptApp.newTrigger('limparCultosAntigos').timeBased().everyDays(1).atHour(3).create();
 */
}
// Resultado da escrita: o POST no-cors não permite ao navegador ler erros HTTP.
// Chave composta por ID aleatório do culto + aparelho, nunca credenciais em URL.
function loSaveAttemptKey_(deviceId,cultoId){
 const id=loRegId_(deviceId),culto=String(cultoId||'');
 if(!/^r[A-Za-z0-9_-]{20,100}$/.test(culto))throw Error('Identificador do culto inválido.');
 const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,id+'|'+culto);
 return 'lo_save_'+Utilities.base64EncodeWebSafe(digest).replace(/=+$/,'');
}
function loSaveAttemptResult_(deviceId,cultoId){
 const key=loSaveAttemptKey_(deviceId,cultoId),stored=CacheService.getScriptCache().get(key);
 return stored?JSON.parse(stored):{sucesso:true,estado:'desconhecido'};
}
function loSaveAttemptRemember_(body,outcome){
 if(body?.action!=='salvar'||!body.culto?.id)return;
 try{CacheService.getScriptCache().put(loSaveAttemptKey_(body.deviceId,body.culto.id),JSON.stringify(outcome),21600)}
 catch(error){console.warn('Não foi possível registrar confirmação de salvamento:',error)}
}
function doPost(e) {
  let lock,body=null;
  try {
    loTestingGuard_();
    body=JSON.parse((e && e.parameter && e.parameter.payload) || (e && e.postData && e.postData.contents) || '{}');
    const act=String(body.action||'');
    const actions=['admin_login','admin_resume','registrar','atualizar_identidade','admin_device_defaults','admin_device_approve','admin_device_disable','admin_device_delete','admin_device_transfer','liberar_senha','salvar','editar','criar_musica','criar_override','ocultar_base','editar_musica','excluir_musica','adicionar_pos_palavra','desfazer_pos_palavra','trocar_pos_palavra','excluir_pos_palavra','encerrar_culto','cancelar_culto','excluir_culto'];
    if(!actions.includes(act))throw Error('Ação desconhecida.');
    lock=LockService.getScriptLock();lock.waitLock(20000);
    if(act==='admin_login')return loJson(loAdminLogin_(body));
    if(act==='admin_resume')return loJson(loAdminResume_(body));
    if(act==='registrar')return loJson(loRegRegister_(body));
    if(act==='atualizar_identidade')return loJson(loRegUpdateIdentity_(body));
    if(act==='admin_device_defaults')return loJson(loRegUpdateDefaults_(body));
    if(act==='admin_device_approve')return loJson(loRegAdminDeviceUpdate_(body));
    if(act==='admin_device_disable')return loJson(loRegAdminDeviceDisable_(body));
    if(act==='admin_device_delete')return loJson(loRegAdminDeviceDelete_(body));
    if(act==='admin_device_transfer')return loJson(loRegAdminDeviceTransfer_(body));
    if(act==='liberar_senha')return loJson(loRegUnlockWithResult_(body));
    const perm=act==='salvar'?'buildList':act==='editar'||act==='excluir_culto'?'editHistory':
      ['criar_musica','criar_override','ocultar_base','editar_musica','excluir_musica'].includes(act)?'editCatalog':
      ['encerrar_culto','cancelar_culto'].includes(act)?'closeService':'afterWord';
    const owner=loRegRequire_(body.deviceId,perm,body.deviceSecret);
    if(act==='salvar'&&body.culto)body.culto.montadoPor=owner.nome;
    const result=['salvar','editar'].includes(act)?loPerform(act,body.culto):['adicionar_pos_palavra','desfazer_pos_palavra','trocar_pos_palavra','excluir_pos_palavra','encerrar_culto'].includes(act)?loAfterWord(body):act==='cancelar_culto'?loCancelarCulto(body):act==='excluir_culto'?loExcluirCulto(body):loCatalogWrite(body);
    loSaveAttemptRemember_(body,{sucesso:true,estado:'aprovado'});
    return loJson(result);
  } catch(err) {
    const message=String(err.message||err);
    loSaveAttemptRemember_(body,{sucesso:false,estado:'recusado',erro:message});
    return loJson({sucesso:false,erro:message});
  }
  finally {if(lock)lock.releaseLock();}
}

// ============================================================================
// MÓDULO DE LIMPEZA ANUAL — INCLUÍDO NO MESMO ARQUIVO, DESATIVADO POR PADRÃO
// ============================================================================

/**
 * Louvores — limpeza anual do Histórico (SOMENTE TESTING).
 *
 * Acrescentar ao Code.gs do Apps Script TESTING independente.
 * Requer as funções existentes: loTestingGuard_, loSpreadsheet_, loCultosSheet_,
 * loSongsSheet_, loDate, loBool e LO_TZ.
 *
 * Não instalar no projeto Live. A rotina diária só é criada quando
 * instalarLimpezaAnualTesting() for executada manualmente no projeto TESTING.
 * Nenhum dado é apagado sem um backup completo confirmado.
 */
const LO_LIMPEZA_TESTING_SCRIPT_LIVE = '1gcfNPV2CkCYijeoxYZ1y4JE56142blZNYaQqEPF0OCiBIh0CFomvd390';
const LO_LIMPEZA_TESTING_PLANILHA = '1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY';

/** Protege também caso este módulo seja colado por engano no projeto Live. */
function loLimpezaGuardTesting_() {
  const id = loTestingGuard_();
  if (id !== LO_LIMPEZA_TESTING_PLANILHA ||
      ScriptApp.getScriptId() === LO_LIMPEZA_TESTING_SCRIPT_LIVE ||
      loSpreadsheet_().getId() !== LO_LIMPEZA_TESTING_PLANILHA) {
    throw new Error('Limpeza bloqueada: ambiente não é o Testing esperado.');
  }
}

/** Calendário local: preserva o dia da data do culto, sem depender da hora. */
function loLimpezaLimite_(hoje) {
  const now = hoje || new Date();
  const date = new Date(now.getTime());
  const iso = Utilities.formatDate(date, LO_TZ, 'yyyy-MM-dd');
  const parts = iso.split('-').map(Number);
  // Define a data-limite exatamente um ano civil atrás.
  // 29/02 recua para o último dia de fevereiro quando necessário.
  const previous = new Date(Date.UTC(parts[0] - 1, parts[1] - 1, Math.min(
    parts[2], new Date(Date.UTC(parts[0] - 1, parts[1], 0)).getUTCDate())));
  return Utilities.formatDate(previous, 'UTC', 'yyyy-MM-dd');
}

/** Impede que datas corrompidas pareçam muito antigas e sejam excluídas. */
function loLimpezaDataValida_(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [ano, mes, dia] = iso.split('-').map(Number);
  if (ano < 1900 || ano > 2100 || mes < 1 || mes > 12 || dia < 1) return false;
  return dia <= new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

/** Somente anos completos. Um culto da data-limite ainda é preservado. */
function loLimpezaCandidatos_(rows, limite) {
  return rows.slice(1).map((r, idx) => ({
    linha: idx + 2,
    id: String(r[0] || '').trim(),
    data: loDate(r[1]),
    especial: loBool(r[6])
  })).filter(r => r.id && loLimpezaDataValida_(r.data) &&
    r.data < limite && !r.especial);
}

/** Seguro para abrir e conferir, não grava nem exclui. */
function preverLimpezaAnualTesting() {
  loLimpezaGuardTesting_();
  const a = loCultosSheet();
  const linhas = a.getDataRange().getValues();
  const limite = loLimpezaLimite_();
  const candidatos = loLimpezaCandidatos_(linhas, limite);
  const especiaisAntigos = linhas.slice(1).filter(r =>
    String(r[0] || '').trim() && loBool(r[6]) &&
    /^\d{4}-\d{2}-\d{2}$/.test(loDate(r[1])) && loDate(r[1]) < limite);
  return {
    ambiente: 'TESTING',
    simulacao: true,
    limiteExclusivo: limite,
    cultosElegiveis: candidatos.length,
    cultosEspeciaisProtegidos: especiaisAntigos.length,
    registros: candidatos.map(r => ({id: r.id, data: r.data}))
  };
}

/** Executada pelo gatilho diário somente depois de instalar no Testing. */
function limparCultosAntigosTesting() {
  loLimpezaGuardTesting_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('Outra operação está em andamento.');
  try {
    const ss = loSpreadsheet_();
    const a = loCultosSheet(), b = loSongsSheet();
    const rows = a.getDataRange().getValues();
    const limite = loLimpezaLimite_();
    const candidatos = loLimpezaCandidatos_(rows, limite);
    if (!candidatos.length) {
      return {ambiente: 'TESTING', excluidos: 0, motivo: 'Nenhum culto antigo elegível.'};
    }

    // Não avançar com IDs duplicados ou linhas de data corrompidas.
    const idsPlanilha = rows.slice(1).filter(r => String(r[0] || '').trim())
      .map(r => String(r[0]).trim());
    if (new Set(idsPlanilha).size !== idsPlanilha.length) {
      throw new Error('IDs repetidos na aba Cultos; exclusão bloqueada.');
    }

    const songRows = b.getDataRange().getValues();
    const candidateIds = new Set(candidatos.map(r => r.id));
    const matchingSongs = songRows.slice(1).filter(r => candidateIds.has(String(r[0] || '').trim())).length;

    // Backup integral ANTES de remover uma única linha.
    // A cópia fica no mesmo diretório da planilha Testing, quando disponível.
    const original = DriveApp.getFileById(ss.getId());
    const stamp = Utilities.formatDate(new Date(), LO_TZ, 'yyyy-MM-dd HHmmss');
    const name = 'BACKUP LIMPEZA ANUAL — TESTING — ' + stamp;
    const parents = original.getParents();
    const backup = parents.hasNext() ?
      original.makeCopy(name, parents.next()) : original.makeCopy(name);
    if (!backup || !backup.getId()) throw new Error('Falha ao criar backup.');
    const backupSS = SpreadsheetApp.openById(backup.getId());
    const backupCultos = backupSS.getSheetByName('Cultos');
    const backupSongs = backupSS.getSheetByName('Louvores do culto');
    const backupCatalog = backupSS.getSheetByName('Catálogo manual');
    if (!backupCultos || !backupSongs || !backupCatalog ||
        backupCultos.getLastRow() !== a.getLastRow() ||
        backupSongs.getLastRow() !== b.getLastRow() ||
        backupCatalog.getLastRow() !== ss.getSheetByName('Catálogo manual').getLastRow()) {
      throw new Error('Backup incompleto ou não confirmado; nada foi excluído.');
    }
    // Garantir que os IDs que serão removidos também existam no backup.
    const backedUpIds = new Set(backupCultos.getDataRange().getValues()
      .slice(1).map(r => String(r[0] || '').trim()));
    if (candidatos.some(r => !backedUpIds.has(r.id))) {
      throw new Error('Backup sem todos os cultos elegíveis; nada foi excluído.');
    }

    // Remover primeiro os louvores vinculados; linhas de baixo para cima.
    for (let i = songRows.length - 1; i > 0; i--) {
      if (candidateIds.has(String(songRows[i][0] || '').trim())) b.deleteRow(i + 1);
    }
    for (const r of candidatos.slice().sort((x,y) => y.linha - x.linha)) {
      a.deleteRow(r.linha);
    }
    SpreadsheetApp.flush();
    return {
      ambiente: 'TESTING', excluidos: candidatos.length,
      louvoresExcluidos: matchingSongs, backupId: backup.getId(),
      limiteExclusivo: limite
    };
  } finally { lock.releaseLock(); }
}

/** Instala no projeto Testing após executar e revisar preverLimpezaAnualTesting(). */
function instalarLimpezaAnualTesting() {
  loLimpezaGuardTesting_();
  const existentes = ScriptApp.getProjectTriggers().filter(t =>
    t.getHandlerFunction() === 'limparCultosAntigosTesting');
  if (existentes.length > 1) throw new Error('Gatilhos duplicados; revise antes de instalar.');
  if (!existentes.length) {
    ScriptApp.newTrigger('limparCultosAntigosTesting')
      .timeBased().everyDays(1).atHour(3).create();
  }
  return {ambiente:'TESTING', instalado:true, gatilhos:1};
}

/** Desliga a limpeza automática do Testing; não recupera exclusões anteriores. */
function desinstalarLimpezaAnualTesting() {
  loLimpezaGuardTesting_();
  const triggers = ScriptApp.getProjectTriggers().filter(t =>
    t.getHandlerFunction() === 'limparCultosAntigosTesting');
  triggers.forEach(t => ScriptApp.deleteTrigger(t));
  return {ambiente:'TESTING', removidos:triggers.length};
}



// Revisor de Letras — rota privada dentro do mesmo projeto Apps Script TESTING.
// Não compartilha planilha nem JSON de catálogo/histórico do Louvores.
const LO_REVISOR_HTML_FILE_ID = '1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4';
const LO_REVISOR_FOLDER_ID = '1jnhqtPLiX9Xk3sQ42Ai80hTrLi6lfhOJ';
const LO_REVISOR_DATA_NAME = 'revisoes-coletanea-2027-oficial.json';
const LO_REVISOR_BACKUP_FOLDER = 'Backups — Revisor de Letras 2027';
const LO_REVISOR_MAX_BYTES = 4500000;
const LO_REVISOR_BACKUP_EVERY = 20;
const LO_REVISOR_BACKUP_INTERVAL_MS = 30 * 60 * 1000;

function loRevisorFolder_() {
  return DriveApp.getFolderById(LO_REVISOR_FOLDER_ID);
}
function loRevisorFindDataFile_() {
  const files = loRevisorFolder_().getFilesByName(LO_REVISOR_DATA_NAME);
  if (!files.hasNext()) {
    throw new Error('JSON oficial do Revisor não encontrado. Nada foi criado ou sobrescrito.');
  }
  const file = files.next();
  if (files.hasNext()) {
    throw new Error('Há mais de um JSON oficial do Revisor com o mesmo nome. Resolva a duplicidade antes de gravar.');
  }
  return file;
}
function loRevisorRead_() {
  loTestingGuard_();
  const file = loRevisorFindDataFile_();
  const raw = file.getBlob().getDataAsString('UTF-8');
  const data = JSON.parse(raw);
  if (!data || data.formato !== 'revisor-letras-2027-v1' ||
      !Number.isInteger(data.version) || data.version < 0 ||
      !data.revisoes || typeof data.revisoes !== 'object' ||
      Array.isArray(data.revisoes)) {
    throw new Error('JSON oficial do Revisor inválido. Não grave até verificar o backup.');
  }
  return {file:file, raw:raw, data:data};
}
function getRevisions() {
  const read = loRevisorRead_();
  return {
    version:read.data.version,
    updatedAt:read.data.updatedAt || null,
    revisoes:read.data.revisoes
  };
}
function loRevisorBackupFolder_() {
  const folders = loRevisorFolder_().getFoldersByName(LO_REVISOR_BACKUP_FOLDER);
  if (folders.hasNext()) return folders.next();
  return loRevisorFolder_().createFolder(LO_REVISOR_BACKUP_FOLDER);
}
function loRevisorSnapshot_(raw, tag, version) {
  const date = Utilities.formatDate(new Date(), LO_TZ, 'yyyyMMdd-HHmmss');
  const name = 'revisoes-' + date + '-v' + version + '-' + tag + '.json';
  loRevisorBackupFolder_().createFile(name, raw, MimeType.PLAIN_TEXT);
}
function saveRevisions(request) {
  loTestingGuard_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) throw new Error('Outra gravação está em andamento. Tente novamente.');
  try {
    if (!request || !Number.isInteger(request.expectedVersion) || request.expectedVersion < 0) {
      throw new Error('Número de versão ausente ou inválido.');
    }
    if (!request.revisoes || typeof request.revisoes !== 'object' || Array.isArray(request.revisoes)) {
      throw new Error('Revisões inválidas.');
    }
    const keys = Object.keys(request.revisoes);
    if (keys.some(k => {
      const validKey = k === '0' || /^[1-9]\d{0,3}$/.test(k);
      return !validKey || Number(k) > 827 || !request.revisoes[k] ||
        typeof request.revisoes[k] !== 'object' || Array.isArray(request.revisoes[k]);
    })) {
      throw new Error('Há um registro de revisão com número ou formato inválido.');
    }
    const rawRevisions = JSON.stringify(request.revisoes);
    if (rawRevisions.length > LO_REVISOR_MAX_BYTES) {
      throw new Error('Dados grandes demais. Exporte um backup antes de prosseguir.');
    }
    const read = loRevisorRead_();
    const previous = read.data;
    if (request.expectedVersion !== previous.version) {
      return {conflict:true, version:previous.version, updatedAt:previous.updatedAt || null};
    }
    const props = PropertiesService.getScriptProperties();
    const saveCountKey = 'LO_REVISOR_SAVE_COUNT_V1';
    const backupAtKey = 'LO_REVISOR_LAST_BACKUP_AT_V1';
    const saves = Number(props.getProperty(saveCountKey) || 0);
    const lastBackup = Number(props.getProperty(backupAtKey) || 0);
    const now = Date.now();
    const oldKeys = Object.keys(previous.revisoes || {});
    const removed = oldKeys.filter(k => !(k in request.revisoes)).length;
    const veryLargeChange = removed > 0 ||
      (oldKeys.length > 0 && rawRevisions.length < JSON.stringify(previous.revisoes).length * 0.7);
    const periodic = now - lastBackup > LO_REVISOR_BACKUP_INTERVAL_MS ||
      saves % LO_REVISOR_BACKUP_EVERY === 0;
    if (previous.version > 0 && (veryLargeChange || periodic)) {
      loRevisorSnapshot_(read.raw, veryLargeChange ? 'antes-mudanca-grande' : 'periodico', previous.version);
      props.setProperty(backupAtKey, String(now));
    }
    const next = {
      formato:'revisor-letras-2027-v1',
      version:previous.version + 1,
      updatedAt:new Date().toISOString(),
      revisoes:request.revisoes
    };
    read.file.setContent(JSON.stringify(next, null, 2));
    props.setProperty(saveCountKey, String(saves + 1));
    return {version:next.version, updatedAt:next.updatedAt, conflict:false};
  } finally {
    lock.releaseLock();
  }
}
function backupNow() {
  loTestingGuard_();
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const read = loRevisorRead_();
    loRevisorSnapshot_(read.raw, 'manual', read.data.version);
    return {ok:true, version:read.data.version};
  } finally {
    lock.releaseLock();
  }
}
