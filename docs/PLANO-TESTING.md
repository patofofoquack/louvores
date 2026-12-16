# Lista de Louvores — bancada Testing

> **Retomada adicional — Revisor de Letras (15/12/2026):** o trabalho de revisão CC–150, catálogo de comandos, capitalização contextual de nomes divinos e proteção de confirmações está consolidado em [REVISOR-LETRAS-2027.md](REVISOR-LETRAS-2027.md). O Revisor vive no **Drive** (HTML e JSON específicos), não no `main/index.html`. Comandos novos devem ser incorporados ao menu de inserção e ao editor ✎, preferindo padrões parametrizáveis (`Coro (Nx)`). Ainda pendem BIS/H/M/T, confirmação visual da interface, sincronização após modificações externas e a leva 151–225. Esta nota não afirma nova implantação Apps Script.


## Retomada — fechamento da publicação Live (15/12/2026)

**Passagem de bastão, sem executar nova implantação nesta atualização documental.** O aplicativo passou da fase de promoção: o PR #1 foi mesclado em `main` e o responsável informou ter publicado o backend Live. Em seguida a Sofia D. Mobile fez ajustes de interface na `main`; último frontend verificado nesta rodada: `bda55bd`. O GitHub confirma os commits, mas não confirma qual versão do Apps Script está atualmente implantada.

- **Perfil x administração:** a função real de Diego é **Instrumentista**. A administração é acesso adicional discreto, não um quinto perfil, e usuários comuns não devem ver menções a administrador, responsável pela aprovação ou hierarquia. Aviso de espera: **“Aguarde autorização.”**
- **Permissões acordadas:** Instrumentista e Projeção com todas; Obreiro pode ver/montar lista, ver Histórico e Catálogo, compartilhar imagem, mas não editar Histórico/Catálogo, gerenciar após a Palavra, encerrar/cancelar, visualizar após a Palavra nem receber avisos; Membro somente Histórico e Catálogo. Padrões e exceções pessoais continuam vinculados ao backend.
- **Interface Live refinada:** cabeçalho e botão Voltar alinhados, seta do seletor “Perfil desejado” ajustada, seta dos cartões de pessoas reduzida. Painel branco de “Aguardando repertório” e “Culto encerrado” ampliado para cerca de 72% da altura da tela, sem aumentar símbolo ou fontes. São mudanças de HTML/CSS na `main`, sem alteração de planilhas.
- **Cadastro existente / primeira entrada:** decisão final do responsável: quem já tinha **perfil salvo no navegador anterior** informa somente seu nome, preserva o perfil e é liberado sem aprovação; aparelho sem perfil anterior informa nome e escolhe perfil, ficando em **“Aguarde autorização.”** O frontend `main` já foi adaptado (commits `08af632` e `bda55bd`); o backend correspondente foi preparado em `testing/release/Code-LIVE-PREPARADO.gs` (commit `95351d7`), **mas ainda precisa ser copiado e reimplantado no Apps Script Live pelo responsável**. Não apresentar o fluxo completo como operacional até essa etapa.
- **Teste do responsável:** bloqueio de nome duplicado “Diego” observado no computador; login administrativo em dois dispositivos relatado como funcional. Próxima validação em celulares da mãe e do irmão, depois num culto real: cadastro/migração, autorizações, histórico, repertório e ações após a Palavra. Testes futuros ainda não ocorreram.
- **CI:** o commit do backend de migração quebrou uma asserção antiga do workflow em `release/release-preflight.test.mjs`; o teste foi atualizado no commit `09062f7`. O workflow **Testing — regras do catálogo** desse commit concluiu **success**. Isso não é prova de implantação no Live.
- **Não mexer sem necessidade:** observar o uso normal antes de novas alterações; não ativar limpeza anual, não reprocessar Histórico nem substituir dados oficiais. Backup Live de 15/12/2026 e referência de rollback da implantação antiga (v13, conforme relato) permanecem.



## Retomada da D. Mobile — noite de 14 para 15/12/2026

**Testing já está publicado e em uso.** O histórico abaixo registra fases anteriores; não recomeçar a instalação nem repetir testes aprovados. A versão de produção continua fora desta rodada.

- **Confirmado em uso no Testing:** computador e celular foram reconhecidos como administradores; no computador, a área administrativa reapareceu após reabrir e aguardar a sincronização, sem digitar a senha novamente. Um cadastro novo entrou como Membro, com acesso de leitura ao Histórico e ao Catálogo; a bolinha azul sinalizou o pedido, e a aprovação aplicou o perfil Obreiro. Conceder **Editar catálogo** individualmente funcionou sem trocar o perfil. Quando **Ver Lista** foi retirado, a aba sumiu e a conta mudou para uma aba permitida sem recarregar. A cadeia **Ver Lista → Ver após a Palavra → Alterar após a Palavra** funcionou nos interruptores e persistiu após salvar e reabrir. O Diego também confirmou que o interruptor editado não voltou sozinho após aguardar. Não usar **Montar listas** como exemplo de permissão que Obreiro não tem por padrão.
- **Regra atual:** a senha da igreja só libera o primeiro cadastro. A autorização inicial de um aparelho administrador no Testing usa uma credencial separada, até dois aparelhos, com entrada oculta e renovação automática por aparelho já autorizado. Não pedir senha nas ações rotineiras nem na aprovação de mudanças de perfil. Excluir cadastro exige confirmação, tira a pessoa da administração e preserva a autoria e os repertórios já gravados.
- **Última alteração no aplicativo:** o [commit `e73ddac`](https://github.com/patofofoquack/louvores/commit/e73ddacfe5026ad1646ace6620f3d55c36557193) evita recalcular histórico igual ao anterior, reconstruir periodicamente a Lista quando não mudou e filtrar a pesquisa duas vezes. A consulta automática continua. Conferido: o HTML no Drive tem o mesmo conteúdo funcional que o HTML desse commit. **Essa rodada foi só HTML**, sem novo Apps Script. A melhora de resposta ao toque ainda não foi validada pelo Diego.
- **Próximo passo:** experimentar Lista, Montar e Louvores no Testing e observar quais toques e confirmações locais ainda parecem demorados. Não inferir que toda espera vem do Google Sheets, nem desabilitar sincronização para mascarar atraso. A recuperação de um envio recusado/indefinido como rascunho foi preparada; não há confirmação de recuperação real no histórico consultado. Não reenviar automaticamente nem criar uma segunda cópia.
- Consultar [o guia de cadastros e permissões](../testing/README-REGISTROS-PERMISSOES.md) para dependências, alertas e cuidados de implantação. Revisão de letras, ativação da limpeza anual e Live não foram retomados nesta rodada.

## Decisão consolidada — 14/12/2026 (antes da rodada de testes)

**UMA ÚNICA SENHA: a senha compartilhada que confirma o vínculo da pessoa com a igreja e libera o primeiro cadastro.** Esta senha não é solicitada novamente para usar funcionalidades concedidas.

- **NÃO pedir senha para montar, salvar, compartilhar, editar, apagar ou encerrar repertórios**, inclusive listas antigas e futuras. A verificação é por **permissões do aparelho no servidor**; o administrador pode conceder ou retirar essas permissões. Continua valendo a confirmação da ação destrutiva (não é senha).
- **NÃO implementar PIN de administrador nem senha para editar catálogo ou histórico.** A autorização administrativa é exclusivamente pelo aparelho cadastrado em `LOUVORES_ADMIN_DEVICE_ID`.
- A senha de liberação inicial (`LOUVORES_PIN`) permanece **exclusivamente** na rota `liberar_senha` de cadastro pendente. Mudança de perfil depois da liberação requer aprovação do administrador, nunca a senha.
- Esta decisão **substitui textos anteriores** que sugeriam PIN para datas futuras ou edições de histórico. Não retomar essa proposta sem nova solicitação explícita.
- Backend Testing de 14/12/2026: herança real por perfil adicionada com `LOUV_TESTING_ROLE_DEFAULTS_V1` no Script Properties, coluna `permissoes_excecoes` na aba `Registros`, rotas `padroes_perfis` e `admin_device_defaults`, e lista `personalizadas` por aparelho. A permissão tocada permanece independente mesmo que volte ao valor padrão; restaurar todas remove as exceções.
- Frontend Testing: salva os padrões compartilhados no servidor em vez de apenas localStorage; usa o mesmo algoritmo de herança no simulador; oferece restauração individual do padrão. Requer **implantar o backend Testing atualizado**, antes de testes reais entre dois celulares.
- Conjunto de testes locais com Apps Script/planilha simulados: herança, personalização no mesmo valor, restauração, bloqueio a não administradores, nomes únicos e senha única de liberação inicial **passaram**. Isso não substitui testar duas instalações físicas e a implantação do Apps Script.
- A limpeza anual existe com prévia, backup e exclusão segura; **gatilho ainda não ativado**, aguarda conferência da prévia na planilha Testing. O Revisor de Letras é arquivo HTML independente no Drive, e sua continuidade exige revisão textual cuidadosa (não gerar letras por aproximação).


**Estado naquela rodada:** preparação técnica; nenhum código da versão oficial foi alterado.

## Estado antes dos testes — 14/12/2026

Este resumo prevalece sobre o plano inicial abaixo quando houver divergência. **Somente Testing.** A cópia da planilha e os HTMLs de teste já existem. O código de cadastros e administração está no GitHub; a versão correspondente do backend ainda não foi implantada no Apps Script Testing nem validada de ponta a ponta no celular.

### Cadastro, permissões e Minha área

- Nome obrigatório no primeiro cadastro; alteração de nome livre. Só aparelhos com dados locais da versão antiga têm direito à migração automática. Abrir o app novamente não libera um cadastro novo.
- Cadastro novo começa pendente e tem acesso básico de Membro. A liberação inicial pode ser feita pelo administrador ou pela senha compartilhada. Depois disso, solicitar outro perfil não muda as permissões vigentes até aprovação do administrador; a senha compartilhada não aprova essa troca.
- **Minha área** abre pelo ícone de pessoa no cabeçalho, sem criar uma aba. No aparelho administrador, mostra cadastros e solicitações, permite aprovar, editar permissões, desativar os demais cadastros e transferir um cadastro para outro aparelho. A administração pelo app não tem senha exclusiva: o aparelho é configurado no Apps Script por `LOUVORES_ADMIN_DEVICE_ID`. A troca do próprio aparelho administrador é manual.
- **Regra atual:** depois da liberação inicial não há qualquer pedido de senha, inclusive para listas futuras ou antigas; conferir as permissões concedidas no servidor.
- **Regra de herança para perfis reais:** o preset é o ponto de partida. Uma permissão intocada acompanha mudanças no padrão do perfil. Tocar no switch torna só aquela permissão independente, mesmo se voltar ao mesmo valor do padrão. Só a restauração geral limpa as personalizações. A interface é binária, sem marcador visível. Esse comportamento foi experimentado no protótipo separado; confirmar a persistência e a herança no fluxo real.

### Simulação e crédito do repertório

- Painel lateral no desktop, separado dos cadastros reais. Só o Administrador fictício é criado automaticamente e não pode ser excluído; as outras contas são criadas pelo botão **＋**. Os quatro presets são atalhos para conjuntos de permissões individuais. Membro tem apenas Histórico e Louvores, em leitura; Obreiro não deve ver nem receber as alterações de **Após a Palavra**.
- Montar **uma lista fictícia** e reaproveitá-la ao alternar entre contas ou permissões; ela some ao recarregar ou sair da simulação e não grava na planilha.
- O crédito mostra discretamente **só o nome cadastrado de quem salvou**, sem cargo, na Lista e na imagem compartilhada. A exibição está no frontend. Validar a gravação e a reabertura por outro aparelho: o nome deve continuar sendo o do autor original, não o de quem está visualizando.

### Catálogo e Revisor

- Um ID por louvor nas duas edições; cada pessoa escolhe 2018 ou 2027, com apresentação e busca próprias. Itens exclusivos da 2027 aparecem como Avulsos na edição antiga. Os Excluídos continuam selecionáveis e pesquisáveis por nome na 2027, sem disputar a pesquisa numérica com a numeração atual.
- O histórico pode ter itens personalizados sem ID de catálogo. **Como Não Entoar Teu Louvor?** fica personalizado; **Porque Deus Ama** mantém o vínculo com a entrada que se apresenta como **Na Hora da Angústia** em 2027. Não forçar um ID para todas as linhas. Para contagens e a exceção da contracapa, usar o [registro da migração](migracao-coletanea-2027.md) em vez de repetir números de uma fotografia anterior.
- No Revisor, os botões flutuantes e as setas navegam só no filtro ativo. Fora dos campos editáveis, primeiro salvar e depois trocar de louvor, sem aprovar automaticamente; dentro de um campo, a seta mantém seu uso normal. Revisão das letras pausada enquanto perfis são prioridade; cifras não entram nesta rodada.

### Antes de considerar Testing pronto

1. Seguir o [guia de cadastro e permissões](../testing/README-REGISTROS-PERMISSOES.md): conferir a planilha e o endpoint exclusivos de Testing, configurar o aparelho administrador e implantar o backend ali. Não alterar Live.
2. Em dois aparelhos fictícios, checar cadastro novo e migração legada, mudança de nome, solicitação e aprovação de perfil, permissões individuais e revogação, transferência e desativação. Confirmar que só o administrador aprova trocas de perfil.
3. Para herança, deixar a permissão de A intocada e tocar no switch de B, alternando até voltar ao mesmo valor. Mudar o padrão: só A acompanha. Restaurar B e conferir que volta a acompanhar. Testar também o crédito persistente, a pesquisa dos Excluídos e as regras de senha. A limpeza anual permanece separada e não foi instalada.

## Plano inicial (referência histórica)

## Regra de ouro
O site atualmente usado pela igreja e a planilha de histórico **não** são alvos do Testing. O branch `main` foi deixado intacto. O branch `testing` é uma cópia do repositório GitHub existente, **não uma confirmação de que o código no GitHub corresponde à implantação atual do Apps Script**. Antes de publicar, comparar ambas as versões e preservar backups do HTML, Apps Script e dados atuais.

## Decisões combinadas
- Um catálogo unificado derivado do catálogo antigo: `idInterno`, `numeroAntigo`, `numero2027`, `titulo`. Não usar a posição da linha como identidade.
- **Associações concluídas em 15/12/2026:** 732 registros da Coletânea 2027 foram encerrados no JSON oficial (710 vínculos confirmados e 22 sem correspondência). O editor e o filtro de associações foram retirados do Revisor; os resultados salvos permanecem como referência somente de leitura. Não reabrir sem solicitação. O foco atual do Revisor é a revisão das letras; cifras ficam para uma etapa futura.
- Exibição e busca por número respeitam a edição escolhida. A ordenação numérica também.
- Sem `numero2027` mas com `numeroAntigo`: categoria **Removidos**, sem numeração principal; mostrar `(Antigo nº N)` abaixo.
- Mesmo louvor, mesma identidade em ambas as edições, inclusive para histórico de utilização e indicadores de última vez.
- Conversão de números **somente Montagem e Lista**. No Histórico, guardar e apresentar um retrato imutável: números, títulos e a edição usada no registro.
- Alternador visível na Montagem e Lista. Padrão inicial: Instrumentista = antigo; Projetor = 2027; Obreiro ainda não definido. A escolha individual prevalece sobre o padrão.
- Perfil pessoal separado da função; preferências locais no Testing, sincronização por pessoa a definir quando integrar ao backend.
- Testar localmente, sem gravar no Google Sheets real. Publicação só depois da aprovação.

## Estrutura de dados proposta
```json
{
  "idInterno": "l:chave-estavel-da-coletanea-antiga",
  "numeroAntigo": 125,
  "numero2027": 347,
  "titulo": "Exemplo"
}
```
Números ausentes ficam `null`. Músicas exclusivas da edição nova recebem `idInterno` próprio, que não é um número de página nem a posição na lista. Um ID antigo existente no catálogo GitHub (`key`) deve ser mantido caso esteja realmente em uso; confirmar contra backend antes de qualquer migração.

## Pontos de atenção antes de migrar
1. Os arquivos do GitHub parecem uma versão estática com catálogo `catalogo.json`; as conversas mais recentes mencionam Apps Script e Google Sheets. Identificar e **comparar** a fonte oficial em execução antes de escolher qual será congelada.
2. Evitar duplicar/remover registros existentes por engano. A migração precisa ser reversível e não deve reescrever o histórico.
3. Evitar associação de um número antigo com dois novos (ou vice-versa), sem análise explícita.
4. Não substituir histórico real pela base fictícia do Testing.
5. O botão de atualização exigirá um pequeno processo local; o navegador sozinho não substitui arquivos do Windows. Ele será implantado depois da base de testes.

## Validação inicial disponível
`node --test testing/catalogo-unificado.test.mjs`

O módulo `testing/catalogo-unificado.mjs` já contém regras puras de numeração, ordenação, busca e validação, independentes do site oficial. **Ainda não foi acoplado à interface.**
