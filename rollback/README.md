# Louvores — volta rápida para o Live anterior

**Estado em 15/12/2026:** mecanismo de reversão **implementado no ramo `testing`**, mas ainda **não armado/testado com credenciais de produção**. **Não considerar pronto para emergência** até executar os passos de preparação e a checagem real. Nenhuma publicação no Live foi feita.

## O que já está salvo

| Proteção | Estado |
| --- | --- |
| Código PWA Live anterior | Commit imutável `5853f506539be4bfe49fcd973faab4b4d7c4f932` da branch `main` (arquivos na raiz) |
| Backup da planilha Live | [Cópia independente de 15/12/2026](https://docs.google.com/spreadsheets/d/1KHmhttDrfrIV-hiylPqEf_h3D7VRpTQ7ukIm32e4tm8/edit) |
| Backup do HTML Testing | [Cópia de 15/12/2026](https://drive.google.com/file/d/1Cmo9dazhOYmGjnkXL4cpoBUoy5lJJKxu/view) — **não é backup do Live** |
| Backend Live implantado | Versão imutável pode ser reativada pelo Apps Script; **número ainda precisa ser capturado antes da migração** |
| Estado local do rollback | Ainda não criado; depende da autenticação Google/GitHub e execução de `prepare` |

**Conferência independente da cópia:** comparação da aba `Cultos` no original Live e no backup: **26 registros preenchidos em cada**, mesmo primeiro ID (`PRINT-2026-11-16-A`) e mesmo último ID (`r1d9ec5ed-5787-4d95-9444-89d620016ee7`). Isso valida os limites e a contagem, não uma comparação célula por célula das três abas.\n\nA planilha Live original é `18-m8tmq9eFeDKZU6RMzvncwmywgN4qiihGCANOMPHec`. O script Live conhecido é `1gcfNPV2CkCYijeoxYZ1y4JE56142blZNYaQqEPF0OCiBIh0CFomvd390`. O endpoint Live atual conferido em `main/index.html` é `AKfycbz3zHDc2w_2ty5_KxnR4sLt7CyiIoRYl8_dfChsSJNcesUepkiJ8IGI88sJDv3ilU92`. **Esses identificadores precisam bater com a implantação real** antes de armar a reversão.

## O que o processo faz

Depois de uma configuração **única** de credenciais e um comando `prepare` executado **antes** da migração, `scripts/rollback-live.ps1` executa a restauração em uma única operação. Ele:

1. Consulta o Google Apps Script e GitHub; confere os IDs e a existência da versão antiga.
2. Reaponta **a implantação Live existente** para a versão antiga imutável do backend. A URL do Apps Script não muda.
3. Restaura, **em um único commit novo**, os arquivos públicos da PWA da `main`: `index.html`, `sw.js`, `manifest.webmanifest`, `catalogo.json`, `icon-192.png`, `icon-512.png`. Não força rewind da branch e não apaga commits novos.
4. Confere a versão implantada do Apps Script. Se a publicação falhar antes de restaurar a PWA, tenta voltar à versão do servidor anterior ao comando; falhas parciais exigem inspeção.
5. **Não substitui a planilha Live**, para não perder os cultos criados após a migração.

**Não é uma transação atômica:** Google e GitHub são serviços distintos. Pode ocorrer falha parcial, e os caches da PWA podem demorar a refletir a reversão. É preciso conferir o resultado real após o comando.

## Configuração única antes de migrar (ainda pendente)

Requisitos: Node.js **20 ou superior**, computador Windows com PowerShell e acesso ao repositório `patofofoquack/louvores`; GitHub token com permissão **Contents: read/write**; credencial OAuth2 **de usuário**, com autorização para **Google Apps Script API e Google Drive API** (escopos `https://www.googleapis.com/auth/script.deployments`, `https://www.googleapis.com/auth/script.projects.readonly` e `https://www.googleapis.com/auth/drive.metadata.readonly`). Autorizar as APIs no Google Cloud do cliente OAuth e obter `client_id`, `client_secret` e `refresh_token` com consentimento offline. Essas credenciais **não** devem aparecer em GitHub, chat ou arquivos versionados.

Expor **apenas no ambiente local**, com nomes:

- `GITHUB_TOKEN`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REFRESH_TOKEN`

Na raiz do clone local da branch `testing`, **antes de qualquer mudança na produção**:

```powershell
node scripts/rollback-live.mjs prepare
node scripts/rollback-live.mjs check
```

`prepare` só funciona enquanto a `main` estiver exatamente no commit anterior à migração. Ele consulta a versão **efetivamente implantada** no Apps Script e salva `rollback/.live-rollback-state.json` (manifesto da reversão) e `rollback/private/live-script-published.json` (cópia local do código publicado). **Guardar os dois fora do repositório também**, em local seguro. Eles são ignorados pelo Git. Não rodar novamente `prepare` depois de publicar a versão nova.

Só declarar o rollback operacional depois que `check` completar sem erros e os arquivos locais forem guardados.

## Emergência: uma execução

Em um PowerShell aberto **na raiz da cópia local**:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/rollback-live.ps1
```

Alternativa:

```powershell
node scripts/rollback-live.mjs restore --confirm=RESTAURAR_LIVE
```

A restauração exige que as credenciais continuem válidas e que a branch `main` aceite o commit. **Não repetir cegamente** caso um serviço falhe.

## Regra de ouro

**Rollback do código não é restauração da planilha.** A cópia do Google Sheets é recuperação de desastre, a ser feita manualmente e com comparação de registros para não apagar repertórios recentes. **Nunca** sobrescrever automaticamente `18-m8tmq9eFeDKZU6RMzvncwmywgN4qiihGCANOMPHec` com o backup.

A execução da PWA segue o cache de cada dispositivo. O script preserva a URL pública e a URL do Apps Script, mas **não garante atualização instantânea de clientes offline**.

## Fontes oficiais para a estratégia

- Google Apps Script API `projects.deployments.update`: https://developers.google.com/apps-script/api/reference/rest/v1/projects.deployments/update
- Google Apps Script — gerenciamento de implantações: https://developers.google.com/apps-script/api/how-tos/manage-deployments
- GitHub Git Data API — trees, commits e refs: https://docs.github.com/en/rest/git
