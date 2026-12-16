# Apps Script: Stable e Testing sem risco para a igreja

> **Segurança da migração Testing — revisão de 15/12/2026:** o teste antigo exigia uma lista de IDs confiáveis que já não existia no backend; não bastava apagá-lo para obter CI verde. A bancada `testing/Code-TESTING-COMPLETO.gs` agora **não aceita o booleano `migracaoLegada` enviado pelo navegador como autorização**. A autoaprovação de cadastro pré-existente em Testing exige um registro anterior ao `LOUV_TESTING_LEGACY_MIGRATION_CUTOFF` e uma janela `LOUV_TESTING_LEGACY_MIGRATION_UNTIL` ativa. Cadastros novos ficam pendentes. O papel aprovado vem do registro anterior no servidor, e não do perfil solicitado durante a migração. Isso é proteção exclusiva da bancada e **não altera** a decisão sobre perfis legados do Live nem prova que o backend Live implantado contenha essas mesmas proteções. Se houver aparelhos antigos com perfil salvo **somente** no navegador, o fluxo Testing agora requer aprovação/senha, evitando autoelevação com uma flag manipulável. Não copiar esse backend para Live sem alinhamento e testes reais.


> **Nota de continuidade — Revisor de Letras (15/12/2026):** consulte [REVISOR-LETRAS-2027.md](REVISOR-LETRAS-2027.md) para os IDs canônicos HTML/JSON, a separação entre revisão de letras e marcações musicais, as regras de nomes divinos e o procedimento de backup/validação. **Editar o JSON do Revisor não exige modificar o `Code.gs` Live**; é preciso, porém, conferir se a aplicação publicada relê o JSON e não restaura dados antigos do armazenamento local. Não confundir atualização no Drive com atualização da implantação. Esta nota é somente documental.


## 15/12/2026 — estado pós-publicação, migração de perfis e pendências reais

**Esta seção é o estado atual; as seções de 13–14/12 abaixo são histórico de preparação.** A publicação do frontend Live na `main` foi executada após o responsável relatar que havia publicado o backend. A versão efetivamente servida pelo Apps Script Live não foi verificada por conector.

1. **Frontend público:** `main/index.html`, `main/sw.js` e `main/catalogo-unificado-2027.json` foram promovidos pelo PR #1 (merge `a4d8813`). Ajustes posteriores no HTML: abas e Voltar, seleção de perfil e setas, textos de autorização impessoais, painel grande de espera/encerramento e fluxo de nome para perfis legados. Última alteração pertinente de frontend nesta etapa: `bda55bd`.
2. **Novo critério de migração decidido expressamente:** um aparelho com `louvores_perfil_v1` pré-existente mantém o perfil ao informar seu nome. O frontend congela a classificação local em `louvores_live_migracao_legada_v1`; a primeira solicitação envia `migracaoLegada=true`. Um aparelho novo entra pendente e exige aprovação individual ou senha da igreja. Nesta escolha o responsável **dispensou** a lista de IDs confiáveis e o prazo de migração. A implementação backend preparada em `testing/release/Code-LIVE-PREPARADO.gs` removeu `LOUV_LIVE_LEGACY_DEVICE_IDS_V1` e `LOUV_LIVE_LEGACY_MIGRATION_UNTIL` como condições para aprovação automática. **Não confundir arquivo no GitHub com backend implantado.**
3. **Etapa manual pendente e crítica:** comparar o script Live implantado com o backend preparado, atualizar o `Code.gs` do **projeto Apps Script Live existente**, executar `verificarLive()`, criar **Nova versão** da implantação `/exec` existente e verificar as rotas e o cadastro real. Não aplicar o código Testing puro; não colocar tokens/senhas no repositório. A liberação de perfis antigos descrita acima **não deve ser dada como ativa até esta publicação**.
4. **Perfis e textos:** Diego permanece **Instrumentista**, com capacidade administrativa adicional invisível aos usuários comuns. Para um cadastro pendente, mostrar apenas **“Aguarde autorização.”** Evitar revelar quem concede a autorização. Administração não é um perfil ocupacional. Membro vê só Histórico/Catálogo; demais papéis seguem as permissões finais acordadas.
5. **Qualidade da versão preparada:** workflow `Testing — regras do catálogo` falhou no commit `95351d7` porque a asserção de migração antiga não correspondia à nova decisão. O teste foi atualizado em `09062f7`, com execução posterior concluída com sucesso. Não houve confirmação independente da integração do Apps Script nem teste em vários dispositivos.
6. **Observação prevista:** registros da mãe e do irmão em aparelhos reais (distinguir quem já tinha perfil anterior de quem não tinha) e uso durante um culto. Monitorar autorização, nome duplicado, montagem, encerramento, após a Palavra, Histórico e sincronização. A limpeza anual continua **desligada**; não editar registros anteriores durante a auditoria.



## Decisão (2026-12-13)

**Dois projetos Apps Script, duas planilhas, um repositório de código.**

Embora o Google permita implantações `/exec` e `/dev` no mesmo projeto, elas não oferecem isolamento completo do projeto (por exemplo, propriedades compartilhadas). A recomendação oficial do `clasp` para dev/staging/prod é usar projetos Apps Script distintos. Por isso, **não** usaremos a implantação de teste do projeto da igreja como nosso backend de desenvolvimento.

| Ambiente | Site | Apps Script | Planilha |
| --- | --- | --- | --- |
| Stable | publicação atual a partir de `main` (confirmar URL e configuração) | projeto atual — ID fornecido pelo usuário termina em `390` | original, histórico real |
| Testing | HTML hospedado no Drive, servido por Apps Script Testing | **cópia independente do Apps Script**, ainda não criada | **cópia independente da planilha**, ainda não criada |

### O que já está preparado
- Branch `testing` criada sem editar a `main`.
- Regras puras de catálogo duplo e testes em `testing/`.
- Workflow GitHub Actions em `.github/workflows/testing-checks.yml`.

### O que não foi feito
- Não foi criado projeto Apps Script de testes nem duplicada a planilha.
- Não foi lido nem alterado o código privado do editor Apps Script.
- Não houve implantação do frontend Testing nem alterações no Apps Script oficial.
- Os testes automatizados de backend ainda não existem, pois seu código atual precisa ser capturado.

## Sequência de implantação, com proteção de dados

1. **Backup verificável:** salvar o código completo atual do Apps Script, conferir a implantação e registrar o ID da planilha original. Copiar a planilha para arquivo de segurança sem editar os dados.
2. Criar, na conta do usuário, uma **cópia do Apps Script** denominada `Louvores — Testing` (quando suportado pelo editor/Drive; senão criar um projeto e colar o código completo).
3. Copiar a planilha da igreja para `Louvores — Testing (dados)`. Essa cópia é apenas para testes e não será sincronizada de volta para a planilha real.
4. Alterar **apenas a configuração da cópia Testing** para apontar à planilha copiada. Auditar quaisquer IDs fixos e chamadas `SpreadsheetApp.getActiveSpreadsheet()`, `openById()`, `PropertiesService`, triggers e URLs externas.
5. Antes de permitir POST ou edições, testar uma leitura e uma gravação fictícia e confirmar no ID da planilha **de testes** que os dados foram gravados lá, e **não** no arquivo original.
6. Implantar o novo projeto Apps Script Testing como Web App e configurar o HTML do Drive Testing e publicar um link separado.
7. Fazer as mudanças no GitHub `testing` e aplicar o HTML no Drive Testing, verificando a publicação no Apps Script de testes. Mudanças no backend são aplicadas apenas ao Apps Script Testing, nunca ao da igreja.
8. Na aprovação da versão final, fazer novo backup e publicar mudanças controladas na implantação Stable, mantendo a URL oficial e os dados da igreja.

## Cuidados

- Nunca colocar ID de planilha privada, dados pessoais, tokens ou cópias do histórico real no repositório **público** GitHub.
- No Apps Script Testing, usar somente dados fictícios ou uma cópia restrita; nunca apontar para a planilha oficial. O maior perigo é um ID fixo remanescente.
- Mesmo em dois projetos, **copiar o código sem revisar as referências não basta**: os dois podem escrever no mesmo Sheet se continuarem usando o mesmo ID.
- A branch `main` é tratada como frontend Stable até conferirmos a configuração exata do GitHub Pages. Não confundir `main` com o código do Apps Script.
- Um novo deploy Testing tem link próprio, e não deve substituir o deploy atual da igreja.

### Passagem de bastão entre Sofias

Objetivo: finalizar associações de títulos no Revisor e, paralelamente, criar bancada independente Testing com perfis pessoais, alternador antiga/2027 e atualização simples. Prioridade imediata: ter um backup verificável do backend original e uma cópia Testing isolada, antes de qualquer mutação de histórico.

Documentação oficial:
- https://developers.google.com/apps-script/concepts/deployments
- https://developers.google.com/apps-script/guides/clasp

## Progresso da nova Sofia — 13/12/2026

- A interface experimental de correspondências foi preparada em `testing/revisor-correspondencias.html`, com catálogo antigo real embutido, seleção compacta, busca, exclusividade 1:1 e "Sem correspondência". **Ainda não foi instalada no Revisor oficial do Drive.**
- O ambiente local mínimo foi implementado em `testing/local-server.py` + `testing/local-dashboard.html` + `testing/iniciar-testing.ps1`. O painel possui botão de atualização que consulta a branch `testing`, instala apenas arquivos permitidos em `.testing-local/workspace`, preservando dados locais.
- Proteção intencional: o `index.html` copiado da Stable não pode ser aberto no servidor local até haver URL do backend Testing verificada. Assim não há risco de operar dados da igreja por engano.
- Testes offline do atualizador escritos em `testing/test_local_server.py`; **ainda não executados nesta sessão**.
- Instruções de instalação e limites em `testing/README-BANCADA-LOCAL.md`.

**Regra de operação do Revisor:** toda alteração destinada ao uso manual deve ser enviada ao arquivo oficial do Drive e verificada; GitHub isolado não conta como atualização publicada. Se o upload in-place não puder ser efetuado, registrar explicitamente como pendente (não dizer para começar a revisão).


## Revisão de arquitetura — 13/12/2026 (decisão mais recente)

**O usuário descartou o servidor local e o botão de atualização.** A abordagem escolhida é semelhante à do Revisor: HTML mantido no Drive e exibido pelo Apps Script, com um endereço dedicado ao Testing. A branch `testing` no GitHub permanece como desenvolvimento/documentação; a `main` permanece Stable.

- O protótipo Python em `testing/local-server.py`, `testing/local-dashboard.html`, `testing/iniciar-testing.ps1` e `testing/test_local_server.py` está **aposentado**, preservado apenas como histórico, não como requisito de execução.
- Novo esqueleto `testing/apps-script-testing.gs`: lê o HTML do arquivo do Drive por ID, valida que o ambiente está configurado como `TESTING` e exige planilha separada. Não possui rotinas de escrita.
- O link de Testing ainda não existe; o Apps Script Testing, a planilha Testing e o arquivo HTML Testing precisam ser criados/configurados.
- **Dependência operacional:** a integração disponível ainda não conseguiu substituir diretamente o HTML oficial do Revisor no Drive. Não marcar publicação como concluída se apenas atualizar o GitHub; verificar a substituição no Drive antes de chamar o usuário para testar.
- Testes prévios à publicação: checagem do backend original e URLs hardcoded; validação de que nenhum request do Testing utiliza o Apps Script ou a planilha oficial; simular registro fictício na planilha Testing; conferir que o Stable permaneceu inalterado.
- O HTML e o Apps Script Testing podem ser atualizados independentemente: o primeiro diretamente no arquivo Drive, o segundo no projeto de testes quando necessário. Não criar mecanismo paralelo de atualização automática.

**Próxima intervenção que depende do usuário:** criar/autorizar o projeto Apps Script de testes e a planilha isolada quando o esqueleto estiver pronto para implantação; fornecer a versão atual do código Apps Script original para compatibilidade, já que acesso ao editor não foi possível.


## Continuidade — 14/12/2026: navegação e perfis (preparação)

- Revisor oficial: par de botões flutuantes **← Voltar** e **Próximo louvor →**, navegação pelo filtro atual e salvamento antes de trocar. Setas esquerda/direita também funcionam fora de campos editáveis e janelas de revisão. Publicação feita no mesmo HTML do Drive, com backup. Isso é melhoria da bancada de revisão e **não é integração de catálogos**.
- Testing: módulo puro `testing/perfis-visualizacao.mjs` e testes `testing/perfis-visualizacao.test.mjs` com os perfis Instrumentista, Projetor, Obreiro e a escolha visual da edição. O módulo **não lê/escreve dados**, **não altera histórico** e **não autoriza operações**: permissões reais continuam responsabilidade do backend de testes.
- Comportamento preparado: todos consultam catálogo/histórico e criam listas antes da Palavra; só Instrumentista edita histórico/catálogo; Obreiro deixa de montar lista e receber notificações depois da Palavra. A escolha da edição não entra no registro de culto. O código é preparatório, não uma implementação final do aplicativo.
- Testes de perfis incluídos no GitHub Actions da branch `testing`; validação do workflow deve ser confirmada antes de tratar a etapa como aprovada.
- **Bloqueio em vigor:** não ativar catálogo unificado/2027 no site da igreja nem migrar históricos enquanto o usuário não tiver concluído todas as associações no Revisor.
- **Dependências para o Testing funcional:** obter cópia auditada do Apps Script original, criar projeto Apps Script Testing independente e planilha de testes, verificar isolamento por IDs e gravação fictícia antes de abrir qualquer escrita. Não há novo endereço de Testing publicado nesta etapa.


## Continuidade — 14/12/2026: adaptador isolado de leitura

- Criado `testing/adaptador-leitura.mjs`: recebe somente entradas explícitas (catálogo antigo, catálogo de 2027, revisões e histórico fictício), aplica a projeção já existente e retorna um **snapshot de leitura**.
- Não contém qualquer URL, ID de produção, `fetch`, `SpreadsheetApp`, escrita em arquivos nem serviço remoto.
- Trocar a edição altera apenas apresentação; preserva `idInterno` e histórico. Sugestões pendentes não se tornam vínculos e inconsistências bloqueiam o snapshot.
- O perfil Obreiro no pós-Palavra bloqueia interação, mantendo consulta ao histórico. CIA e Avulsos permanecem separados.
- Criado `testing/adaptador-leitura.test.mjs`, com dados **inteiramente fictícios**, e integrado ao workflow Testing.
- **O adaptador não conecta com o backend e não representa publicação do aplicativo.** Antes de conectar qualquer dado real, exigem-se projeto e planilha de testes independentes, auditoria do código original e isolamento verificado.



## Área pessoal de administração — 14/12/2026

**Diretriz do responsável:** deve existir um lugar próprio dentro do aplicativo para o responsável gerenciar perfis e permissões; **isso não significa criar o perfil Administrador para os demais usuários**. As regras devem poder ser alteradas pelo responsável, não ficar eternamente fixas no código.

- Protótipo visual: `testing/painel-permissoes.html`; cópia isolada em Drive, ID `1re4j1E7Uxm8Y6F-qMrRbFE4qko1cuWJO`, para inspeção. **Não está incorporado ao site Stable** nem conectado a qualquer backend.
- Regras editáveis de exemplo: `testing/permissoes-configuraveis.mjs`; teste: `testing/permissoes-configuraveis.test.mjs`. Perfis continuam Instrumentista, Projetor e Obreiro. Há seis permissões configuráveis e exceções específicas "Depois da Palavra".
- Interface permite escolher perfil, alternar para o contexto pós-Palavra, editar, guardar apenas no navegador, importar/exportar JSON e restaurar os padrões. Persistência de navegador é **somente demonstração**; não modifica a conta nem as regras de outros usuários.
- Na versão integrada, a área deverá ser visível e alterável **somente para o responsável autenticado**, com autorização **revalidada no servidor**, audit trail, salvamento isolado no backend Testing e proteção contra elevação de privilégios no cliente. Não se deve confiar em `localStorage`, em papéis fornecidos pelo navegador ou em controles HTML para autorizar escritas reais.
- **Antes de publicar a área funcional:** auditar backend da igreja sem alterá-lo; separar Apps Script, planilha e frontend Testing; comprovar IDs diferentes e testar gravação fictícia; só então integrar a interface de administração. Nenhuma permissão de produção deve mudar até aprovação expressa.



## Continuidade — 14/12/2026: atribuição de perfis por pessoa

- O painel experimental no Drive (mesmo ID de antes) agora contém duas áreas: **permissões por perfil** e **Pessoas e seus perfis**. A segunda usa **somente duas pessoas fictícias**, não importa contatos nem acessa usuários reais; guarda demonstração apenas no navegador.
- A cópia de código `testing/painel-permissoes.html` foi atualizada na branch `testing`, além do HTML canônico no Drive.
- Novo módulo puro `testing/atribuicao-perfis.mjs`: valida IDs/perfis, detecta duplicidade, controla revisão otimista, preserva entradas e cria trilha de auditoria para troca de perfil. Os testes ficam em `testing/atribuicao-perfis.test.mjs`.
- **Limite de segurança:** o `responsavel` na função pura é dado de teste, **não autenticação**. No sistema real a identidade deve vir do servidor e as operações exigirão validação de sessão, autorização administrativa, proteção contra concorrência e auditoria durável no backend Testing.
- Nenhuma atribuição nem alteração de perfil tem efeito sobre a planilha ou o aplicativo Stable. Não adicionar pessoas reais ao protótipo sem backend isolado e autenticação.



## Continuidade — 14/12/2026: permissões por pessoa em áreas expansíveis

- Além da tabela comparativa de perfis, o painel `testing/painel-permissoes.html` passou a ter uma **área interna expansível por pessoa** (abrir/fechar individualmente ou todas de uma vez). O HTML canônico de demonstração foi atualizado **no mesmo arquivo do Drive**.
- Em cada pessoa fictícia: perfil-base selecionável, opções individuais **Seguir perfil / Permitir / Bloquear**, além de exceções específicas **Depois da Palavra**, com indicação da permissão efetiva.
- Hierarquia demonstrativa: permissão do perfil → condição pós-Palavra do perfil → exceção da pessoa → exceção pessoal pós-Palavra. `Seguir perfil` apaga a exceção pessoal da respectiva condição (não altera as permissões de todos).
- Dados fictícios da versão anterior são migrados localmente para formato `versao:2`; salvamento permanece **apenas no navegador**. A interface foi feita para permitir mais permissões no futuro sem criar uma coluna para cada pessoa.
- Módulo puro `testing/permissoes-pessoais.mjs` e testes `testing/permissoes-pessoais.test.mjs` verificam a hierarquia, isolamento entre usuários e rejeição de chaves inválidas. Testes incluídos no GitHub Actions.
- **Não há autenticação, cadastro real ou persistência de permissões na planilha**; esta é uma demonstração isolada. O backend Testing precisará calcular permissões no servidor e identificar o usuário a partir de sessão confiável.


## Revisão visual — 14/12/2026: modelo simples sem exceções

A pedido do usuário, a interface anterior de exceções/"Seguir perfil" foi substituída por permissões pessoais **sempre binárias** (Permitido/Bloqueado), com um interruptor para cada funcionalidade. A seção individual de cada pessoa continua expansível, com seta vetorial apontando para esquerda quando fechada e girando no mesmo centro para baixo quando aberta. Removidos os modos separados "Depois da Palavra": **Acesso após a Palavra** é uma linha editável comum na tabela dos perfis e em cada cartão pessoal.

- "Acesso após a Palavra" desligado bloqueia **novas ações e notificações** após a Palavra; mantém consulta ao histórico. Regra padrão: Obreiro bloqueado; os demais liberados. Não representa bloqueio de leitura de histórico.
- Trocar o perfil atribuído a uma pessoa restaura suas permissões ao **novo perfil**, para não levar privilégios inesperados.
- **Um único botão geral**, abaixo de todos os cartões, restaura as permissões de **todas as pessoas** aos seus respectivos perfis, sem trocar perfis e sem apagar o cadastro.
- Dados do navegador passam ao formato `versao:3` e a chave `louvores-testing-usuarios-demo-v3`. Leitura inicial dos formatos anteriores migra permissões normais, preservando o armazenamento legado; as antigas exceções temporais não podem ser traduzidas sem ambiguidade e não são promovidas automaticamente. Modelo experimental `testing/permissoes-v3.mjs` e testes `testing/permissoes-v3.test.mjs`.
- Este protótipo e o módulo são **somente experimentais**; o backend real ainda exigirá identidade autenticada e validação das permissões no servidor. Nada foi alterado na versão da igreja.


## 14/12/2026 — Herança silenciosa por funcionalidade e acompanhamento do Revisor

**Decisão do responsável:** cada opção pessoal tem um estado binário visível, mais uma marca interna de personalização. Ao clicar num switch pessoal, a opção é marcada como independente do perfil mesmo que o valor posteriormente coincida com o padrão. Alterações no padrão repercutem apenas nas opções **não marcadas**. Para voltar a acompanhar o perfil, usar o botão único **Restaurar todas ao padrão de seus perfis**; não exibir “Seguir perfil”, indicadores de personalização nem legendas “Permitido/Bloqueado” ao lado dos switches. O nome da permissão permanece visível; a acessibilidade do interruptor utiliza `aria-label` e `aria-pressed`.

- HTML Testing no Drive foi atualizado no mesmo ID; fonte `testing/painel-permissoes.html` na branch `testing`.
- Dados pessoais v4 no armazenamento local do protótipo: `personalizadas:{ chave:true }`. Migração v3→v4: diferenças observáveis para o padrão são marcadas; cliques passados que terminaram com o mesmo valor do padrão **não podem ser inferidos** a partir da versão antiga.
- Trocar o perfil de uma pessoa restaura todas as suas opções ao novo perfil e zera suas marcações, conforme comportamento anterior.
- **Revisor de Letras 2027**, arquivo canônico Drive `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`: atualização direta de rolagem da lista à esquerda. Ao selecionar/avançar/voltar uma música, o botão ativo fica visível dentro do contêiner lateral; não rolar a página toda nem a área da letra por causa da lista. Navegação anterior/seguinte e filtros preservados.
- Modelo puro adicional `testing/permissoes-v4.mjs` e testes automatizados `testing/permissoes-v4.test.mjs`. Nada alterado no site oficial ou nas planilhas de produção.


## 14/12/2026 — Corrigido: simulador é requisito futuro do aplicativo Testing

O protótipo de simulação inserido por engano no **painel de permissões** foi **removido** do HTML Testing no Drive e de `testing/painel-permissoes.html`. Não faz parte do painel administrativo.

**Requisito adiado pelo responsável:** apenas quando houver **aplicativo Louvores Testing funcional**, adicionar nele (não no painel) um controle temporário para alternar perfis e simular liberações e bloqueios **navegando na interface real do aplicativo**, sem alterar permissões reais. Remover esse controle antes da versão Stable. **Não implementar agora.**

**Estado para implantação:** ainda faltam projeto Apps Script Testing independente, planilha Testing separada e análise do backend atual. Não publicar um frontend que use endpoints/IDs da Stable. É possível trabalhar sozinho em testes offline, documentação e isolamento do frontend; para criar ou configurar o novo projeto Apps Script pode ser necessária ação/autorização do usuário.

### Auditoria inicial da Stable (somente leitura, 14/12/2026)

Conferido o `index.html` da branch `main` sem modificá-lo: ele contém uma URL **fixa** de Web App Apps Script de produção (`script.google.com/macros/s/.../exec`) e usa `fetch`. Portanto **não é seguro apenas copiar e publicar esse arquivo como Testing**, pois poderia continuar acessando o backend da igreja. A configuração de rede do frontend Testing deve falhar de forma fechada sem URL de backend Testing distinta e validada. A URL original não foi reproduzida nesta documentação.


## PASSAGEM DE BASTÃO PRIORITÁRIA — 14/12/2026 (sessão atual)

**Leia esta seção antes de continuar. O responsável pediu que a Sofia mantenha o progresso no GitHub para a próxima Sofia e siga preparando tudo que não exija intervenção dele.** Não tratar um arquivo preparado como Testing já publicado.

### Situação comprovada

- `main`/Stable não foi modificada. O **HTML de produção** foi examinado **somente em leitura** na branch `main`.
- No arquivo `index.html` de Stable há **endpoint absoluto de Apps Script** na região da linha ~697: `API_URL` em `script.google.com/macros/s/.../exec`. A função `apiGet` usa **JSONP por `<script src>`** (~linha 707); há também várias chamadas `fetch(API_URL, {method:'POST',mode:'no-cors'})` (~linhas 253, 334, 782, 1015, 1068). **Copiar o HTML sem neutralizar as chamadas é perigoso**. Não publicar nem sequer abrir uma cópia operável que possa contactar a Stable.
- O frontend Stable usa `./catalogo.json` (~linha 909), service worker/notificações (~linhas 157–170) e múltiplos dados locais: cache de catálogo, cache do histórico, rascunho, fila offline, perfil visual e PIN (~linhas 100, 381–444, 537–542 e 792). Um Testing em **outra origem** deve ter caches/chaves e service worker isolados; não confiar em estado herdado.
- **Novos arquivos**: `testing/preflight-frontend.mjs` e `testing/preflight-frontend.test.mjs`: rejeitam HTML incompleto e alguns indícios de endpoint Apps Script embutido e de POST externo. Incluídos em GitHub Actions. É um **detector conservador, não prova completa de ausência de comunicação**: revisão manual e testes de rede continuam obrigatórios.
- O `testing/apps-script-testing.gs` recebeu **bloqueio adicional** no `doGet`: recusa servir um HTML que contenha `script.google.com` ou `script.googleusercontent.com`; quando o backend de testes for auditado e tiver URL própria, substituir por allowlist estrita de Testing. Continua **esqueleto não implantado**; ele não configura projeto, planilha, autenticação ou backend real.
- O **botão 🧪 Testar liberações colocado por engano no painel** foi retirado do HTML do Drive (ID `1re4j1E7Uxm8Y6F-qMrRbFE4qko1cuWJO`) e do GitHub `testing/painel-permissoes.html`. Não recolocar. Futuramente, com o **aplicativo Testing funcional**, o responsável quer um controle **dentro do aplicativo real** para simular perfis/permissões e enxergar a UI com cada regra, sem alterar autorização real. **Não implementar ainda.**
- As permissões pessoais no painel seguem `personalizadas[chave]` em memória local, invisível ao usuário, com switches só visuais; toda alteração individual trava apenas aquela opção contra futuras mudanças de padrão, até restauração geral.

### Próxima execução autônoma — ordem

1. Continuar a auditoria **somente leitura** da Stable: mapear contratos de ações do JSONP/POST, PIN/autenticação, cache local/service worker, dados offline e histórico; registrar o que depende do Apps Script original, sem reproduzir IDs/senhas no repositório público.
2. Preparar um frontend *seguro e inertizado* para Testing: criar arquivo distinto do `index.html` oficial, não usar URL da Stable, não disparar JSONP/fetch de escrita, não registrar service worker Stable, não reutilizar cache/chaves de produção. Se houver protótipo sem backend, rotular como **visual/offline, sem dados reais**. Não anunciar que Testing está funcionando se somente existe casca visual.
3. Acrescentar testes de segurança que verifiquem **o frontend Testing efetivamente produzido**, incluindo inspeção de URLs, requisições e de scripts/serviços. A função de preflight isolada não substitui testes sobre o artefato.
4. Quando se aproximar da integração funcional, solicitar ao responsável **apenas o que não puder ser feito com acesso já conectado**: projeto Apps Script Testing independente, planilha Testing separada e cópia **auditada** do backend original, após garantir backup seguro. Verificar se conectores disponíveis permitem criar esses recursos antes de pedir procedimentos manuais.
5. Exigir prova de isolamento do backend e planilha antes de qualquer POST de teste, usando dados fictícios e conferindo o ID **exclusivo do Testing**. Somente então publicar o endereço Web App Testing.
6. Manter `testing` sincronizada e publicar **HTML de demonstração utilizável** diretamente no Drive quando alterado; nada em `main`, no Apps Script da igreja, planilha real ou histórico real.

### Porta de decisão — quando chamar o responsável

**Não precisa agora apenas para seguir preparando.** Para publicação real precisamos de credenciais/autorizações do projeto TESTING, da planilha TESTING e do backend original auditado. Se o conector conseguir realizar uma etapa, executá-la antes de pedir ao usuário que faça manualmente. Nunca colocar dados privados ou IDs de serviços reais no GitHub público. O usuário prefere aviso objetivo apenas quando ação/teste dele for necessário, sem dividir tarefas autônomas em passos excessivos.



### Contratos de integração identificados (auditoria somente leitura)

Mapeamento inicial do `index.html` Stable, sem acessar servidor nem planilha:

| Fluxo | Como a Stable opera | Implicação para Testing |
| --- | --- | --- |
| Consultas | `apiGet(action)`: injeta tag `script`/JSONP usando `API_URL`, `action` e `callback`; entre ações observadas, `historico` e `catalogo_manual`. | Não copiar chamadas JSONP com URL oficial. Confirmar contrato da cópia do backend antes da integração. |
| Gravação de culto | `sendWrite(payload)`: POST `no-cors` em `payload=JSON.stringify(...)`; confirmação posterior por consulta `historico`. | Testing precisa implementar e validar seu próprio endpoint, impedindo o contato com o projeto real. |
| Pós-Palavra | Ações `desfazer_pos_palavra`, `cancelar_culto` e operações relacionadas passam por POST e conferência do histórico. | Emular apenas no banco de testes após confirmar isolamento e regras de permissão. |
| Catálogo manual | `catalogWrite(action,musica)` inclui PIN e confirma por `catalogo_manual`; ações incluem `criar_musica`, `criar_override`, `ocultar_base`, `excluir_musica`. | Nunca permitir edição de catálogo via endpoint da igreja. |
| Exclusão de histórico | `excluir_culto` com ID, versão e PIN; confirmação por leitura. | Tratar como operação destrutiva: só liberar após teste de servidor/planilha isolados. |
| PIN | `getEditPin()` lê/chama prompt e grava `louvores_edit_pin_v1` em `localStorage`. | Não transportar nem reutilizar senha/PIN de Stable, nem guardá-la no GitHub. |
| Notificações, cache e fila | Service worker, notificações, filas offline, caches de histórico e rascunho estão integrados à origem. | Testar identidade da origem e chaves separadas; não ativar notificações nem replay de fila em cópia insegura. |

**Importante:** este mapeamento é parcial, não substitui revisão do Apps Script original. As proteções já instaladas são de *fail closed*, porém são complementares à auditoria manual do HTML/JS e ao monitoramento da aba Network no navegador. O arquivo Stable continua intocado.


## Revisor 2027 — revisão dedicada aos títulos, 14/12/2026

**Solicitação do responsável:** revisar títulos com base na apresentação `Coletânea - Edição 2027 Projeção Oficial.pptx`, avançando a partir de onde ele parou (~146), **sem tocar nas personalizações existentes** e sem misturar revisão de títulos com letras, tons ou BIS.

- Fonte lida diretamente do Drive, ID `1kLhwAg1MPBUaPx4v86klmQhvFPOli8uC`, arquivo PPTX original de projeção. Não presumir títulos a partir da letra quando o slide fornece o cabeçalho completo.
- **Rodada concluída:** números **147–221**; 71 registros existentes conferidos, **42 títulos corrigidos** conforme cabeçalho do slide de abertura, 29 já estavam iguais. Não houve correção de letras, tom, BIS, associação de catálogo, status de revisão ou histórico de usuários. Os itens ausentes do catálogo (ex.: 159, 168, 178, 213) **não foram criados artificialmente**.
- **Atenção:** o usuário disse que estava no nº 146, possivelmente com edições personalizadas. **Não alteramos nenhum nº ≤146**. O HTML faz merge de `SOURCE` com `edits[n]`; se existir título manual em `edits[n].titulo`, ele prevalece sobre o título base atualizado. Não presumir acesso ao estado atual das revisões salvas no backend.
- O arquivo canônico do **Revisor no Drive** foi substituído *in place*, ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, mantendo nome e endereço. Não apresentar somente link do GitHub.
- Foram incluídos metadados por registro efetivamente corrigido: `tituloAnteriorComparacaoPptx2027`, `tituloFonteConferencia` e `tituloConferidoComPptxEm`. Esses campos não mudam o histórico de revisão do usuário.
- **Próxima rodada autônoma:** títulos 222–300 (ou faixa menor confiável). Reabrir e conferir PPTX e HTML mais recentes antes de modificar. Títulos de números não presentes devem permanecer ausentes. Preservar toda correção do usuário no `edits` e não mexer em letra/tom/BIS.
- **Testing do aplicativo** continua em preparação paralela, sem deploy. Manter isolamento da Stable.


## 14/12/2026 — Títulos 222–300 e política de NOMES FIXOS

**Regra permanente do responsável: NÃO mudar o nome dos arquivos a cada versão.** O Revisor continuará chamado **`revisor_letras_coletanea_2027.html`** (nome canônico no Drive) e a URL/ID canônicos permanecem os mesmos. O mesmo princípio vale para o painel Testing e os demais arquivos de uso cotidiano: atualizar **em cima do arquivo existente**, preservando nome e link; nomes com número de versão/range são apenas temporários internos e não devem ser apresentados como novo endereço oficial. O arquivo provisório de transferência no Drive deve ir para a lixeira após substituir o canônico.

**Revisão realizada agora:** faixa **222–300** confrontada com a fonte de projeção `Coletânea - Edição 2027 Projeção Oficial.pptx`. **63 registros presentes**; **46 títulos corrigidos**; **17 já corretos**. **16 números sem registro no Revisor**: 222–225, 239–241, 244, 261, 270–275 e 292. Não foram inventados registros ausentes, mesmo nos casos em que o PPTX contém o título. Somente `SOURCE[*].titulo` e metadados de auditoria de título mudaram; letras, tom, BIS, vínculos, `edits` e registros ≤221 não foram modificados.

**Arquivo publicado:** substituição in-place no mesmo arquivo Drive `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, que continua com o título `revisor_letras_coletanea_2027.html`. O JavaScript passou por `node --check` antes da publicação. O HTML continua com merge das personalizações do usuário; nenhuma edição salva foi sobrescrita por ação no backend.

**Próxima faixa:** 301–375, novamente comparar PPTX original e HTML canônico mais recente. Para qualquer número sem registro, registrar lacuna e não criá-lo automaticamente. Corrigir só título base, preservar completamente `edits` e continuar mantendo o nome/URL original. O Testing do aplicativo é trabalho separado e continua sem deploy funcional.


## 14/12/2026 — Revisão de títulos 301–375 (concluída)
- Fonte única de títulos: `Coletânea - Edição 2027 Projeção Oficial.pptx` (mesmo original, ID Drive `1kLhwAg1MPBUaPx4v86klmQhvFPOli8uC`).
- **65 registros presentes:** **33 títulos corrigidos**, **32 já corretos**. **10 lacunas sem registro:** 314–318, 329, 341, 353–355. Não inventar novos registros.
- Alterações limitadas a `SOURCE[*].titulo` para números 301–375 e metadados de conferência; **não** editar letras, tom, bis, vínculos ou revisões do usuário. O código JavaScript passou em `node --check`.
- Atualização **direta no mesmo arquivo canônico do Drive**, ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, nome fixo `revisor_letras_coletanea_2027.html`. Nenhum novo arquivo com nome diferente deve ser fornecido como revisor oficial.
- Exemplos: 301 `JESUS, SENHOR, ME CHEGO A TI (EU VENHO COMO ESTOU)`; 331 `OH! QUE BELOS HINOS HOJE LÁ NO CÉU`; 366 `QUÃO BONDOSO AMIGO É CRISTO`.
- **Próximo lote:** 376–450. Antes de editar, ler a versão **mais recente** do revisor no Drive; não usar HTML local desatualizado. Comparar com PPTX, trabalhar só com títulos e preservar quaisquer personalizações.


## 14/12/2026 — Segunda passada 147–375: títulos secundários e sugestões de associação

**Pedido do usuário:** depois de corrigir títulos conforme PPTX, passar novamente pela associação 2027 ↔ catálogo antigo e separar **todo texto entre parênteses no título** como **título secundário**, usando o campo/aba existente. O usuário não pediu confirmação automática de vínculos. Preservar confirmações pessoais e nunca inferir que sugestão = associação confirmada.

- Faixa 147–375 reavaliada. **14 títulos com parênteses foram separados** em `SOURCE.titulo` (principal) e `SOURCE.tituloAlternativo` (secundário), incluindo 162 `A MELHOR COISA`, 188 `REFRIGERA A MINHA ALMA`, 189 `BONDADE E MISERICÓRDIA`, 301 `EU VENHO COMO ESTOU`, 313 `GRANDES COISAS FEZ O SENHOR POR NÓS`, 346 `SL 95` e 351 `LÁZARO`.
- Recomposição de sugestões `CATALOG_SUGGESTIONS` para **144 números** da faixa, confrontando nomes corrigidos (principal + secundário) com o **catálogo antigo real já incorporado** ao Revisor; manter outras sugestões quando não havia nova evidência forte. Também reavaliadas sugestões AVULSAS por correspondência. A associação ainda é **sugestão**, e precisa ser confirmada pelo responsável no seletor.
- Atenção aos títulos principais genéricos (ex.: `O SENHOR É O MEU PASTOR`): a combinação com o título secundário é usada para diferenciar músicas distintas. Não declarar concluída/confirmada uma associação pela simples coincidência do principal.
- Não se alterou `edits`, letras, tons, BIS ou revisões. As associações previamente confirmadas no histórico do usuário têm prioridade na lógica do Revisor. `node --check` do JavaScript passou.
- **Publicado diretamente no Drive no arquivo canônico e nome fixo** `revisor_letras_coletanea_2027.html`, ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`. Arquivo temporário removido.
- Próxima etapa de títulos: 376–450 comparando PPTX; junto, separar títulos secundários e recalcular sugestões de associação no mesmo lote. Se houver dúvida/colisão de sugestões, apresentar ao usuário como possibilidades, não confirmar.
- **Nota técnica:** títulos secundários são texto dos parênteses **do título**; não capturar cifra/tom/coro/instruções nos metadados de letra ou cabeçalho OCR.


## 14/12/2026 — Faixa 376–450: três etapas na ordem definida (concluída)

**Regra permanente do usuário:** em cada lote (75 números por padrão, podendo ajustar conforme confiança), (1) conferir e corrigir **títulos principais** pela apresentação oficial PPTX; somente depois (2) identificar os **títulos secundários entre parênteses** e preencher campo `tituloAlternativo`; por fim (3) reexaminar **sugestões de associação** com a coletânea anterior e avulsos, usando os nomes já corrigidos. **Sugestões não são confirmações de vínculo**.

Nesta faixa, confronto com `Coletânea - Edição 2027 Projeção Oficial.pptx` (fonte Google Drive ID `1kLhwAg1MPBUaPx4v86klmQhvFPOli8uC`):
- **67 registros** existentes no Revisor, **48 títulos corrigidos**, **19 títulos já corretos**, **8 números sem registro no Revisor**: 416–420, 433, 448–449.
- **10 títulos secundários separados** (`tituloAlternativo`), sem conflitos com valores já existentes: números 387 (`GLORIFICA`), 389 (`VITÓRIAS`), 391 (`FAZE-ME UM VENCEDOR`), 398 (`OS OLHOS DA FÉ`), 399 (`PORQUE DEUS AMA`), 401 (`TORRE FORTE`), 411 (`CONFIA EM DEUS`), 413 (`JESUS DE NAZARÉ`), 432 (`Ó SENHOR, VEM ME DIRIGIR!`) e 442 (`AINDA HÁ TEMPO`).
- **55 entradas de sugestões numéricas atualizadas** em `CATALOG_SUGGESTIONS`; as opções de AVULSOS foram reavaliadas em paralelo. Não executar `Confirmar` nem editar registros de `edits`.
- Não mexer nas letras, tons, BIS, status de revisão, histórico de edições ou associações já confirmadas pelo usuário. Nos números sem registro, **não inventar** entrada.
- Sintaxe JS verificada por `node --check`. Publicado **in place** no Drive no arquivo ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, mantendo nome fixo **`revisor_letras_coletanea_2027.html`** e mesmo link. Arquivo temporário usado para upload removido.
- Scripts auxiliares desta execução, usados localmente: `/mnt/data/advance_revisor_376_450.py`, `/mnt/data/relatorio_revisor_376_450.json`; não presumir persistência desses caminhos na próxima sessão: baixar a versão canônica novamente e reler PPTX.

**Próximo intervalo sugerido:** 451–525, na mesma ordem rigorosa: título do PPTX → parênteses/título secundário → associações sugeridas. Atenção para colisões em títulos genéricos e para não classificar tom/indicação de BIS como título secundário.


## 14/12/2026 — Revisor Coletânea 2027, números 451–525 CONCLUÍDOS

**Ordem solicitada pelo usuário para cada lote (default 75 números):** (1) comparar títulos no PPTX oficial e corrigir título; (2) passar tudo que aparece entre parênteses **no título** para `tituloAlternativo`, preservando o principal; (3) só depois recalcular **sugestões de associação** com catálogo anterior (Coletânea e Avulsos). Não confirmar associações automaticamente nem mudar letras/tom/BIS.

**Resultado de 451–525:** 69 registros presentes, **49 títulos-base corrigidos**, 20 já correspondiam ao slide; **8 secundários separados** (460 VIVEREMOS PELA FÉ; 486 VENCENDO VEM JESUS!; 489 AUTOR DA MINHA FÉ; 495 OH! DIA ALEGRE!; 497 MARANATA; 498 Ó VENHA; 503 MARANATA, JESUS VEM!; 522 A BELA CIDADE); **50 conjuntos de sugestões numéricas atualizados**, com AVULSOS reavaliados. **6 entradas ausentes do Revisor** (451, 480, 504, 505, 506, 523); não criadas artificialmente. Nenhum registro do Revisor ficou sem título identificável no PPTX.

**Cautela:** títulos como `O SENHOR É O MEU PASTOR` são genéricos, e existem variantes; título secundário evita misturar versões. As associações são **possibilidades que o usuário confirma**, não equivalências certificadas.

**Controle:** 732 registros totais antes/depois, alterações `SOURCE` restritas a 49 números dentro de 451–525, campos `titulo`, `tituloAlternativo` e metadados de origem de título. Zero mudanças fora da faixa em SOURCE, sem alterações de letras, tons, BIS ou edições pessoais. `node --check` aprovado. Conferida cópia original contra SHA-256 do Drive antes de editar.

**Publicado in-place no arquivo canônico do Drive** ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, nome **fixo** `revisor_letras_coletanea_2027.html`. Importação temporária apagada depois. Não mudar nome/URL do arquivo. **Próximo lote: 526–600**, na mesma sequência e com mesma fonte PPTX `1kLhwAg1MPBUaPx4v86klmQhvFPOli8uC`. Para continuar, baixar HTML mais atual do Drive; não confiar no arquivo local desatualizado. Caminhos temporários usados: `/mnt/data/advance_revisor_451_525.py`, `/mnt/data/relatorio_revisor_451_525.json`.


## 14/12/2026 — Revisor Coletânea 2027: faixa 526–600 CONCLUÍDA

Pedido confirmado: trabalhar em blocos de aproximadamente 75, na ordem **(1) título principal comparado com o PPTX oficial; (2) título secundário entre parênteses separado no campo `tituloAlternativo`; (3) somente depois atualizar as sugestões de associação com a Coletânea antiga/Avulsos**. Nunca confirmar associações automaticamente, não tocar letra/tom/BIS, nem sobrescrever `edits` ou as personalizações do usuário.

Nesta rodada (526–600) foram localizados **64 registros** (11 números ausentes no Revisor: **545–547, 552, 561, 571–574, 577, 591**). **40 títulos-base corrigidos**, **24 já corretos**. Foram separados **7 títulos secundários**: 533 `CIDADE ETERNAL`; 535 `EU TAMBÉM QUERO VER`; 537 `PRIMEIRO QUERO VER MEU SALVADOR`; 543 `JERUSALÉM, CIDADE SANTA`; 558 `MINH’ALMA CANTARÁ`; 559 `SL 116`; 560 `SL 48`. **49 conjuntos de sugestões numéricas atualizados**; sugestões Avulsos reavaliadas. Zero conflitos com títulos alternativos previamente existentes. **0 registros presentes sem título correspondente no PPTX**. Alguns números sem registro também podem estar sem slide, mas NÃO inventar entradas.

Fonte: `Coletânea - Edição 2027 Projeção Oficial.pptx`, Drive ID `1kLhwAg1MPBUaPx4v86klmQhvFPOli8uC`; lista dos títulos já extraída localmente do conteúdo XML dos slides, `/mnt/data/ppt_titles.json`. A vinculação continua como **possibilidade**, precisa da confirmação humana. A sintaxe JS do HTML passou por `node --check`. Arquivo publicado **no mesmo ID canônico do Drive** `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, mantendo nome `revisor_letras_coletanea_2027.html`. O intermediário foi movido para lixeira.

**Próxima faixa: 601–675**, mesmo roteiro e mesma fonte PPTX. Sempre partir do HTML atualizado baixado do Drive (evitar sobrepor edição do usuário). Não mudar o nome ou o endereço do revisor. O Testing do aplicativo é fluxo paralelo, não confundir com esta revisão.


## 14/12/2026 — Revisor Coletânea 2027: faixa 601–675 CONCLUÍDA

Procedimento mantido estritamente nesta ordem: **(1)** conferir e corrigir título principal com o cabeçalho do PPTX oficial; **(2)** separar entre parênteses como `tituloAlternativo`; **(3)** atualizar sugestões de associação contra catálogo antigo Coletânea/Avulsos. Não confirmar vínculos e preservar personalizações, textos, tons e BIS.

**Resultados:** 68 registros presentes; **41 títulos-base corrigidos**, **27 sem correção necessária**; **7 lacunas** no Revisor (**610, 632, 664–668**), não preenchidas automaticamente; **8 títulos secundários separados**:
647 `SL 24`; 648 `SL 113`; 649 `SL 145`; 650 `SL 8`; 653 `UM HINO AO SENHOR`; 661 `IMUTÁVEL DEUS`; 662 `BODAS DO CORDEIRO`; 672 `VIVA O REI`.
**54 conjuntos de sugestões numéricas atualizados**, com **5 ajustes de conjuntos de sugestões de Avulsos**. Nenhum conflito entre secundários já existentes; nenhum registro nesta faixa ficou sem título correspondente no PPTX.

**Validação:** JS conferido com `node --check`. Comparação entre versão anterior e nova constatou apenas 41 registros `SOURCE` modificados, todos dentro de 601–675; os arrays de sugestão foram atualizados conforme tarefa, sem mudar dados de letra/tom/BIS nem `edits`. O revisor foi **atualizado diretamente no mesmo Drive ID** `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, **nome fixo** `revisor_letras_coletanea_2027.html`; arquivo temporário movido para lixeira.

**Próxima faixa:** **676–750** (seguir de ~75 em ~75), usando a versão mais recente do HTML no Drive e o PPTX `1kLhwAg1MPBUaPx4v86klmQhvFPOli8uC`. Respeitar ordem e não confirmar associações automaticamente; não sobrescrever alterações do usuário. Artefatos auxiliares locais desta execução: `/mnt/data/advance_revisor_601_675.py`, `/mnt/data/relatorio_revisor_601_675.json`, `/mnt/data/ppt_titles.json`.


## 14/12/2026 — Revisor Coletânea 2027: faixa 676–750 CONCLUÍDA

Mantida a rotina definida pelo usuário, na ordem: **(1)** conferir/corrigir títulos com o cabeçalho do PPTX; **(2)** separar os parênteses do título em `tituloAlternativo`; **(3)** reavaliar sugestões de associação com Coletânea antiga e Avulsos. Não confirmar associação automaticamente e preservar edições pessoais, letras, tons e BIS.

**Resultados:** **55 registros existentes**, **40 títulos corrigidos**, **15 títulos já iguais ao PPTX**. **20 lacunas** no Revisor: **680–682, 703–705, 712–714, 717, 724–726, 733–739**. Nenhum item ausente foi criado. **8 títulos secundários identificados**: 676 `MEU TRIBUTO`; 677 `SL 100`; 684 `NOVA FORMA DE VIDA`; 688 `AVIVA A TUA OBRA`; 709 `ALIANÇA`; 710 `ALTO PREÇO`; 720 `A ÚLTIMA HORA`; 732 `EDIFIQUEI UMA CASA`. **44 conjuntos de sugestões numéricas atualizados** com comparação do catálogo antigo; propostas Avulsos consideradas. Zero conflitos com títulos alternativos já existentes.

**Verificações:** `node --check` do JS passou; os 732 registros `SOURCE` foram preservados em quantidade, 55 existentes nesta faixa, sem alteração de letra/tom/BIS ou confirmações de vínculo. Fonte PPTX oficial `1kLhwAg1MPBUaPx4v86klmQhvFPOli8uC` e JSON local de títulos extraídos. **Drive atualizado in-place** no ID canônico `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, mantendo nome fixo `revisor_letras_coletanea_2027.html`. Upload temporário foi colocado na lixeira.

**Próximo e último lote sugerido:** **751–827** (ou último número efetivamente presente no PPTX). Reabrir HTML atual do Drive antes de editar; conferir cabeçalhos do PPTX e aplicar sequência de títulos → secundários → associações. Não inventar entradas para lacunas. Cuidar para não declarar associação confirmada quando for apenas sugestão.


## 14/12/2026 — Revisor Coletânea 2027: ÚLTIMO lote 751–827 CONCLUÍDO

O responsável autorizou a continuidade até o último número. Mantida ordem obrigatória: **(1)** título base conforme cabeçalho da apresentação `Coletânea - Edição 2027 Projeção Oficial.pptx`; **(2)** todo título entre parênteses no cabeçalho de título para `tituloAlternativo`; **(3)** recalcular sugestões de associação com catálogo anterior, sem confirmar vínculos.

**Resultado 751–827 (77 números):** **77 registros presentes**, **48 títulos corrigidos**, **29 já iguais**; **3 secundários separados** (785 `SL 117`, 813 `SL 134`, 817 `SL 48`); **56 listas de sugestões numéricas atualizadas**; zero números ausentes nesta faixa, zero conflitos de secundário e zero números sem título equivalente no PPTX. Os nomes ficaram confiáveis segundo os títulos extraídos do cabeçalho da apresentação, mas isso **não equivale a validação humana de todos os vínculos ou das letras**. As sugestões são possibilidades, não associações confirmadas.

**Auditoria técnica:** catálogo `SOURCE` manteve **732** itens, 48 registros modificados, todos dentro de 751–827; campos alterados exclusivamente `titulo`, `tituloAlternativo` e metadados de origem/conferência. Letras, tons, BIS, status, edição manual e vínculos confirmados **não foram alterados**. O catálogo antigo incorporado foi preservado sem mudança. Arquivo validado com `node --check` e conferência MD5 da versão anterior contra o Drive antes da edição.

**Publicado in place** no mesmo ID Google Drive `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, com nome fixo `revisor_letras_coletanea_2027.html` e URL inalterada. Transferência intermediária excluída. Fonte PPTX original no Drive `1kLhwAg1MPBUaPx4v86klmQhvFPOli8uC` (MD5 conferido).

**Atenção para próximos trabalhos:** completada a passada sistemática de títulos principais + secundários + sugestões dos números **147–827**, mas há lacunas de extração no catálogo e títulos dos **1–146 não entraram nessa rodada** (user estava revisando até 146 e solicitou preservar suas personalizações). Não descrever todos os **827** como conferidos, nem preencher lacunas sem evidências. Se for necessária auditoria final, tratar lacunas e associações ambíguas separadamente com confirmação do usuário. Não mudar nome/ID do Revisor e não editar Stable.


## 14/12/2026 — Revisor de Letras, auditoria final 001–146 APLICADA

Usuário autorizou aplicar recomendações aos primeiros 146 e aceitou reiniciar edições anteriores, **mas não foi necessário descartar conteúdo revisado**. Comparação com cabeçalhos do PPTX oficial; aplicar títulos do PPTX como `titulo` (sem os parênteses), conteúdo de parênteses **do título** como `tituloAlternativo`, e recalcular sugestões de associação. Não confirmar sugestões sem revisão humana. Preservar letras, tons, BIS, status e vínculos existentes.

**HTML canônico** (mesmo ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`): 133 hinos presentes em 001–146, **11 títulos integrais ajustados**, inclusive pequenas correções de pontuação (129, 136), **9 secundários separados** (2, 68, 70, 71, 90, 91, 98, 128 e 131) e **67 conjuntos de sugestões numeradas recalculados**. **13 lacunas** (72–74, 101–104, 121–124, 139–140), não preencher artificialmente. **Sem conflitos** com alternativos pré-existentes. Total 732 hinos mantido. JS validado com `node --check`.

**JSON oficial do Drive** (mesmo ID `1FD8j8pStvkSFArrTobjFBSuVvor_1Cwe`): versões `15 → 16`, **26 registros com `titulo`/`tituloAlternativo` atualizados** para refletir os títulos vigentes do HTML e evitar que dados antigos do JSON sobreponham as correções. Todos os outros campos em todos os **732 registros**, especialmente **letra, tom, status, BIS, notas e catalogoAntigo**, permaneceram **inalterados**. Não houve deleção/reinicialização das revisões; backups locais preservados antes da mudança. `updatedAt` do JSON incrementado junto ao versionamento.

**Ambos os arquivos foram substituídos in-place com os mesmos IDs e nomes originais**. Checksum MD5 revisado antes de gravar, confirmado após. Transferências temporárias colocadas na lixeira. Manter o fluxo de revisões local do usuário (não forçar interface Apps Script). Em futuros ajustes, consultar HTML e JSON do Drive e considerar que alterações locais não sincronizadas no navegador do usuário **não estão disponíveis à Sofia**.


## 14/12/2026 — Prioridade única dos dados oficiais sobre cache local

O usuário definiu a regra: **normalmente a edição manual feita por ele prevalece**. Exceção expressa **somente nesta atualização**: os dados oficiais já corrigidos pela Sofia (JSON versão 16, 732 registros) devem prevalecer sobre edições guardadas em `localStorage` no navegador, apenas na primeira abertura da nova versão do HTML. Depois, alterações manuais locais voltam a prevalecer e não podem ser desfeitas automaticamente pelo conteúdo fixo.

No HTML canônico Drive ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4` foi adicionado `OFFICIAL_RESTORE_MARK='revisor-coletanea-2027-restore-official-v16-20261214'` e snapshot literal de `revisoes-coletanea-2027-oficial.json` versão 16. Se esse marcador ainda não está definido no armazenamento daquela origem, o navegador guarda cópia de segurança das edições antigas na chave `revisor-coletanea-2027-backup-before-restore-v16`, grava snapshot oficial em `revisor-coletanea-2027-revisoes-v1` e marca restauração como aplicada. Em próximas aberturas **não reexecuta** o reset e utiliza as revisões do usuário normalmente. A regra não exige abrir o Apps Script; funciona no HTML local quando aberto em sua edição atualizada. Não foi implementada sincronização Drive automática para HTML isolado; não afirmar o contrário.

Código validado por `node --check`, HTML atualizado in-place no Drive preservando nome/ID, JSON oficial v16 preservado. **A atualização não modifica uma aba que permaneça aberta com código antigo:** o usuário precisa abrir o HTML atualizado pelo link do Drive (ou substituir arquivo local salvo). Marcador `localStorage` é por origem/navegador. Essa restauração é pontual, não deve se repetir em versões seguintes.


## 14/12/2026 — Salvamento automático local → arquivo do Google Drive para computador

O usuário quer manter o Revisor aberto localmente; as edições manuais têm prioridade a partir da restauração excepcional da Sofia, que ocorre uma única vez. Publicado novo HTML **no mesmo Drive ID canônico** `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`.

**Implementado agora** botão `Conectar arquivo do Drive no computador`, botão `Sincronizar agora`, estado claro, salvamento local imediato em `localStorage`, e gravação **2 segundos depois de cada edição** via API File System Access do navegador no arquivo `revisoes-coletanea-2027-oficial.json` escolhido pelo usuário **dentro de pasta gerenciada pelo Google Drive para computador**. O Google Drive para computador é responsável por sincronizar esse arquivo para a nuvem; o HTML não chama a Drive API. Requer Chrome/Edge com suporte a `showOpenFilePicker` e o Google Drive para computador instalado/ativado. Precisa selecionar o arquivo uma vez e conceder permissão; o handle é preservado em IndexedDB para futuras sessões, quando a permissão continuar válida. Primeiro vínculo pede confirmação expressa antes de substituir o conteúdo escolhido pela versão atual. Posteriores edições manuais prevalecem. Formato JSON oficial, `version` incrementada e `updatedAt` atualizado.

**Proteções:** compara conteúdo do arquivo contra último snapshot gravado/lido; conflito com modificação externa bloqueia a gravação, sem apagar revisões locais; erro de IO preserva `localStorage`, com aviso e opção de exportar JSON. Sem seleção/sem Drive Desktop o HTML continua exclusivamente local e mostra isso claramente; **não afirmar que esta opção funciona diretamente no Google Drive web**. O modo Apps Script já existente continua separado e com upload automático nativo. Javascript validado por `node --check`. Não existe endpoint Apps Script externo automaticamente configurado/publicado nem conexão OAuth de Drive Web que dispense autorização; essa etapa exigiria um fluxo de autorização distinto.


## 14/12/2026 — Nº 002 e limpeza de observações técnicas

No Revisor HTML canônico (mesmo ID no Drive) e no JSON oficial (mesmo ID; versão 23→24), **nº 002 TEU SANTO FILHO / nome alternativo CORDEIRO DE DEUS** vinculado explicitamente, como solicitado pelo usuário, ao item existente no catálogo anterior **AVULSO CORDEIRO DE DEUS ( C )**, chave `l:mKO1rAmZbx`; `catalogoAntigo.status='confirmado'`, fonte `seletor-catalogo-real`. Conferido sem outra utilização da chave no JSON.

Removidas **116 observações técnicas geradas pela Sofia** do JSON (`notas` com frases de origem PPTX/PDF) e o texto de ajuda excessivamente comprido no rodapé do HTML; demais dados e observações humanas não foram alterados. As informações de proveniência continuam nos campos de metadados específicos.

O seletor do catálogo antigo agora **também considera o título secundário** em correspondências textuais exatas (sem confirmar automaticamente os demais candidatos). Uma migração **pontual e única** na nova versão do HTML aplica somente o vínculo nº 002 e remove somente observações técnicas com prefixos conhecidos no `localStorage` do usuário, preservando outras edições manuais. O HTML precisa ser reaberto/atualizado; aba antiga não recebe mudanças de código em tempo real. O autosave File System Access para Drive para computador mantém prioridade das edições subsequentes do usuário e checagem de conflitos. JS testado com `node --check`.


## 14/12/2026 — Exportação do usuário restaurada, prioridade do usuário definitiva

O usuário enviou `revisoes-coletanea-2027 (1).json`, exportado em `2026-12-14T14:32:50.621Z`: 732 registros, **257 associações confirmadas** (inclusive nº 250 vinculado ao nº antigo 210 e nº 300 vinculado ao avulso `EM CAMINHOS DE DOR`). O arquivo foi validado e **substituiu in-place** o JSON oficial Drive ID `1FD8j8pStvkSFArrTobjFBSuVvor_1Cwe`; versão oficial 24→25. Mesmo nome, pasta e ID preservados. Checksum conferido depois da gravação. A cópia original enviada pelo usuário permanece independente no histórico do chat.

HTML canônico Drive ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4` também atualizado in-place. **Removida a exceção que injetava o snapshot oficial v16 no navegador** e o patch local pontual que reescrevia o vínculo nº 2; daqui em diante, edições humanas do navegador sempre prevalecem, sem restaurações forçadas. **Melhorada a renovação de permissão**: o botão recupera o `FileSystemFileHandle` persistido no IndexedDB, solicita permissão de escrita de novo sem obrigar o usuário a escolher arquivo; em início de sessão, mostra botão 'Renovar permissão do arquivo' quando necessário. Antes de substituir um JSON divergente, confirmação expressa e recomendação de backup; nenhum arquivo externo é carregado silenciosamente sobre o navegador. Gravador preserva checagem de conflitos com gravações externas. Código `node --check` passou. Esta melhoria facilita renovar permissão, mas a concessão ainda depende de política do navegador.

**Atenção a testes**: a aba com HTML antigo não recebe o código novo até ser reaberta; não orientar sobrescrever o JSON sem antes assegurar que a versão local corresponde à exportação e que não há gravações pendentes. O Drive Desktop tem sincronização própria e pode demorar a refletir mudanças da nuvem no arquivo local; comparar cuidadosamente antes de autorizar escrita.


### 14/12/2026 — Validação de sincronização após reconexão

Conferência **diretamente no JSON oficial do Drive**, mesmo ID `1FD8j8pStvkSFArrTobjFBSuVvor_1Cwe`: arquivo avançou para **versão 28**, modificado em `2026-12-14T14:37:58.276Z`, com **259 associações confirmadas**. O **hino novo nº 302 `EU QUERO SENTIR (SolM)`** consta com `catalogoAntigo.status='confirmado'`, vinculado à **Coletânea antiga nº 191 `EU QUERO SENTIR ( A )`**, chave `l:WNi2jZW8QH`, registrado em `2026-12-14T14:37:32.076Z`. A persistência na nuvem foi efetivamente comprovada; diferença entre tons novo G e antigo A não invalida o vínculo de catálogo. Não confundir status de revisão textual (`pendente`) com status da associação (`confirmado`).


### 14/12/2026 — Corrigida reserva indevida por sugestões automáticas

Problema identificado pelo usuário: o mecanismo de exclusividade do seletor tratava **palpites da Sofia** como se ocupassem a correspondência do catálogo antigo, impedindo a pessoa de encontrar/confirmar a correspondência certa em outro hino. Alteração cirúrgica na função `catalogReservations()` do HTML canônico: **somente `catalogoAntigo.status === 'confirmado'` reserva uma chave do catálogo antigo**. Sugestões automáticas, aproximações e hipóteses sem confirmação continuam visíveis mas jamais bloqueiam opções de outros hinos. A confirmação explícita via botão/sugestão/pesquisa preserva exclusividade real, impede duplicação, e marca `status='confirmado'`. Demais dados e JSON oficial intocados. `node --check` aprovado; HTML atualizado in-place no Drive ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`, sem troca de endereço. Ao testar, reabrir HTML atualizado após garantir sincronização das alterações pendentes.


## 14/12/2026 — Materialização do catálogo e prévia navegável (sessão posterior)

- A planilha **Testing**, ID `1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY`, já existe. O histórico oficial não foi editado.
- O catálogo do Live é **JSON independente**, não a planilha do histórico. A aba `Catálogo unificado` foi uma área intermediária de migração na planilha copiada; **não mudar o formato do backend Live para planilha**.
- Novo arquivo `testing/catalogo-unificado-2027.json` gerado dos 1.297 registros da aba isolada: IDs únicos (1.297/1.297), 733 Coletânea incluindo CC, 438 Avulsos, 126 Excluídos. Contém as duas visões 2018/2027 com mesmo ID. **Não é o JSON oficial e não substitui o `catalogo.json` da Stable.**
- Nova interface `testing/preview-catalogo.html` usa **somente** o JSON acima (GitHub raw da branch testing), sem endpoint Apps Script, sem histórico real e sem gravação. Permite alternar 2018/2027, pesquisar, filtrar e montar uma lista provisória para verificar IDs de mesma música nas duas edições. **É prévia isolada, NÃO aplicativo Testing completo nem Web App implantado**.
- Excluídos em 2027 mostram `EXCLUÍDO` e número antigo entre parênteses, mas número antigo não entra na busca. Para os 22 louvores inéditos de 2027 sem informação 2018, a projeção em 2018 repete a identificação da edição 2027 conforme instrução do usuário.
- Preferências de edição são por usuário e afetam exibição, não o ID guardado no culto/histórico. É obrigatório aplicar essa regra na futura integração real, não somente na prévia.
- Pendente: criar/verificar **projeto Apps Script Testing isolado**, auditar backend original, ligar **planilha Testing e JSON Testing** ao backend separado, comprovar que não toca em Live, implantar Web App, e então adicionar controle temporário para simular perfis/permissões **dentro do aplicativo Testing**. Não prometer link de Web App antes de implantação comprovada.


## 14/12/2026 — Frontend Testing baseado na interface Live (novo)

- Fonte candidata: `testing/app-testing-2027.html` (**ainda não publicada no Drive nem servida pelo Apps Script**). Foi derivada do HTML Live na branch `main`, sem modificá-lo.
- Substituído endpoint LIVE pelo endereço `/exec` Testing informado pelo usuário e confirmado em navegador autenticado.
- Fonte de catálogo 2018/2027: `testing/catalogo-unificado-2027.json` na branch `testing`; CIA é lida do catálogo original do repositório `main` (não se aplica a migração 2027).
- Alternância de edição individual na montagem; IDs de seleção inalterados, apresentação de histórico projetada por `catalogoId` quando reconhecido, exceto registros personalizados, que preservam dados armazenados.
- Excluídos têm visualização especial e não expõem o número antigo no campo de busca. Os 22 títulos sem correspondência 2018 repetem 2027. Service worker desativado nesta candidata para não registrar cache do Live.
- Verificação estática: todos os blocos `<script>` da candidata compilaram sintaticamente; **não houve validação real no Web App**. A implantação atual do Apps Script ainda responde JSON ao `doGet` sem ação, não exibe a interface.
- Próxima etapa necessária: colocar esse HTML em arquivo privado no Drive e atualizar o `doGet` do NOVO Apps Script Testing para servi-lo, mantendo intactas as ações `historico` e `catalogo_manual`. Atualizar implantação existente, sem tocar no projeto Live.
- Atenção: os recursos de perfis/permissões ainda não possuem autorização de servidor e não devem ser anunciados como prontos; testar gravações apenas no ambiente Testing antes de uso.

## 14/12/2026 — HTML Testing enviado ao Drive

Arquivo privado separado: `app-testing-2027.html`, Drive ID `1YDmRwOne8MXtPBR0cvZ8BeDHC57EqI7P` (https://drive.google.com/file/d/1YDmRwOne8MXtPBR0cvZ8BeDHC57EqI7P/view). O upload foi verificado por leitura do Drive e os dois scripts inline passaram na verificação sintática. A exportação intermediária pelo Google Docs acrescentou quebras de linha em branco sem alterar a sintaxe, de modo que não é uma cópia byte a byte idêntica ao GitHub. O Apps Script Testing **ainda não serve esse HTML**; o `doGet` atual ainda responde JSON. Próxima intervenção: modificar somente o novo Apps Script para servir HTML pelo ID informado (sem alterar consultas `?action=historico`/`catalogo_manual`), reimplantar versão, testar no navegador autenticado. Não modificar Live.


## 15/12/2026 — Revisor integrado à implantação Louvores Testing existente

**Decisão do responsável:** não criar um terceiro projeto Apps Script. O Revisor será servido como uma rota adicional do projeto Apps Script **Louvores Testing** que já existe, mantendo Stable/Live separado.

- Nova rota de interface: mesmo `/exec` de Testing, com `?app=revisor`. Sem parâmetro, o `doGet` continua servindo Louvores Testing; as rotas `?action=...` continuam iguais.
- O HTML canônico permanece no Drive, ID `1ha7eXp0A5TL4gxSCcvVtBoppHvQJ_HB4`.
- As revisões permanecem no JSON independente `revisoes-coletanea-2027-oficial.json`, na pasta do Revisor (ID `1jnhqtPLiX9Xk3sQ42Ai80hTrLi6lfhOJ`). Não usa a planilha de cultos, nem o JSON de catálogo do Louvores.
- Adicionadas ao backend Testing as funções `getRevisions()`, `saveRevisions()` e `backupNow()`, expostas à interface pelo `google.script.run`. Usa o mesmo `loTestingGuard_()`, lock do projeto e propriedades de script com nomes próprios para o Revisor.
- A validação de chave permite `0` para a contracapa CC, além dos números 1–827. Isso é importante porque o JSON agora contém o registro especial CC.
- Backup GitHub do backend anterior: `testing/backup/Code-TESTING-COMPLETO-antes-do-revisor-2026-12-15.gs`.
- Código consolidado preparado: `testing/Code-TESTING-COMPLETO-REVISOR.gs`; fonte principal atualizada: `testing/Code-TESTING-COMPLETO.gs`.

**Estado de publicação:** código e testes estáticos preparados no GitHub Testing; **ainda não implantado no Apps Script da conta**. Para ativar, substituir o conteúdo do projeto Apps Script Louvores Testing pelo código consolidado e publicar uma **Nova versão na implantação Web App existente**. A URL base da implantação permanece a mesma; o Revisor usa o sufixo `?app=revisor`. Não criar novo projeto ou nova implantação. Depois testar primeiro abertura/leitura e uma gravação reversível no JSON do Revisor. Live/Stable permanece intocado.
