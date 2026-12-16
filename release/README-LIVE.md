# Louvores — pacote de promoção para Live (15/12/2026)

> **Separação de escopo — 15/12/2026:** o Revisor de Letras 2027 usa HTML e JSON próprios no Google Drive e possui checklist em [docs/REVISOR-LETRAS-2027.md](../docs/REVISOR-LETRAS-2027.md). Alterar o JSON de revisões (inclusive letras confirmadas, quando autorizado) não autoriza atualizar este backend Live, a planilha de cultos ou a branch `main`. Conferir o arquivo efetivamente servido e a sincronização antes de anunciar atualização visível ao usuário. Esta nota documental não altera o estado de implantação relatado abaixo.


## Nota de situação — 15/12/2026, após publicação e ajustes

**O status “não implantado” do início deste arquivo é histórico da preparação**, não se aplica ao frontend atual. O PR #1 foi mesclado na `main` (`a4d8813`) e vários ajustes posteriores de interface também foram publicados no GitHub. O responsável informou ter publicado o backend Live original dessa rodada; **a atualização posterior do backend de migração automática ainda não foi confirmada como implantada**.

- Frontend Live verificado no GitHub até `bda55bd`: mensagens públicas sem menção a administrador (“Aguarde autorização”), aperfeiçoamentos visuais das setas/abas e cartão branco ampliado para “Aguardando repertório” e “Culto encerrado”.
- Decisão final de migração: aparelhos com perfil previamente salvo escolhem **apenas nome** e mantêm seu perfil automaticamente; aparelhos novos escolhem nome e perfil, aguardando autorização. Frontend correspondente está na `main`; backend ajustado em `testing/release/Code-LIVE-PREPARADO.gs` (`95351d7`) **aguarda substituição e nova versão da implantação Apps Script Live**. As antigas propriedades `LOUV_LIVE_LEGACY_MIGRATION_UNTIL` e `LOUV_LIVE_LEGACY_DEVICE_IDS_V1` não são exigidas por esta versão preparada.
- CI: `95351d7` disparou falha de asserção desatualizada; `09062f7` corrigiu o teste e o workflow correspondente passou. **CI não substitui teste em navegador com backend Live.**
- Próxima checagem manual: cadastro dos familiares (distinguindo perfis preexistentes), depois repertório durante culto, histórico, sincronização e permissões. A versão 13 do Apps Script permanece a referência relatada de rollback; limpeza anual segue desligada. Não reescrever histórico nem acessar dados Live apenas para atualizar documentação.



**Situação:** artefatos Live preparados na branch `testing`, ainda **NÃO implantados**. Nada foi alterado em `main`, no Apps Script Live ou nos dados da planilha oficial.

## Artefatos preparados

| Arquivo | Uso na publicação | Estado |
| --- | --- | --- |
| [`Code-LIVE-PREPARADO.gs`](Code-LIVE-PREPARADO.gs) | Substitui o backend, **depois de comparar com o Code.gs Live instalado**; estritamente vinculado ao ID do Apps Script Live e à planilha Live | Sintaxe validada, implantação real pendente |
| [`index-LIVE-PREPARADO.html`](index-LIVE-PREPARADO.html) | Copiar para `main/index.html` depois de implantar backend e testar endpoints | Sintaxe validada, não publicado |
| [`sw-LIVE-PREPARADO.js`](sw-LIVE-PREPARADO.js) | Copiar para `main/sw.js`; novo cache contempla catálogo 2027 | Sintaxe validada, não publicado |
| [`testing/catalogo-unificado-2027.json`](../testing/catalogo-unificado-2027.json) | Copiar inalterado para `main/catalogo-unificado-2027.json` junto com o HTML e SW | Catálogo existente, não publicado na raiz main |

A interface preparada mantém o endereço de API Live atual (`AKfycbz3zHDc2w_2ty5_KxnR4sLt7CyiIoRYl8_dfChsSJNcesUepkiJ8IGI88sJDv3ilU92`), altera a URL do catálogo 2027 para arquivo da própria PWA, registra service worker e deixa controles de laboratório invisíveis. **As funções internas de simulação ainda estão presentes por compatibilidade com a inicialização; isso é dívida técnica, não limpeza definitiva.** Não dizer que foram removidas.

O backend preparado é derivado da versão Testing consolidada, mas:
- valida estritamente o ID do projeto Live e abre **somente** a planilha Live;
- tem chaves de propriedades de produção com prefixo `LOUV_LIVE_`;
- não permite que o navegador, sozinho, valide uma migração legada;
- mantém a limpeza automática desabilitada;
- **não carrega HTML de teste do Drive** ao abrir o Apps Script sem `action`; a interface pública fica no GitHub Pages.

## Lote de GitHub pronto, sem publicação

Foi criada a branch **`release-live-2027`**, baseada diretamente no último commit da `main`, com **exatamente três mudanças**: `index.html`, `sw.js` e `catalogo-unificado-2027.json`. Commit candidato: **`7bb0c85b39ea2975b965f736382f0110e1b381f5`**. A comparação `main...release-live-2027` retorna 1 commit à frente e nenhum atrás. O rollback da versão anterior da PWA continua ancorado em `5853f506`.

Criado também o **[PR #1 em modo rascunho](https://github.com/patofofoquack/louvores/pull/1)** com exatamente esse commit e esses três arquivos, para revisão sem atualização do site.\n\n**A branch `main` não foi alterada.** Depois de confirmar a implantação do backend Live e os requisitos de cadastro administrativo, a promoção deste commit pode ser feita por atualização `fast-forward` do ref `main`, desde que o `main` continue no commit-base esperado. Não confundir branch pronta com site público atualizado.

## Publicação do frontend — 15/12/2026

**Executada mediante autorização do responsável, após ele informar que publicou o backend Live.** PR #1 mesclado na `main` em commit `a4d88131e7c53224aefafe30083914dae240757c`. Conferimos via GitHub que a main contém exatamente os três arquivos previstos: `index.html`, `sw.js` e `catalogo-unificado-2027.json`, sem alterar os dados do Sheets. O commit anterior `5853f506539be4bfe49fcd973faab4b4d7c4f932` segue como referência para reverter o frontend.

**Limitação:** publicação do backend Live foi relatada pelo responsável, não conferida pela API; acessos ao endpoint do Apps Script falharam nas ferramentas de leitura. GitHub confirma os arquivos na main, mas não prova a distribuição atual do GitHub Pages, nem a integração da API ou a visualização no navegador. Fazer teste de leitura (histórico/catálogo), login como administrador e cadastro de membro, antes do primeiro uso real.

## Código Live recebido — implantação versão 13

Em 15/12/2026, o responsável informou que a **implantação Live atual é a versão 13** e forneceu a cópia de seu `Code.gs` (323 linhas; recebido como anexo na conversa). **Ainda não foi comprovado pelo endpoint/API que v13 é a versão associada à implantação Live existente**; confirmar no painel antes de publicar. Preservar a versão 13 como alvo inicial de rollback.

A leitura do código enviado revela diferenças funcionais importantes em relação ao backend Live preparado:
- V13 usa `SpreadsheetApp.getActiveSpreadsheet()` nas rotas de planilha. A versão preparada usa `SpreadsheetApp.openById(...)` com guarda estrita do ID e do script Live; o script Live pode ser vinculado à planilha, portanto confirmar o contexto da implantação.
- V13 não tem sistema de cadastros individuais, aprovação de aparelhos e permissões por perfil. A versão preparada introduz `Registros`, propriedades administrativas e novo protocolo de chamadas; **precisa de provisionamento de propriedades e teste com contas reais**.
- O cabeçalho da aba `Cultos` na v13 abrange nove colunas; a versão preparada utiliza também `catalogo_edicao` e `montado_por`. A função de garantia de cabeçalhos só preenche colunas vazias; dados existentes não devem ser sobrescritos.
- V13 permite limpeza anual por `instalarLimpezaAnual()`; a versão preparada bloqueia sua execução. **Checar gatilhos preexistentes do projeto Live** antes de migrar: gatilhos configurados anteriormente não são removidos pela troca do arquivo.
- A v13 usa `LOUVORES_PIN` para ações específicas, enquanto a nova versão exige cadastro e autorização pessoal conforme o perfil. Verificar continuidade de salvos antigos e autorização de novos dispositivos.
- O código v13 responde `historico` e `catalogo_manual` no GET; as duas rotas foram mantidas na versão preparada.
- A versão 13 tem 323 linhas e integra o repertório/edição do catálogo, o após a Palavra, encerramento/cancelamento e checagem de versão do culto.

**Status da análise:** anexo fornecido e diferenças principais identificadas; ainda não foi aplicado ao Live. Antes de atualizar o script, registrar o número **13** no painel de implantações e confirmar que o ID mostrado é o endpoint Live. A cópia recebida deve ser guardada como backup antes de qualquer substituição.

## Pré-publicação obrigatória (curta)

1. **Backup já criado:** [planilha Live de 15/12/2026](https://docs.google.com/spreadsheets/d/1KHmhttDrfrIV-hiylPqEf_h3D7VRpTQ7ukIm32e4tm8/edit). Contagem/primeiro e último ID da aba Cultos conferidos (26 registros). A versão original do site está no commit `5853f506539be4bfe49fcd973faab4b4d7c4f932` da main.
2. **Única lacuna crítica:** obter uma cópia segura do `Code.gs` **realmente instalado no Apps Script Live** e anotar a versão atual da implantação. Ainda não temos acesso de leitura ao projeto Apps Script Live via conector. Não substituir sem comparar, pois pode haver mudanças desde a base de 14/12.
3. Conferir propriedades do **script Live**, sem trazer senhas de Testing: `LOUV_LIVE_ADMIN_SECRET` (segredo novo, mínimo 20 caracteres), `LOUV_LIVE_ADMIN_NAME`, `LOUVORES_PIN` (mínimo 12 caracteres) e, se usado, `LOUV_LIVE_ADMIN_DEVICES_V1` com até dois aparelhos. **Nunca publicar as senhas, IDs de sessão ou tokens no GitHub.** Padrões do perfil no servidor usam `LOUV_LIVE_ROLE_DEFAULTS_V2`. Deixar `LOUV_LIVE_LEGACY_MIGRATION_UNTIL` AUSENTE inicialmente; eventual migração automática só se houver lista confiável `LOUV_LIVE_LEGACY_DEVICE_IDS_V1`. Aparelhos que usavam o Live antigo podem precisar de **aprovação inicial do administrador/senha da igreja**; o ID antigo do navegador, sozinho, não garante autorização.
4. Substituir o backend **só no Apps Script Live**, executar `verificarLive()` (leitura) e atualizar **a implantação existente** para nova versão. Verificar o endpoint Live atual com `?action=historico` e `?action=catalogo_manual` antes de mudar a interface.
5. Publicar **na mesma alteração** `index.html`, `sw.js` e `catalogo-unificado-2027.json` para a raiz `main`. **Não copiar** a planilha Testing, seus registros, e nem `Code-TESTING-COMPLETO.gs` diretamente. Confirmar o HTML público, catálogo, dados históricos e uma gravação controlada em conta autorizada.
6. Se houver falha, restaurar o GitHub anterior e apontar a implantação Apps Script para a versão anotada; seguir [rollback de um comando](../rollback/README.md) somente depois que `prepare`/`check` forem armados com autenticação real. A planilha é preservada.

## Limites verificáveis

- Os testes automáticos `node --test release/release-preflight.test.mjs` validam sintaxe JavaScript e invariantes estáticas, não navegação em celulares, Google Sheets nem funcionamento real do Apps Script.
- O backend ainda não foi comparado ao `Code.gs` Live implantado. O teste isolado do Testing **não prova compatibilidade** com dados reais de todos os perfis.
- PWA estática não consegue trocar a implantação do Apps Script sozinha. Não publicar a interface nova antes de atualizar e conferir o backend.
- Reversão do aplicativo não deve sobrescrever a planilha oficial: novos cultos precisam sobreviver.

## Status de edição

Última preparação: 15/12/2026. Branch `testing`. Sem Live deploy.
