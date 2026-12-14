# Apps Script: Stable e Testing sem risco para a igreja

## Decisão (2026-12-13)

**Dois projetos Apps Script, duas planilhas, um repositório de código.**

Embora o Google permita implantações `/exec` e `/dev` no mesmo projeto, elas não oferecem isolamento completo do projeto (por exemplo, propriedades compartilhadas). A recomendação oficial do `clasp` para dev/staging/prod é usar projetos Apps Script distintos. Por isso, **não** usaremos a implantação de teste do projeto da igreja como nosso backend de desenvolvimento.

| Ambiente | Site | Apps Script | Planilha |
| --- | --- | --- | --- |
| Stable | publicação atual a partir de `main` (confirmar URL e configuração) | projeto atual — ID fornecido pelo usuário termina em `390` | original, histórico real |
| Testing | site local proveniente da branch `testing` | **cópia independente do Apps Script**, ainda não criada | **cópia independente da planilha**, ainda não criada |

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
6. Implantar o novo projeto Apps Script Testing como Web App e configurar apenas o frontend local Testing para sua URL.
7. Fazer as mudanças no GitHub `testing`; quando o backend mudar, o usuário recebe código Apps Script de testes para substituir no projeto **de testes**. O botão de atualização do site deverá atualizar somente código local GitHub, **não** sobrescrever automaticamente o Apps Script.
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
