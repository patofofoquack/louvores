## Atualização — contracapa incluída no Revisor (15/12/2026)

> **Continuidade da revisão das letras — 15/12/2026:** após a inclusão da contracapa CC (733 registros), foram trabalhadas as faixas CC–075 e 076–150 no **Revisor do Drive**. A estrutura deve ser conferida com o OCR já armazenado no HTML; as palavras cantadas, com o PPTX oficial. As revisões confirmadas podem receber correções expressamente solicitadas sem perder a confirmação. Os títulos divinos seguem capitalização contextual (`Deus`, `Senhor`, `Jesus`, `Cristo`, `Rei`, `Filho`, `Espírito Santo` etc.; `deuses` minúsculo). BIS/H/M/T e extensão de Nx continuam revisão musical separada. Ver [checklist operacional e catálogo de comandos](REVISOR-LETRAS-2027.md). Nenhum deploy do app está implícito nesta atualização documental.


O Revisor de Letras passou a incluir **AQUILO QUE FUI NÃO SOU MAIS** como registro especial **CC** (contracapa), além dos 732 hinos numerados: agora são **733 registros da Coletânea 2027**. A transcrição foi feita diretamente do PowerPoint oficial, não do OCR do PDF.

Sequência aplicada conforme a projeção: **estrofe 1 → coro → estrofe 2 → estrofe 3**. Os coros repetidos nos slides posteriores foram ignorados. A apresentação usa o código interno 00; a interface do Revisor exibe CC e o coloca antes do nº 001. O tom não foi preenchido a partir do PDF, pois esta inclusão foi baseada no texto do PPTX.

As 732 entradas numeradas e suas revisões anteriores foram preservadas. O JSON oficial passou para a versão 71. Backups anteriores à alteração: BACKUP antes da remoção de associações - Revisor 2027 - 15-12-2026 e BACKUP antes da inclusão da contracapa CC - Revisões 2027 - 15-12-2026.

---

# Migração da Coletânea 2027 — decisões e situação (14/12/2026)

## Numeração da edição 2027
O responsável conferiu a fonte original e confirmou que **as lacunas na numeração são intencionais**. Não são, por si só, erro de extração de PDF/PPTX e **não devem ser preenchidas automaticamente**, tampouco exigem renumerar os louvores existentes. Manter os números oficiais como impressos.

## Regras de categorias (sem CIA, que terá sua edição futura)
- **Coletânea**: todos os hinos da edição oficial 2027, identificados no aplicativo somente pelo **número novo** (sem rótulo «Coletânea»). Inclui os antigos numerados, os que eram avulsos e os que não têm equivalente anterior.
- **Avulsos**: os que já eram avulsos e não entraram na Coletânea 2027. Continuam avulsos.
- **Excluídos**: os que eram numerados na Coletânea antiga e não entraram na edição 2027. Não apagar esses louvores; continuam acessíveis, pesquisáveis pelo nome e selecionáveis. O número antigo não participa da pesquisa por número.

### Apresentação em listas
Preservar layout de duas colunas: identificador na esquerda, título na direita. Para excluídos, mostrar `EXCLUÍDO` à esquerda e **embaixo** `(número antigo)`, sem mudar a posição do título. Na pesquisa, números antigos não devem causar resultados; números novos continuam pesquisáveis.

## Associações e precedência
As associações confirmadas manualmente pelo usuário têm precedência sobre sugestões/correções da assistente e não devem ser substituídas silenciosamente. Caso de prioridade invertida foi exceção única expressamente solicitada. Uma eventual migração só será aplicada após validação do conjunto mais recente de revisões.

Em 14/12/2026, o JSON oficial da revisão foi identificado como versão 70, com 710 associações confirmadas e 22 registros sem correspondência antiga, totalizando 732 hinos da edição 2027 (apesar de a numeração chegar até 827, devido às lacunas propositais). Os números de migração então apurados foram: 668 Coletânea antiga → Coletânea 2027, 42 Avulsos → Coletânea 2027, 438 Avulsos mantidos, 127 antigos numerados → Excluídos e 22 hinos sem correspondência antiga → Coletânea 2027. **Estas contagens são fotografia da versão 70, não uma contagem permanentemente fixada.** Excluir CIA dos totais por enquanto.

## Estado e próximo passo
Associação concluída para os registros presentes; auditoria textual das letras é trabalho distinto. A confirmação das lacunas intencionais encerra a suspeita geral de falha na extração por números ausentes. Aguardar definição da próxima etapa pelo usuário; **não reclassificar ou alterar os arquivos de dados sem necessidade**.

## Implementação inicial em ambiente de testes — 14/12/2026
A planilha de produção **não foi alterada**. Foi criada cópia independente da planilha histórica: https://docs.google.com/spreadsheets/d/1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY/edit

Nesta cópia, mantiveram-se as abas históricas existentes e foi criada a aba **Catálogo unificado**, com **1.297 registros**, preservando IDs antigos e mantendo colunas distintas para categoria/número/nome antigos e categoria/número/nome da edição 2027. Contagens validadas: 732 Coletânea, 438 Avulsos, 127 Excluídos; os 22 sem correspondência antiga possuem IDs técnicos provisórios `n2027:NNN`.

**Contracapa corrigida pelo usuário:** o item `l:r4Dww2G6xy`, «AQUILO QUE FUI NÃO SOU MAIS», é **CC (contracapa) tanto na Coletânea antiga quanto na Coletânea 2027**. O Revisor contém 732 hinos *numerados* e não inclui essa entrada sem número arábico; ela não deve ser considerada excluída. Na planilha de testes: `numero_antigo=CC`, `numero_2027=CC`, `categoria_antiga=Coletânea`, `categoria_2027=Coletânea`, `identificador_2027=CC`. Confirmação expressa do usuário.

**Limite desta etapa:** a planilha está preparada, mas o PWA e o Apps Script ainda precisam de cópias/configuração de testes que apontem exclusivamente para essa planilha; não usar o aplicativo de produção como cliente de teste e não alterar o endpoint de produção.

## Correção após conferência da contracapa
A contagem da planilha unificada passou a ser **733 na Coletânea 2027** (=732 hinos numerados + 1 contracapa CC), **438 Avulsos** e **126 Excluídos**; total permanece **1.297**. A categoria Coletânea antiga → Coletânea 2027 aumenta de 668 para 669. Os números anteriores (732/127) referem-se à auditoria anterior à inclusão de CC, não ao estado atual da planilha. A edição antiga conserva CC como identificador válido, e CC não deve se confundir com hinos numerados na pesquisa.
