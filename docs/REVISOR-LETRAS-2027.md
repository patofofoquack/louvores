# Revisor de Letras — Coletânea 2027

> Atualização de continuidade: 15/12/2026 (horário de Brasília). Documentação, **não** implantação. Esta página descreve decisões do responsável e pontos a validar, não constitui prova de que todos os controles foram testados no navegador publicado.

## Fontes canônicas e limites

- **HTML do Revisor** no Google Drive: `revisor_letras_coletanea_2027.html`, ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`.
- **Estado de revisão oficial** no Google Drive: `revisoes-coletanea-2027-oficial.json`, ID `1FD8j8pStvkSFArrTobjFBSuVvor_1Cwe`.
- **Texto cantado**: `Coletânea - Edição 2027 Projeção Oficial.pptx`; por estar em caixa alta, não usar sua capitalização como referência.
- **Estrutura**: OCR original já armazenado no HTML. Não reabrir/comparar cada página do PDF em toda rodada; recorrer ao original apenas se houver dúvida que não possa ser resolvida pelas fontes combinadas e mediante alinhamento.
- Visualizador de teste: implantação Apps Script existente, rota `?app=revisor`. O código da implantação não se confunde com o HTML do Drive.
- Há **733 registros** na edição (contracapa especial `CC` + 732 hinos numerados). Não inventar hinos para lacunas de numeração.

## Estado e alcance conhecido

- Revisão de letras tratada em duas levas: **CC–075** e **076–150**. A segunda foi preparada comparando texto com PPTX, estrutura com OCR, e registrando ambiguidades musicais para intervenção posterior.
- O responsável confirmou manualmente muitas letras. **Confirmação não bloqueia correções expressamente solicitadas**: ao corrigir um texto confirmado, atualizar os campos `letra` e `letraConfirmadaTexto` da mesma revisão e manter `letraConfirmada` e o instante de confirmação.
- Uma normalização de iniciais de nomes divinos foi feita no JSON oficial em dezembro. Para auditoria operacional, comparar **versão e conteúdo efetivamente baixados do Drive**; não confiar só no número de versão dito em conversa.
- Próxima leva **151–225** ainda requer trabalho próprio e conferência. Não considerar BIS, H/M/T e escopo de Nx definitivamente revisados apenas porque a letra está confirmada.

## Checklist obrigatória para cada leva

### 1. Letras e estrutura
- Conferir estrofes, ordem, pontuação, versos ausentes, duplicações, títulos e separação entre estrofes.
- Usar o **OCR do HTML como fonte de estrutura** (estrofes, sequência, separação e quantidade/localização das ocorrências de `Coro`) e o **PPTX oficial como fonte das palavras da letra**. Não reconstruir lacunas incertas por adivinhação.
- **Não copiar a estrutura de slides do PPTX para a letra corrida:** o PowerPoint é uma apresentação e pode repetir o mesmo coro em vários slides por necessidade de projeção. Essas repetições visuais não significam novos coros na estrutura do hino. Registrar o coro conforme a ocorrência indicada pelo OCR; só representar repetição quando a estrutura do OCR indicar. O texto das palavras continua sendo conferido no PPTX.
- **Distinguir bloco de coro de indicação de repetição:** um segundo marcador `Coro` sem um novo bloco de letra é apenas uma instrução para cantar/repetir o coro já apresentado; não criar outro coro nem contar como nova ocorrência estrutural. Só considerar um segundo coro quando o OCR trouxer outro bloco próprio de letra identificado como coro.
- Conservar edições manuais e confirmações; corrigir confirmações quando o responsável pedir.
- **Capitalização religiosa contextual**: `Deus`, `Senhor`, `Jesus`, `Cristo` e títulos usados para Deus/Jesus como `Salvador`, `Redentor`, `Cordeiro`, `Pai`, `Filho`, `Rei`, `Criador`, `Mestre`, `Consolador`, `Altíssimo`, `Onipotente`, `Emanuel`, `Espírito Santo`. Não alterar usos comuns de `rei`, `filho`, `espírito`, etc.; `deuses` permanece minúsculo. Avaliar sentido da frase; o PPTX não decide as maiúsculas.
- **Limite de escopo das correções:** quando o responsável pedir uma correção pontual, alterar somente os hinos/trecho já alcançados na leva em andamento. Não fazer varredura global nem corrigir antecipadamente hinos de levas futuras. Se a mesma regra ou problema for percebido adiante (por exemplo, capitalização da primeira palavra após `Final:`), registrar como item de checklist e verificar quando cada hino entrar na etapa correspondente. Itens fora do intervalo atual ficam anotados como pendência, sem edição antecipada. Em 15/12, o trabalho documentado chegou a 150; portanto, achados em 381, 388 e 661 devem aguardar a respectiva leva.

### 2. Comandos e marcadores musicais
- **Separar os tipos**: (a) comandos *entre estrofes*; (b) marcações dependentes *dos versos*. O catálogo deve alimentar **inserção e edição pelo lápis**, e permitir exclusão pelo X.
- Comandos estruturais conhecidos: `Coro` (negrito), `Coro (bis)`, **`Coro (bis no final)`**, `Coro (Nx)` com número editável, `instrumentos`, `Final:`, `Repetir o hino/louvor/coro`, `Repetir a Nª/última estrofe`. Usar negrito e itálico nas instruções, exceto `Coro` e suas variantes, conforme regra visual combinada.
- **Generalizar números e ordinais**, por exemplo `Coro (Nx)`, `Repetir a Nª estrofe Nx`, em vez de criar menus duplicados `2x`, `3x`, `4x` e assim por diante.
- Ao encontrar **comando novo**, registrar grafia fiel à fonte, semântica e categoria; incorporá-lo ao catálogo compartilhado (inserção + lápis). Não assumir que uma forma escrita diferente equivale a outra sem verificar.
- BIS isolados, `(bis)`, `(bis no final)`, Nx no verso e indicadores `(H)/(M)/(T)` ou `[H]/[M]/[T]` são marcações relacionadas às linhas. Separar do texto cantado, preservando localização e referência para conferência posterior.
- **Final único por louvor:** só um início de seção `Final:`. Ao inserir, selecionar o **primeiro verso cantado** do Final; daí até o último verso todo o trecho mantém a indentação lateral, mesmo atravessando linhas em branco. Se já houver Final, oferecer movê-lo (não duplicar); o lápis e o × continuam disponíveis, sem apagar palavras cantadas.
- **Inicial da letra do Final:** a primeira palavra cantada após `Final:` começa com maiúscula, tanto na mesma linha quanto na linha seguinte. **Não** transformar automaticamente todas as linhas do Final em inícios de frase: preservar continuidade gramatical, nomes próprios e marcações. Conferir esse critério progressivamente em cada hino, somente quando sua leva for alcançada. Os casos `381`, `388` e `661` foram identificados fora do alcance documentado até 150 e ficam como pendências para suas respectivas levas; não corrigir antecipadamente.
- **`Final:` é comando; o que vem depois é letra cantada**. Exemplo: `Final: Senhor, (5x)` = rótulo `Final:`, palavra `Senhor,` e marcador separado `(5x)`. Manter `Final:` próximo à primeira palavra (um espaço), com versos seguintes alinhados ao começo da letra.

### 3. Interface e controle de revisão
- No visualizador, cabeçalho → confirmação → letras → ferramentas, sem substituir indiscriminadamente `innerHTML` da área principal.
- Manter dois estados independentes: **letra conferida** e **BIS/H/M/T para revisar**. Não finalizar revisão musical por inferência.
- Controles de edição **✎ à esquerda** e remoção **× à direita**, alinhados e próximos do texto; manter possibilidade de novos tipos no catálogo.
- Respeitar textos originais e não usar alterações cosméticas para alterar tom, decisões BIS, status ou associações de catálogos.


- **UX de avisos/confirmações (15/12/2026):** o responsável rejeita caixas nativas do navegador (`alert`, `confirm`, `prompt`); usar **diálogos internos do Revisor**, consistentes com a interface, para erros de entrada, confirmação de exclusão/movimentação, importação de JSON e comandos livres. No HTML oficial do Drive foi introduzido `revisorDialog` com `uiNotice`, `uiConfirm` e `uiPrompt`, preservando cancelar, teclado, foco e confirmação explícita. Sintaxe JS validada e gravação conferida; interação visual no navegador ainda deve ser testada.


- **Confirmações proporcionais ao risco (15/12/2026):** não pedir confirmação para ações simples e reversíveis, como adicionar/remover marcador ou `Final:` e mover o início do Final; executar imediatamente e manter a letra cantada. Reservar diálogos de confirmação para operações com impacto significativo, especialmente apagar todas as revisões, substituição/importação massiva ou perda irreversível de dados. Preferir feedback discreto dentro da interface, sem janelas interrompendo o fluxo.

## Segurança operacional e verificação

1. Fazer backup **do HTML e/ou do JSON que será alterado**, antes da escrita.
2. Ler novamente o arquivo oficial imediatamente antes da atualização; não sobrescrever modificações concorrentes. Em especial, preferir alteração pontual e verificar diferenças relevantes.
3. Para texto confirmado, sincronizar `letra` + `letraConfirmadaTexto` e preservar `letraConfirmada`, `letraConfirmadaEm` e outras decisões.
4. Validar sintaxe JavaScript após mexer no HTML, confirmar hash/conteúdo baixado após gravação e **testar visualmente** inserção, edição, remoção e sincronização antes de declarar tudo funcional.
5. **Não** alterar `main`, `Code.gs`, Apps Script Live, planilhas de culto ou catálogo de produção só para corrigir texto do Revisor. O Revisor é um artefato paralelo no Drive e esta documentação não o implanta.
6. Mudanças do GitHub `testing` são documentação/preparação; não significam publicação em Live.

## Pendências a preservar

- Reauditoria estrutural do snapshot v273 concluída **somente no intervalo já trabalhado (CC–150)**: seis hinos com blocos de coro duplicados confirmados (`097`, `112`, `115`, `117`, `135`, `144`), totalizando oito blocos de letra a retirar. Um patch parcial foi preparado; a aplicação ao JSON oficial continua pendente de leitura/escrita ao vivo no Drive. Não antecipar a auditoria para hinos das próximas levas.
- Conferência humana do alcance dos BIS, Nx e divisão de vozes; ambiguidades dos hinos 128 e 141 sinalizadas na revisão anterior.
- Confirmar no navegador publicado o catálogo de comandos (inclusive `Coro (Nx)`, `Coro (bis no final)`) e o alinhamento do texto após `Final:`.
- Confirmar comportamento de cache/sincronização quando atualização externa do JSON modifica letra já confirmada.
- **Auditoria estrutural de coros CC–150 — reauditoria corrigida (15/12/2026):** conferi o texto OCR extraído das páginas 24, 27, 28, 29, 31, 33 e 34 contra o snapshot de trabalho v273. **Blocos de letra duplicados confirmados:** `097`, `112`, `115`, `117`, `135` e `144` — oito blocos duplicados no total. **Falso positivo:** `128` tem um único bloco cantado de coro; o marcador posterior `Coro (2x)`, sem nova letra, é apenas instrução de repetição, não um segundo bloco. `017` e `133` seguem a mesma regra: um bloco de coro e um marcador posterior sem nova letra não formam dois coros estruturais. Rótulos a preservar/ajustar no bloco único conforme OCR: `115` → `Coro (bis no final)`; `117` → `Coro`; `135` → `Coro (2x no final)`; `097` e `112` mantêm `Coro` simples. Em `144`, o marcador existente `Coro (2x)` foi mantido como instrução, não como segundo bloco; o texto do Final ainda exige conferência com o PPTX, pois o OCR traz uma linha antes de “Posso então dizer” que não consta no texto atual. **Patch parcial preparado sobre v273, mas não aplicado ao JSON oficial:** não há leitura/escrita ao vivo no Drive neste ambiente. Não importar o patch parcial como JSON completo nem substituir o oficial pelo snapshot v273; quando a conexão estiver disponível, reler o arquivo atual e mesclar apenas os campos corrigidos.
- Trabalhar 151–225 em nova leva, após comparar as fontes e preservar os registros existentes.
