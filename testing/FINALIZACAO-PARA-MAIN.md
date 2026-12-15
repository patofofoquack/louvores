# Louvores — roteiro de finalização antes da main

Atualizado em 14/12/2026. Ambiente de trabalho: **branch testing**, Apps Script **Testing**, planilha **Testing**. Nunca copiar o Code-TESTING-COMPLETO.gs diretamente para o projeto Live: o próprio código contém proteções e identificadores exclusivos do Testing.

## Atualização de validação — 15/12/2026

O histórico de 14–15/12 e o plano atualizado confirmam **testes reais já aprovados**, que não precisam ser repetidos por rotina: administrador em celular e computador, retomada automática da sessão no computador, cadastro pendente como Membro, aviso azul, aprovação para Obreiro, concessão de permissão individual, ocultação de aba ao revogar acesso, dependências de permissão e persistência após recarregar, além de interruptores que não revertem sozinhos. A exclusão definitiva também foi relatada como testada pelo usuário.

**Última otimização de interface:** evitar recálculos do Histórico sem mudanças, reconstruções periódicas desnecessárias da Lista e filtragem duplicada da pesquisa. Ainda falta percepção prática de desempenho; isso não equivale a um benchmark concluído.

**Proteção adicionada nesta rodada:** `testing/integridade-html.test.mjs`, incluído no workflow `testing-checks.yml`, examina o HTML real versionado e impede que um arquivo de Apps Script o substitua inadvertidamente. É verificação estática, não valida a cópia publicada no Drive e não testa a interface em execução.

**Pendências para o próximo ciclo de testes**, sem tocar no Live:
1. Confirmar responsividade após otimização no celular (ação local versus confirmação de rede).
2. Testar conflito de alterações do mesmo culto em dois aparelhos e tratamento de versão divergente, sem sobrescrita silenciosa.
3. Testar offline, reconexão e recuperação de envio recusado/indefinido sem reenvio duplicado; caso antigo da Alice não foi validado como recuperado.
4. Conferir catálogo 2018/2027, excluídos, contracapa CC e preservação da fotografia dos históricos.
5. Inspecionar a prévia da limpeza anual e backup antes de ativar; validar notificações nativas sem prometer push com app fechado.
6. Retirar definitivamente componentes fictícios do artefato final, comparar Testing com Live, preparar backup e PR.

**Regra de publicação:** nada na `main` ou no Live sem autorização explícita. Atualizações no GitHub Testing não significam implantação no Apps Script/Drive.

## Passagem ao Live — pacote preparado em 15/12/2026

Artefatos de produção criados em `release/`: [backend Live](../release/Code-LIVE-PREPARADO.gs), [HTML Live](../release/index-LIVE-PREPARADO.html), [service worker Live](../release/sw-LIVE-PREPARADO.js) e [roteiro de promoção](../release/README-LIVE.md). O frontend usa exclusivamente o endpoint Live, o catálogo 2027 local na raiz do site e o cache atualizado. O backend usa guarda estrita do script/planilha Live, migração legada com lista confiável e rotina de limpeza bloqueada.

**Não publicado:** o `Code.gs` instalado no Apps Script Live não foi lido nem comparado; é necessária uma cópia da versão realmente em produção antes de trocar o backend. Por consequência, nenhum arquivo da `main` foi alterado, nem a implantação Apps Script Live. Os testes CI são de sintaxe/regras estáticas, não demonstram integração real. Componentes de simulação seguem no código de HTML invisíveis por segurança da inicialização, pendentes de remoção real sem regressões.

**Ordem restante:** comparar Code.gs Live -> instalar backend e conferir API -> publicar HTML/SW/catálogo juntos em main -> teste breve -> rollback se necessário. Backup da planilha Live já foi conferido.

## Recuperação de emergência do Live — 15/12/2026

**Backups existentes:** a planilha Live foi copiada e conferida em [backup independente](https://docs.google.com/spreadsheets/d/1KHmhttDrfrIV-hiylPqEf_h3D7VRpTQ7ukIm32e4tm8/edit). O código PWA Live anterior continua no commit `5853f506539be4bfe49fcd973faab4b4d7c4f932` da main. Os backups anteriores do **Testing** continuam preservados.

**Mecanismo:** [guia de rollback Live](../rollback/README.md) e [script de rollback](../scripts/rollback-live.mjs), com comando Windows [rollback-live.ps1](../scripts/rollback-live.ps1). A proposta implementada preserva as URLs públicas e **não reverte a planilha**, pois isso apagaria novos cultos. Reaponta a implantação existente do Apps Script para sua versão antiga e restaura em um único commit os arquivos PWA antigos.

**Limitação operacional importante:** ainda é necessário armar o mecanismo com credenciais OAuth Google/GitHub, obter automaticamente o número da versão Apps Script realmente implantada por `prepare` e confirmar `check` **antes da migração**. Os arquivos locais de restauração ainda não foram criados e não foi feito ensaio com autenticação real. **Logo, ainda não está pronto como botão/comando de emergência operacional.** Não fazer publicação no Live até concluir a preparação.

## Pré-fechamento verificado — 15/12/2026

O estado atual foi conferido diretamente no GitHub e na planilha Testing. Consulte [relatório de pré-main](RELATORIO-PRE-MAIN-2026-12-15.md) antes de seguir quaisquer listas históricas abaixo.

- Criados backups independentes da **planilha Testing** e do **HTML Testing**, sem tocar no Live.
- Limpeza anual: **25 cultos em Testing**, 1 especial, nenhum ID repetido e **zero** elegíveis antes de 15/12/2025; nenhum gatilho foi ligado.
- O GitHub tem backend de migração endurecido: nova propriedade `LOUV_TESTING_LEGACY_DEVICE_IDS_V1` de aparelhos confiáveis. A marca de migração do navegador, sozinha, **não autoriza mais** liberação automática após a implantação desse backend.
- O código do backend **ainda requer implantação no Apps Script Testing** para essa proteção entrar em vigor. O HTML Testing publicado no Drive permanece a interface aprovada.
- Testes estáticos de isolamento Testing/Live, migração e catálogo estão adicionados ao CI.
- Não transplantar o código Testing à main de forma automática: guardas e endereços são exclusivos do ambiente de testes. Simuladores ocultos ainda requerem remoção cuidadosa e prova de regressão; não foram apagados às cegas.
- As pendências de conflitos raros abaixo **não são prioridade de bloqueio prático** conforme orientação do usuário; preservar a proteção já existente, sem exigir teste manual de duas edições simultâneas.

## Estado desta rodada

- [x] Cabeçalho apresenta perfil autorizado, não solicitado; solicitação mantém o perfil anterior.
- [x] Montagem avança sempre para o espaço inferior.
- [x] Histórico compacto e nome de quem montou, quando presente.
- [x] Removida a entrada **automática** no administrador fictício.
- [x] Prévia fictícia de autor não aparece mais na interface (código de teste ainda retido).
- [x] Novo login administrativo com senha configurada **fora do código** no Apps Script Testing.
- [x] Sessão administrativa de até 6 horas; um ID de dispositivo não basta para ações administrativas.
- [x] Uma identidade administrativa pode vincular até **dois aparelhos**; o painel a apresenta uma única vez. Alterações de nome, perfil e permissões são replicadas nos dois vínculos.
- [x] Restaurada a **migração automática intencional** de usuários antigos, com janela de transição configurada no servidor (`LOUV_TESTING_LEGACY_MIGRATION_UNTIL`). Os usuários novos, fora dela, aguardam autorização.
- [ ] Antes da main, validar o recorte da migração: o sinal `migracaoLegada` vem do armazenamento local e pode ser falsificado. Uma janela aberta não prova que um usuário é antigo; para controle rigoroso, usar uma lista confiável dos aparelhos preexistentes ou um processo de importação pré-autorizado.
- [x] Checagem de sintaxe JavaScript e testes isolados do fluxo administrativo, prova de aparelho, recusa de credencial falsa, terceiro aparelho, nome/perfil compartilhados, cadastro pendente e liberação com PIN.
- [ ] Instalar/implantar o backend atualizado no Apps Script Testing, configurar propriedades e testar pelo navegador.
- [ ] Validar a comunicação real entre dois aparelhos e planilha Testing.
- [x] Prova secreta de dispositivo para **todas as escritas** não administrativas, enviada somente via POST e verificada contra hash guardado na aba Registros (coluna 10).
- [x] Fluxo de revalidação com senha da igreja para aparelhos antigos sem hash de credencial.
- [ ] Validar essas proteções e a migração dos cadastros antigos em um Apps Script Testing implantado (ainda sem teste real).
- [ ] Criar versão final sem módulos e exemplos de laboratório (em vez de apenas ocultar componentes).
- [ ] Revisar catálogo unificado e registros excluídos/2018/2027.
- [ ] Validar resolução de conflitos e versões de edição em dois aparelhos.
- [ ] Executar `preverLimpezaAnualTesting()`, inspecionar candidatos e especiais protegidos; instalar gatilho somente após conferir backup.
- [ ] Testar modo offline, fila, retorno online, tentativa duplicada e permissões.
- [ ] Validar notificações em dispositivos reais (não assumir push com app fechado).
- [ ] Revisar separação completa Testing/Live, fazer backup e abrir PR para main somente após aceitação.

## Preparação manual do administrador no Apps Script Testing

1. Abrir o projeto **Apps Script Testing**, sem alterar o projeto Live.
2. Substituir o código Testing pelo arquivo atualizado `testing/Code-TESTING-COMPLETO.gs` da branch `testing`. Salvar.
3. Em **Configurações do projeto > Propriedades do script**, definir:
   - `LOUV_TESTING_ADMIN_SECRET`: senha administrativa **nova, exclusiva e com pelo menos 20 caracteres**. Não escrever a senha em chat, GitHub ou na página HTML.
   - `LOUV_TESTING_ADMIN_NAME`: nome que deve aparecer tanto no celular quanto no computador (mesmo nome/conta).
   - `LOUVORES_PIN`: senha da igreja para liberar o cadastro inicial, com pelo menos 12 caracteres (não é a senha do administrador).
   - `LOUV_TESTING_LEGACY_MIGRATION_UNTIL`: **somente durante a transição**, data/hora de encerramento em UTC no formato `2026-12-31T23:59:59Z`. Sem essa propriedade, migração automática fica desabilitada. **Não deixe a janela aberta após cadastrar usuários antigos.**
   - `LOUV_TESTING_ADMIN_DEVICES_V1`: deixar ausente ou `[]` antes do primeiro vínculo; contém os IDs dos dois aparelhos autorizados. Não usar para testar dispositivos extras sem primeiro revogar uma autorização.
4. Executar `verificarTesting()` para confirmar isolamento e autorizar escopos. Atualizar a implantação Web App do **Testing** para nova versão.
5. Acessar o Testing no celular e selecionar **Já sou o administrador**, informar a senha administrativa. Repetir no computador com a **mesma senha**. Confirmar que ambos mostram o mesmo nome e administração. As sessões expiram após 6 horas e requerem nova entrada.
6. Fazer login com senha errada e em um terceiro navegador: o acesso deve ser recusado.
7. Uma aba antiga de Registros recebe automaticamente a coluna **credencial_hash**. Registros existentes sem essa credencial exigem revalidação com a senha da igreja; não apagar a aba para resolver isso.
8. Para revogar um aparelho, remover seu ID da propriedade `LOUV_TESTING_ADMIN_DEVICES_V1`; isso invalida as sessões dele no servidor. **Não compartilhar a propriedade nem tokens**.

## Critérios de aprovação antes da main

1. Cadastro novo aparece Membro enquanto pendente, mesmo solicitando Instrumentista.
2. Perfil Instrumentista -> pedido Obreiro mantém Instrumentista até aprovação, inclusive após recarregar.
3. Usuário não autorizado não consegue usar endpoints administrativos manipulando ID ou URL.
4. Duas sessões administrativas funcionam independentemente e sem criar duas identidades na tela.
5. Uma atualização de culto não sobrescreve versões divergentes e operações duplicadas são idempotentes.
6. Correções do catálogo não alteram fotografias de repertórios antigos.
7. Limpeza anual preserva especiais e mantém backup verificável.
8. Sem acesso Testing acidental à planilha Live; sem ferramentas fictícias na entrega final.
9. O aplicativo nunca anuncia confirmação de gravação sem consultar o estado confirmado do servidor.

**Gate:** Não mesclar na main enquanto qualquer item crítico permanecer sem validação.
