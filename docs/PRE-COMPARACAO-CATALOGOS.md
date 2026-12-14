# Pré-comparação das coletâneas — 13/12/2026

## Fontes efetivamente lidas
- Catálogo antigo: `catalogo.json` da branch `main` deste repositório, categoria Coletânea com ID numérico (794 registros). Há ainda um item não numerado nessa categoria, não incluído na comparação.
- Catálogo novo: `revisor_letras_coletanea_2027.html` no Drive (732 registros), com eventuais títulos mais recentes sobrepostos a partir de `revisoes-coletanea-2027-oficial.json` v13.
- Planilha `Louvores - Histórico`, aba `Catálogo manual`: somente cabeçalho no intervalo inspecionado. Não é uma segunda lista completa de títulos; o catálogo estático GitHub foi usado como referência antiga.
- Evidências 001–025 do Revisor preservadas na coluna `evidenciaHistorico` das sugestões.

## Resultado da comparação **por títulos**, sem letras
- **345** títulos normalizados idênticos: candidatos objetivos para pré-preenchimento, mas ainda não revisados por pessoa.
- **53** correspondências de alta semelhança, com destaque claro do melhor candidato: revisão rápida.
- **178** correspondências imprecisas/ambíguas: conferência humana necessária.
- **156** sem candidato textual confiável: podem ser novos, renomeados, ou títulos truncados. Não concluir ausência no catálogo antigo sem conferir.
- Total **732**.

Arquivo: `testing/associacoes-sugeridas-2027.json`. Cada item lista número 2027, título, classificação, até três candidatos antigos (número, título, similaridade) e, quando conhecida, evidência histórica. **NENHUM vínculo foi marcado como confirmado**, e nenhuma edição foi aplicada aos dados oficiais.

## Critério usado
- Remover tom entre parênteses no fim de títulos do catálogo antigo; remover acentos e pontuação, artigos e preposições comuns.
- Igualdade de título normalizado = `titulo-exato`.
- Semelhança com margem clara = `provavel`. Não é confirmação; diferenças podem incluir músicas distintas.
- Demais candidatos com texto parcialmente coincidente = `conferir`.
- Sem candidato suficientemente parecido = `sem-candidato-confiavel`.
- A classificação é heurística, voltada à **triagem**. Não conclui ausência ou remoção.

## Próximo passo sugerido
Preparar importação **não destrutiva** das sugestões no Revisor: só preencher campos de associação ainda vazios, com `status: pendente`, sem tocar em letras, tons, bis, comandos e revisões feitas pelo usuário. Não sincronizar/importar sobre revisões que mudaram desde a análise sem antes verificar a versão mais recente.

## Aplicação no Revisor — 14/12/2026
- O usuário pediu explicitamente para **colocar as sugestões no Revisor do Drive, e não deixá-las só no GitHub**.
- Backup do HTML anterior: Drive ID `1sTVsiRRq-sRISJrycJyFC3dMxOCLcQKP`.
- Backup do JSON anterior: Drive ID `1oQZjFH8W_fgEKNxzkZVli6GSpuoiwQeZ`.
- HTML canônico editado **no mesmo ID** `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`: sugestões embutidas para 732 itens, até 3 candidatos por louvor, botão de preenchimento do candidato e filtro de associações estendido para todos, mantendo os registros como pendentes.
- JSON oficial editado **no mesmo ID** `1FD8j8pStvkSFArrTobjFBSuVvor_1Cwe`: versão 13 → 14, 398 campos `catalogoAntigo` preenchidos com `status: pendente` (345 títulos iguais + 53 prováveis). Nenhuma associação confirmada automaticamente. Letras/tom/BIS preservados.
- Outras 178 entradas têm sugestões no HTML para revisão manual; 156 não têm candidato textual confiável (podem apresentar pistas fracas), e não foram marcadas como novas.
- Conferido `Code.gs` do Revisor: `doGet()` lê diretamente `HTML_FILE_ID` do Drive; `getRevisions()` lê JSON pelo nome `revisoes-coletanea-2027-oficial.json` na pasta correspondente. Isso explica por que a edição dos arquivos do Drive atualiza o aplicativo da Web sem alterar o Apps Script manualmente.
- Ambos os arquivos atualizados foram confirmados via API; JSON v14 e 398 associações pendentes foram também validados após download. Foi executada verificação `node --check` do JavaScript do HTML gerado, mas **não** teste visual no navegador nem teste real de salvamento pelo Apps Script.
- Arquivos auxiliares temporários usados na transferência foram enviados à Lixeira após aplicação. Não confundir o GitHub `testing/associacoes-sugeridas-2027.json` (relatório técnico) com a fonte operativa: **a fonte operativa passou a ser o HTML e o JSON do Revisor no Drive**.
- Próximo passo: usuário revisa manualmente vínculos. Antes de futuras escritas, reler dados oficiais, respeitar versão e preservar decisões humanas.
