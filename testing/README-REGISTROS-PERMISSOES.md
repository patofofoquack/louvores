# Louvores — cadastro por celular e permissões online (Testing)

**Status:** código salvo no GitHub Testing e HTMLs de Testing atualizados no Drive. **O Apps Script não foi implantado/atualizado nesta etapa.** Logo, o fluxo real de cadastro e permissões ainda não estará funcional até instalar o backend novo. **Live não foi alterado.**

## Modelo acordado

- A tela inicial mantém os quatro perfis: Instrumentista, Projeção, Obreiro, Membro.
- A pessoa informa o nome uma vez; nome, escolha, edição da coletânea e ID do aparelho são guardados no navegador (localStorage).
- O primeiro registro de quem já tinha dados locais anteriores à atualização é liberado automaticamente. Quem não tinha dados anteriores permanece pendente.
- A migração não depende de janela de cadastro aberto; a elegibilidade local é verificada uma vez, antes dos novos dados.
- Um aparelho já registrado e liberado mantém seu acesso depois do encerramento. Registros desativados não são reativados automaticamente.
- **Duas formas de liberar:** aprovação pelo administrador no painel; ou alguém informa a senha compartilhada de liberação no celular novo.
- Depois da liberação, o servidor retorna as permissões por dispositivo; edições normais **não pedem senha**.
- O painel do administrador permite personalizar permissões, alterar o perfil, desativar o registro e transferir permissões de um aparelho antigo para um novo (o antigo é desativado).
- A transferência mantém o nome novo e copia o perfil/permissões do antigo.
- O autor do repertório é gravado no culto ao salvar e permanece no Histórico.
- Uma pessoa pode se registrar outra vez em outro aparelho; não há login por email ou recuperação automática.

## Minha área (Testing)

- Acesso pelo ícone discreto de pessoa no cabeçalho, ao lado do estado Online; **não cria quinta aba**.
- Permite atualizar o nome online e selecionar o perfil desejado. Alterações persistem no registro do aparelho.
- A seleção de perfil atualiza somente `perfil_solicitado`; **não eleva nem remove permissões** nem muda o perfil efetivamente autorizado. O administrador ajustará estes dados quando necessário.
- O painel administrativo ainda é um HTML separado, não está integrado à Minha área nem implantado.
- **Migração:** na primeira abertura da versão nova, o cliente congela se havia dados locais anteriores; somente esses aparelhos recebem liberação automática no primeiro registro. Novos permanecem pendentes mesmo em retornos posteriores. O backend não usa mais fase de cadastros automaticamente abertos.

## Arquivos

- `testing/app-testing-2027.html`: identidade local, registro, estado pendente, liberação por senha, sincronização e UI orientada às permissões recebidas.
- `testing/painel-permissoes.html`: seção **Registros reais do Testing** no topo; mantém embaixo os protótipos fictícios isolados.
- `testing/Code-TESTING-REGISTROS.gs`: backend **completo**, derivado do código Apps Script Testing fornecido em 14/12/2026, com rotas para registro, senha, administração e validação das operações de escrita.

## Preparação do Apps Script Testing (quando for possível)

1. Abrir **apenas o projeto Apps Script Testing independente**, conferir que ele aponta para a planilha Testing `1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY`. NÃO abrir nem publicar no projeto Live.
2. Comparar o backend atualmente implantado com `Code-TESTING-REGISTROS.gs`, pois este arquivo foi derivado da base disponível em 14/12/2026 e **não teve comparação com uma versão implantada ao vivo**. Preservar qualquer mudança mais recente antes de substituir o arquivo.
3. No projeto Testing, configurar **Propriedades do script**:
   - `LOUVORES_PIN`: senha compartilhada de liberação, 12 ou mais caracteres. Se já existir, pode ser reutilizada.
   - `LOUVORES_ADMIN_PIN`: **senha distinta**, exclusiva do administrador, 12 ou mais caracteres.
   - `LOUVORES_CADASTRO_INICIAL_ABERTO`: inicialmente deixar sem definir ou `true` para liberar todos os primeiros cadastros. Definir `false` quando quiser passar para a aprovação por senha ou administrador. **Importante:** enquanto estiver aberto, qualquer novo cadastro será aprovado automaticamente, inclusive de quem nunca usou o aplicativo.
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
- O painel guarda a senha administrativa somente em memória enquanto a página está aberta, e usa sessão temporária para listar registros. A senha compartilhada autoriza **somente o perfil solicitado** e não concede acesso administrativo.
- Mudanças administrativas são percebidas quando o aplicativo sincroniza, inclusive ao voltar à tela ou a cada minuto enquanto aberto.
- O módulo de limpeza anual do histórico continua separado e **não foi instalado**.
