# Louvores — cadastro por celular e permissões online (Testing)

## Estado Live e decisão sobre perfis legados — 15/12/2026

**Atualização de passagem:** o cabeçalho histórico deste documento descreve somente o Testing anterior; o frontend Live já foi promovido à `main`. Não alterar nem reimplantar Testing por causa desta nota.

- **Regra definitiva escolhida pelo responsável:** quem já usava a PWA e possuía um perfil local salvo **só informa nome**, mantém esse perfil e não aguarda aprovação. Quem nunca tinha perfil local informa nome, escolhe perfil e começa com acesso restrito até autorização; mensagem pública: **“Aguarde autorização.”**
- **Código x implantação:** HTML Live na `main` contém a detecção local, inclusive a tentativa de revalidar um cadastro pendente em aparelho legado (`bda55bd`). Backend preparado `release/Code-LIVE-PREPARADO.gs` (`95351d7`) aceita a marca de migração e concede o papel legado sem lista de IDs nem prazo de migração. Esse backend **ainda não foi comprovadamente implantado no Apps Script Live**. Portanto não garantir migração automática em produção neste momento.
- **Identidade sem hierarquia:** Diego continua Instrumentista; a administração é função técnica extra. Pessoas sem acesso administrativo não devem encontrar referências a administrador ou a quem autoriza; a entrada administrativa fica escondida atrás do gesto de cinco toques no título.
- **Padrões:** Instrumentista e Projeção têm permissões completas; Obreiro pode ver/montar lista, ver Histórico/Catálogo e compartilhar, sem ações de após a Palavra, edição, encerramento/cancelamento ou avisos; Membro só vê Histórico e Catálogo. O comportamento final deve ser conferido com cadastros reais.
- **Verificação futura:** dois celulares adicionais para validar cadastro antigo/novo, unicidade do nome, pedido e aprovação; depois uso no culto para confirmar gravação, leitura e sincronização. O usuário optou por observar o Live em uso normal, sem novas intervenções desnecessárias.



**Status:** Testing em uso; os testes práticos e as ressalvas da última rodada estão abaixo. **Live não foi alterado.**

## Estado atual — rodada da D. Mobile, 14–15/12/2026

O **Testing já está publicado e foi usado**. Os blocos antigos abaixo são históricos; suas menções a uma primeira implantação, administração por um só ID sem credencial inicial e seção de avisos não descrevem o estado atual.

- **Administração:** até dois aparelhos autorizados no Testing. A entrada inicial é discreta e exige a credencial administrativa configurada no Apps Script. Depois, cada aparelho reconhecido renova a própria sessão sem pedir a senha novamente; entrar no celular não deve derrubar o computador. A senha inicial de cadastro da igreja é separada da credencial administrativa. Nenhuma senha de rotina para repertórios, catálogo, histórico ou aprovação.
- **Cadastros:** confirmação de novo usuário e troca de perfil pela Administração. Excluir cadastro definitivamente é diferente de desativar: remove o registro do aparelho, com confirmação, sem apagar repertórios nem o nome de quem os salvou. Não permite excluir aparelhos administradores pela interface. Salvar uma alteração de nome não deve fechar Minha área.
- **Avisos:** manter o aviso pela bolinha azul em Minha área/Permissões pessoais. O pedido do Diego foi retirar a seção **Avisos de novos cadastros**; sem prometer push no celular. Ele aprovou acompanhar o ritmo da Lista (30 s sem culto ativo, 8 s com culto ativo). A notificação nativa no celular não foi validada.
- **Dependências:** Editar Histórico exige Ver Histórico; Editar Catálogo exige Ver Catálogo; Ver após a Palavra exige Ver Lista; Alterar após a Palavra exige Ver após a Palavra; Encerrar/cancelar culto exige Ver Lista. A regra vale para padrões e permissões individuais, na interface e no backend. Ligar uma permissão habilita seus pré-requisitos; desligar um pré-requisito desliga suas dependentes. Isso não apaga a regra de herança individual: a restauração geral é que volta ao padrão. **Montar listas** não faz parte dessa cadeia.
- **Revogação e envios:** abas seguem as permissões efetivas após sincronização e, quando a aba ativa deixa de ser permitida, o app muda para uma aba disponível. Se um envio for recusado, preservar o repertório no aparelho e oferecer recuperação como rascunho; se faltar confirmação, consultar o Histórico sem reenviar sozinho. A recuperação do caso real não foi confirmada.
- **Implantação:** o backend consolidado está em [Code-TESTING-COMPLETO.gs](Code-TESTING-COMPLETO.gs). Uma alteração de backend só entra na versão servida ao atualizar a implantação existente de **Testing** com **Nova versão**, depois de comparar o código instalado. Não é preciso fazer isso para o ajuste final de desempenho, só de HTML. Antes de publicar um HTML no Drive, conferir que é mesmo HTML e releia o arquivo publicado: nessa rodada um `.gs` caiu no lugar do HTML e a validação de isolamento bloqueou a abertura até restaurar o arquivo certo. Não gravar segredos no GitHub nem tocar no Live.

Os testes práticos e a próxima checagem de desempenho estão no [Plano Testing](../docs/PLANO-TESTING.md).

## Histórico das decisões anteriores

## Bolinhas de perfil e notificações — simplificado em 14/12/2026

- **Verde é apenas estética:** todo usuário cadastrado vê a bolinha verde ao lado do próprio ícone Minha área. Não significa presença real, não acompanha outros usuários e não exige consultar o servidor. Evitar rótulo “online” que sugira rastreamento.
- **Azul somente para administrador:** quando chega solicitação nova de cadastro ou mudança de perfil ainda não lida, a bolinha do ícone muda de verde para azul. A aba **Permissões pessoais** também recebe bolinha azul à esquerda. Abrir Minha área não marca lida; tocar na aba Permissões pessoais marca. O controle de leitura é local ao aparelho.
- O rastreamento de presença via heartbeat/CacheService e os indicadores em cartões de outras pessoas foram removidos do HTML e Apps Script Testing: eram complexidade desnecessária.
- E-mail padrão dos alertas no backend Testing: `dpoliv07@gmail.com`, substituível opcionalmente por `LOUV_TESTING_ADMIN_NOTIFY_EMAIL`. Requer implantação/autorizações do Apps Script Testing; nenhuma mensagem é enviada pela simples edição dos arquivos.
- Live permanece intocado até autorização expressa.

## Interface discreta e alertas de novos cadastros — 14/12/2026

- A senha de liberação inicial foi movida para **Minha área** > **Tenho a senha da igreja** (seção recolhida). Não aparece mais como um cartão na tela principal. Continua sendo **a única senha do app**, usada só uma vez no primeiro cadastro.
- O administrador real tem **badge pulsante com número de solicitações pendentes** no ícone de Minha área. Solicitações incluem novos cadastros e pedidos de mudança de perfil. Uma consulta leve a cada 60 s enquanto o HTML está em execução mantém o indicador; ao reabrir a página, consulta novamente. A simulação não envia avisos reais.
- Em Minha área > **Avisos de novos cadastros**, o administrador vê a contagem e acessa **Permissões pessoais**. Nos navegadores de desktop compatíveis, pode ativar notificações opcionais do navegador, somente com o app em execução. No celular, **não prometer push direto do Louvores** com o app fechado: a versão Apps Script não possui service worker/servidor Web Push habilitado; `new Notification()` não é suportado na maioria dos navegadores móveis.
- Para **alerta no celular com o Louvores fechado**, o backend Testing oferece **notificação por e-mail opcional**, que pode gerar notificação pelo aplicativo de e-mail do celular. O destinatário padrão já é dpoliv07@gmail.com; opcionalmente, configure a propriedade de script `LOUV_TESTING_ADMIN_NOTIFY_EMAIL` com outro endereço e autorize `MailApp` no projeto Apps Script Testing. Sem essa propriedade, o servidor não envia mensagens. Uma mensagem é gerada para cadastro novo pendente ou nova solicitação de mudança de perfil; falhas no envio não impedem cadastro.
- Não foi configurado e-mail do administrador nem feita implantação do backend. O funcionamento real do badge depende do Apps Script Testing atualizado com cadastros; o envio de e-mail depende da configuração e autorização no Script.

## Regra definitiva de senha e herança (14/12/2026)

- **Somente uma senha**, `LOUVORES_PIN`, para confirmar que o novo usuário pertence à igreja e liberar **uma única vez** o cadastro inicial pendente. Nenhuma senha para editar catálogo, histórico ou listas, nem para criar cultos futuros. As permissões já concedidas controlam tudo isso.
- O administrador é definido pelo ID de aparelho em `LOUVORES_ADMIN_DEVICE_ID`. **Não configurar `LOUVORES_ADMIN_PIN`**; o backend Testing atualizado removeu as rotas legadas de senha administrativa.
- Padrões de papel ficam no servidor em `LOUV_TESTING_ROLE_DEFAULTS_V1`, atualizados pelo administrador na rota `admin_device_defaults`. O status de cada permissão pessoal é calculado dinamicamente: valor padrão do perfil, substituído apenas se aquela permissão estiver presente na coluna `permissoes_excecoes` do cadastro.
- Tocar num switch torna a permissão independente, mesmo se ela voltar ao valor do padrão. **Restaurar todas as permissões do perfil** remove as exceções. Perfis antigos sem a nova coluna migram preservando diferenças em relação ao padrão anterior; não é possível recuperar o histórico de switches que foram tocados mas voltaram ao valor original.
- **Back-end pendente de implantação** no Apps Script Testing. O HTML atualizado no Drive já usa essas rotas, mas operações reais de padrão/herança não devem ser anunciadas como verificadas até a nova implantação e dois celulares testados.
- A limpeza anual mantém a exigência de prévia + backup + agendamento manual. O Revisor de Letras continua independente, sem cifras.

## Modelo acordado

- A tela inicial mantém os quatro perfis: Instrumentista, Projeção, Obreiro, Membro.
- A pessoa informa o nome uma vez; nome, escolha, edição da coletânea e ID do aparelho são guardados no navegador (localStorage).
- A migração automática inicial aplica-se apenas a aparelhos com dados antigos anteriores à atualização.
- A migração não depende de janela de cadastro aberto; a elegibilidade local é verificada uma vez, antes dos novos dados.
- Um aparelho já registrado e liberado mantém seu acesso depois do encerramento. Registros desativados não são reativados automaticamente.
- **Duas formas de liberar:** aprovação pelo administrador no painel; ou alguém informa a senha compartilhada de liberação no celular novo.
- Depois da liberação, o servidor retorna as permissões por dispositivo; edições normais **não pedem senha**.
- O painel do administrador permite personalizar permissões, alterar o perfil, desativar o registro e transferir permissões de um aparelho antigo para um novo (o antigo é desativado).
- Na transferência pela Minha área, o novo aparelho recebe o nome, o perfil e as permissões do cadastro antigo.
- O autor do repertório é gravado no culto ao salvar e permanece no Histórico.
- Uma pessoa pode se registrar outra vez em outro aparelho; não há login por email ou recuperação automática.

## Administração incorporada (Testing)

- Na **Minha área** do aparelho administrador, visualizar todos os cadastros, com solicitações pendentes no topo.
- Selecionar qualquer cadastro para definir perfil e marcar/desmarcar permissões individualmente.
- Aprovar e salvar sem senha administrativa, com confirmação por reconsulta ao Google.
- Desativar um cadastro (exceto o próprio administrador).
- Transferir nome, perfil e permissões de um aparelho ativo para outro aparelho pendente; o aparelho anterior é desativado.
- Não transferir o próprio aparelho administrador pela interface; a recuperação/transferência do administrador continua manual no Script Property `LOUVORES_ADMIN_DEVICE_ID`.
- As operações de edição, desativação e transferência são implementadas no backend Testing e **ainda exigem instalação/publicação no Apps Script Testing**.
- Testes isolados das operações de backend passaram; a interface ainda requer testes em navegador/celular.

## Minha área e aprovação de perfil (Testing)

- Ícone de pessoa no cabeçalho abre **Minha área**, sem criar outra aba.
- A pessoa altera nome livremente; trocar o perfil grava somente o pedido em `perfil_solicitado` e mantém `perfil_liberado` e permissões até aprovação explícita.
- Uma pessoa já liberada **não** consegue aprovar a troca digitando a senha compartilhada. Essa senha só libera um aparelho pendente pela primeira vez.
- O administrador reconhecido pelo ID do aparelho acessa, dentro de Minha área, a fila de cadastros e mudanças de perfil, sem senha administrativa. O Apps Script exige o ID autorizado para aplicar as aprovações.
- Configuração manual inicial na propriedade do Apps Script Testing: `LOUVORES_ADMIN_DEVICE_ID=dev_...`. Se trocar de celular, o proprietário pode editar manualmente essa propriedade. Não há recuperação complexa nem senha para administrar.
- Simulador Testing: **somente Administrador** é criado automaticamente e não pode ser excluído. As demais contas são criadas manualmente pelo botão **＋**, com nome e permissões escolhidos pelo usuário. As quatro contas automáticas de papéis da versão anterior são retiradas sem excluir contas criadas manualmente. A aprovação de pedidos pode ser simulada sem alterar registros reais.
- Migração: na primeira abertura do aplicativo atualizado, o cliente congela se havia dados locais da versão anterior; apenas esses aparelhos ganham liberação automática. Novos usuários continuam pendentes mesmo em acessos posteriores.
- **Não implantado** no Apps Script: o fluxo real só funcionará após instalação e testes em ambiente Testing. Live intocado.

## Arquivos

- `testing/app-testing-2027.html`: identidade local, registro, estado pendente, liberação por senha, sincronização e UI orientada às permissões recebidas.
- `testing/painel-permissoes.html`: seção **Registros reais do Testing** no topo; mantém embaixo os protótipos fictícios isolados.
- `testing/Code-TESTING-REGISTROS.gs`: backend **completo**, derivado do código Apps Script Testing fornecido em 14/12/2026, com rotas para registro, senha, administração e validação das operações de escrita.

## Preparação do Apps Script Testing (quando for possível)

1. Abrir **apenas o projeto Apps Script Testing independente**, conferir que ele aponta para a planilha Testing `1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY`. NÃO abrir nem publicar no projeto Live.
2. Comparar o backend atualmente implantado com `Code-TESTING-REGISTROS.gs`, pois este arquivo foi derivado da base disponível em 14/12/2026 e **não teve comparação com uma versão implantada ao vivo**. Preservar qualquer mudança mais recente antes de substituir o arquivo.
3. No projeto Testing, configurar **Propriedades do script**:
   - `LOUVORES_PIN`: senha compartilhada de liberação, 12 ou mais caracteres. Se já existir, pode ser reutilizada.
   - `LOUVORES_ADMIN_DEVICE_ID`: identificador do aparelho do administrador. A **Minha área** não precisa de senha administrativa. Não configure `LOUVORES_ADMIN_PIN` para esse fluxo: essa propriedade é usada pelo painel separado legado.
   - A configuração antiga `LOUVORES_CADASTRO_INICIAL_ABERTO` não é usada no backend atual. A liberação automática só ocorre para celulares com dados legados anteriores à atualização.
   Nunca incluir senhas nos arquivos HTML ou no GitHub.
4. Garantir que o Web App do Testing esteja executando como proprietário e que a planilha de Testing contenha as abas `Cultos`, `Louvores do culto`, `Catálogo manual`. A aba `Registros` é criada pelo backend quando necessário.
5. Executar `verificarTesting()` no editor e confirmar que o ID da planilha é o do Testing.
6. Implantar **nova versão** do Web App Testing e confirmar que o endpoint do HTML continua apontando para a implantação Testing correta.
7. Testar registro pendente, aprovação por senha, aprovação pessoal, alteração de uma única permissão, bloqueio de edição quando revogada, salvamento com nome do autor, transferência para novo aparelho e desativação do antigo.
8. Confirmar que os dados aparecem exclusivamente no Testing antes de discutir publicação em Live.

**Isolamento:** o arquivo backend impede execução se for colado no Apps Script Live conhecido e aponta somente para a planilha Testing. Não apagar/alterar o Live.

## Verificações concluídas nesta etapa

- Sintaxe JS dos dois HTMLs, validada após sincronização do Drive.
- Sintaxe do backend.
- Testes funcionais do backend com Sheets e propriedades simulados: fase inicial aberta/fechada, cadastro pendente após fechamento, permissão de edição negada, senha incorreta rejeitada, senha correta aprovando, transferência das permissões e desativação do celular antigo, listagem administrativa.
- **Não** foram testados navegador real, endpoint implantado, rede entre dispositivos ou escrita na planilha real. Portanto, é **implementação de Testing pronta para integração**, não produção concluída.

## Limitações deliberadas

- A identidade do aparelho é um ID gerado no localStorage; limpar dados do navegador ou mudar de origem cria outro registro.
- Não há senha pessoal ou e-mail; o ID não é autenticação resistente a cópia. Isso atende ao escopo de igreja pequena e confiável acordado. Operações no servidor são limitadas pelas permissões registradas por ID.
- A consulta a histórico e catálogo continua disponível sem liberação, conforme o acesso básico de Membro.
- O painel separado legado ainda contém o fluxo de senha administrativa e sessão temporária; a **Minha área** não usa esse fluxo. A senha compartilhada só serve para a liberação inicial e não concede acesso administrativo nem aprova mudanças posteriores de perfil.
- Mudanças administrativas são percebidas quando o aplicativo sincroniza, inclusive ao voltar à tela ou a cada minuto enquanto aberto.
- O módulo de limpeza anual do histórico continua separado e **não foi instalado**.
