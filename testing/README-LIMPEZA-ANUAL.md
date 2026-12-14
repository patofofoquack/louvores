# Louvores — limpeza anual do Histórico (Testing)

**Estado:** implementado no código do ramo `testing`; **não implantado nem agendado no Apps Script**. Nenhuma linha foi apagada.

Arquivo: [limpeza-historico-testing.gs](./limpeza-historico-testing.gs)

## Contrato

- Examina apenas a planilha **Testing**, ID `1zgshPP3vs8dzVjb06yoTFvDfzvjQssSFaYGQGkYt0JY`.
- Remove cultos **com data anterior à data de um ano civil atrás** (a data-limite não é excluída).
- Preserva cultos com coluna **especial** marcada como verdadeira, sem prazo.
- Remove os louvores associados aos cultos excluídos, sem tocar no catálogo.
- Valida as datas e interrompe em caso de IDs duplicados.
- Faz **backup integral da planilha** antes de qualquer exclusão e confirma as abas, contagens de linhas e IDs elegíveis no backup.
- Usa `LockService` para evitar duas execuções simultâneas.
- Se não houver candidatos, não cria backup e não altera nada.
- A simulação retorna a lista de IDs e datas, sem alterar a planilha.

## Instalar somente no projeto Apps Script Testing

1. Verificar que o projeto aberto é **Testing independente**, nunca Live.
2. Acrescentar o conteúdo do módulo `limpeza-historico-testing.gs` ao código do Testing atual. Não substituir o backend principal inteiro por um arquivo anterior.
3. Executar **`preverLimpezaAnualTesting()`** e conferir todos os cultos elegíveis e especiais protegidos.
4. Conferir que o usuário do Apps Script consegue copiar e ler a planilha Testing pelo Drive.
5. Executar **`instalarLimpezaAnualTesting()`** uma única vez para criar o gatilho diário próximo das 03h, horário configurado no Apps Script. Esse instalador não apaga dados.
6. Para desligar, executar **`desinstalarLimpezaAnualTesting()`**.

A primeira execução automática ocorre quando o gatilho diário rodar; ela criará o backup e só depois excluirá os cultos vencidos. **Não executar `limparCultosAntigosTesting()` manualmente sem revisar a prévia.**

## Conferências locais realizadas

- Sintaxe JavaScript válida.
- Culto com data anterior ao corte: elegível.
- Culto exatamente na data-limite: preservado.
- Culto especial antigo: preservado.
- Data impossível (30/02): rejeitada.
- Não foram executadas operações reais com Apps Script nem com a planilha Testing.

**Importante:** o backend preexistente trazia funções `limparCultosAntigos` e `instalarLimpezaAnual` que abortavam intencionalmente. Este módulo usa **nomes diferentes**, sem reativar aqueles métodos antigos acidentalmente.

**Live:** nenhuma alteração.
