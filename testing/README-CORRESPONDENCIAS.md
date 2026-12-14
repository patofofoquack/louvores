# Testing — correspondências entre coletâneas

Atualizado em 2026-12-13.

## Implementado
- Revisor baseado na versão oficial do HTML, com a seção antiga de associação substituída pelo seletor compacto "Correspondência no catálogo antigo".
- Dados de pesquisa derivados de `catalogo.json` da branch `main` (Coletânea antiga e Avulsos; 1.275 registros).
- A correspondência sugerida aparece como louvor selecionado com botão ×; o × libera pesquisa; quem não tem correspondência pode marcar "Sem correspondência".
- As **possibilidades encontradas** permanecem visíveis como botões compactos, inclusive quando já existe uma seleção. Os resultados reservados a outro louvor não aparecem. Selecionar uma sugestão vincula diretamente ao registro antigo.
- Eliminados os controles de categoria, número antigo e título digitável; pesquisa aparece quando não há seleção e só exibe resultados após digitar.
- Pesquisa pelo número antigo ou nome, sem exibir candidatos já associados a outro registro.
- Gravação da referência pelo `key` original do catálogo antigo, preservando número, título e categoria.
- Uma associação confirmada prevalece sobre sugestões; segunda validação ao selecionar evita duplicações.
- Integração à estrutura existente de `edits[n].catalogoAntigo`, `persist()` e interface do Revisor.

## Limites / próximos passos
- **Não é o HTML oficial do Drive:** esta é uma versão de teste no GitHub; sincronização com Apps Script só funciona no contexto original em que `google.script.run` está disponível. Abrir HTML cru funciona em modo local.
- Comparar o `catalogo.json` versionado com o catálogo que o site de produção usa antes de publicar.
- Testar de ponta a ponta no navegador: pesquisa, clique, ×, sem correspondência, persistência, filtros, associações pré-existentes, sugestões duplicadas e Avulsos.
- Providenciar entrega em arquivo HTML / implantação no Drive por um mecanismo de transferência que preserve o conteúdo e o ID da versão oficial; não sobrescrever as revisões JSON.
- Testing local deve continuar separado dos dados da igreja; preparar servidor/atualizador e testar com dados simulados.

## Arquivo
`testing/revisor-correspondencias.html` (branch `testing`).

O sistema oficial permanece intacto até validação e promoção expressa.
