# Louvores — pré-fechamento do Testing (15/12/2026)

**Escopo:** revisão de preparação, **sem publicar na main nem no Live**. O HTML atualmente servido no Drive Testing permanece a versão de interface aprovada (cabeçalho centralizado); as alterações desta rodada no backend GitHub **não estão implantadas** no Apps Script.

## Verificações efetivamente realizadas

- GitHub: a comparação `main...testing` mostra **279 commits à frente e zero atrás** na inspeção inicial, com 48 arquivos alterados/adicionados. A maior parte das adições fica em `testing/` e `docs/`. **Não é seguro mesclar tudo cegamente**; o deploy oficial deverá selecionar artefatos de produção e preservar os endpoints.
- Testes automatizados na branch Testing: workflow **Testing — regras do catálogo** concluído com sucesso após a inclusão da proteção da migração, commit `69b7cc6`. Isso valida regras estáticas e testes isolados, **não** o navegador nem o Apps Script em execução.
- **Backup da planilha Testing** criado em 15/12/2026: [abrir cópia](https://docs.google.com/spreadsheets/d/1KQy72tkUOabpjY7ZX9SfnFLYfYeffvhX5M2q6WAGJBc/edit). É uma cópia independente; nenhum registro foi excluído.
- **Backup do HTML Testing** criado em 15/12/2026: [abrir cópia](https://drive.google.com/file/d/1Cmo9dazhOYmGjnkXL4cpoBUoy5lJJKxu/view). A cópia não substituiu o link já usado no celular.
- **Prévia independente da limpeza anual**, leitura direta da aba **Cultos** da planilha Testing: **25 cultos**, datas de **16/11/2026 a 13/12/2026**, **1 especial**, sem IDs duplicados. Corte na data 15/12/2026: excluir **somente datas anteriores a 15/12/2025**. **Resultado: nenhum candidato à exclusão**. Não foi executado o gatilho nem a função de exclusão. Este cálculo é uma auditoria com os dados lidos, não a execução de `preverLimpezaAnualTesting()` dentro do Apps Script.

## Correção de segurança

A rota de registro do backend Testing antes aceitava `migracaoLegada=true` do navegador durante uma janela controlada por data. **Essa marca pode ser falsificada**; uma janela aberta permitiria liberar aparelhos novos sem aprovação.

O backend em GitHub Testing agora exige **as três condições simultâneas**:

1. `migracaoLegada === true` no envio;
2. janela `LOUV_TESTING_LEGACY_MIGRATION_UNTIL` aberta no servidor;
3. aparelho presente na lista de IDs confiáveis `LOUV_TESTING_LEGACY_DEVICE_IDS_V1`, propriedade do Apps Script contendo JSON de IDs existentes, por exemplo `["dev_...", "dev_..."]`.

**Padrão seguro:** propriedade ausente ou JSON inválido = lista vazia = ninguém ganha liberação automática. Cadastros já aprovados **não são removidos**. **Este backend precisa ser instalado e implantado no Apps Script Testing para a correção entrar em vigor**. A lista confiável não deve ser construída a partir de alegações de aparelhos novos. Se os usuários antigos já foram migrados, **não preencher a lista**; simplesmente encerrar/remover a janela de migração.

## Decisões respeitadas

- Sem repetir testes de funcionalidades já aprovados nem cenários improváveis de duas pessoas editando o mesmo culto.
- Não reabrir o Revisor de Letras; não alterar catálogo 2018/2027 ou Histórico confirmado só por parecer estranho.
- Não remover simuladores da base atual às cegas: os scripts e a interface ainda possuem referências cruzadas de inicialização. A limpeza de código exige separar rigorosamente os módulos e verificar navegação/permissões antes de substituir a versão aprovada no Drive.
- Manter limpeza automática **desligada** até ativação deliberada; preservar especiais, prévia e backup.
- **Live e main intocados**.

## Portões finais para publicação

1. Aplicar o backend atualizado **somente ao Apps Script Testing**, conferir `verificarTesting()` e implantar nova versão; garantir que a janela de migração automática esteja fechada, se não mais necessária.
2. Gerar versão sem laboratório, validar interface e permissões; publicar no **Drive Testing** e pedir apenas conferência visual breve.
3. Fazer cópia independente do estado **Live** antes da troca e preparar rollback. Não copiar `Code-TESTING-COMPLETO.gs` literalmente para produção: ele contém guardas/IDs exclusivos de Testing.
4. Conferir a resposta de gravação em uma lista normal e a recuperação de pendência, se houver ocorrência real; evitar reenvio automático.
5. Merge/deploy **somente com autorização explícita**.
