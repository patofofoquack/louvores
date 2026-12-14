/**
 * Pré-publicação do frontend Louvores Testing.
 * Falha fechada se o HTML incorpora URLs de Apps Script, IDs de serviços,
 * ou configuração que poderia apontar ao ambiente Stable.
 *
 * Não inspeciona o ambiente da igreja nem publica arquivos.
 */
export const HOSTS_BACKEND_BLOQUEADOS = Object.freeze([
  'script.google.com',
  'script.googleusercontent.com'
]);
const BACKEND_EMBUTIDO=/https?:\\?\/\\?\/(?:script\.google\.com|script\.googleusercontent\.com)(?:[/:?\\]|$)/i;
const REFERENCIA_BACKEND=/(?:\b(?:API_URL|BASE_URL|SCRIPT_URL|BACKEND_URL|WEBAPP_URL|ENDPOINT)\b\s*[:=]\s*['"`]?\s*https?:)/i;
export function auditarHtmlTesting(html) {
  if (typeof html !== 'string' || !/<html[\s>]/i.test(html) || !/<\/html\s*>/i.test(html)) {
    return { seguro:false,erros:['HTML Testing ausente ou inválido'] };
  }
  const erros=[];
  if (BACKEND_EMBUTIDO.test(html)) erros.push('HTML contém endereço absoluto de Apps Script; bloqueado até configuração isolada validada');
  if (REFERENCIA_BACKEND.test(html)) erros.push('HTML contém configuração de backend absoluta; revisar antes da publicação');
  if (/<form[^>]+action\s*=\s*['"]?https?:/i.test(html)) erros.push('Formulário envia dados para endereço externo');
  return {seguro:erros.length===0,erros};
}
export function exigirHtmlTestingSeguro(html) {
  const relatorio=auditarHtmlTesting(html);
  if (!relatorio.seguro) throw new Error(relatorio.erros.join('; '));
  return html;
}
