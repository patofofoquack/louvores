## Estado atual — 15/12/2026: associações concluídas

As associações entre a Coletânea 2027 e o catálogo antigo foram encerradas. O JSON oficial contém **732 registros**, sendo **710 vínculos confirmados** e **22 marcados como sem correspondência**. Esses 22 também são resultados concluídos, não uma fila pendente.

O editor de correspondências, as sugestões e o filtro de associações foram removidos do Revisor. Os vínculos já salvos no JSON foram preservados sem alterações; a numeração antiga continua aparecendo apenas como referência de leitura na lista. Não retomar o trabalho de associação nem reintroduzir os controles sem solicitação expressa.

O Revisor volta a ter como foco a **revisão das letras**. Cifras permanecem como etapa futura.

---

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
- **Publicado no arquivo HTML oficial do Drive em 14/12/2026 às 02:32 UTC**, mantendo o mesmo ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`. A substituição foi verificada por leitura do arquivo e sintaxe JavaScript. Ainda não há teste de ponta a ponta no navegador; a versão de GitHub continua como fonte de desenvolvimento.
- Comparar o `catalogo.json` versionado com o catálogo que o site de produção usa antes de publicar.
- Testar de ponta a ponta no navegador: pesquisa, clique, ×, sem correspondência, persistência, filtros, associações pré-existentes, sugestões duplicadas e Avulsos.
- Publicação HTML no Drive realizada e confirmada sem substituir o JSON de revisões. Backup do HTML anterior: ID `1ne5MlIGHJSph8wrxTdRA45Yj0OskZVgC`. Transferência via documento temporário e exportação `text/plain` (normalização CRLF e BOM, sintaxe JS validada). O documento temporário foi enviado à lixeira.
- Testing local deve continuar separado dos dados da igreja; preparar servidor/atualizador e testar com dados simulados.

## Arquivo
`testing/revisor-correspondencias.html` (branch `testing`).

O sistema oficial permanece intacto até validação e promoção expressa.
