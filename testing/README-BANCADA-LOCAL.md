# ⚠️ ARQUIVADO — não utilizar como caminho atual

**Decisão mais recente (13/12/2026):** o Testing será publicado como HTML no Google Drive por um Apps Script de testes, sem servidor local e sem botão de atualização. Este documento e os arquivos Python/PowerShell relacionados permanecem apenas como histórico. Veja `docs/APPS-SCRIPT-TESTING.md` e `testing/apps-script-testing.gs`.

---

# Bancada Testing local (proposta executável)

Na branch `testing`, execute `powershell -ExecutionPolicy Bypass -File .\testing\iniciar-testing.ps1` a partir da pasta clonada. Abra **http://127.0.0.1:8765/**.

## O que funciona
- Servidor Python local (somente loopback `127.0.0.1`).
- Botão para consultar `testing` no GitHub e instalar a versão no diretório isolado `.testing-local/workspace`.
- Download validado com limite, lista permitida de arquivos, extração temporária e atualização sem tocar nos arquivos originais ou no histórico.
- Revisor experimental, que usa armazenamento local ao abrir sem Apps Script.
- Status de versão em `.testing-local/version.json`.

## O que **não** está pronto
- Não integra o site principal à planilha fictícia, nem ao Apps Script Testing.
- O servidor **bloqueia** explicitamente abrir `/workspace/index.html` para impedir que o código antigo contacte o backend oficial.
- A atualização automática somente substitui cópias locais dos arquivos; não mexe em GitHub `main`, Drive, Apps Script ou planilhas.
- O projeto Apps Script Testing e a planilha isolada ainda precisam ser criados e testados.

## Segurança e evolução
Usar um repositório Git clonado na branch Testing. O botão não atualiza os arquivos da própria pasta do clone; atualiza a cópia local `.testing-local/workspace`. Dados de teste ficarão em `.testing-local` (fora do versionamento). Ao conectar o backend de teste, inspecionar qualquer URL hardcoded no frontend e provar com uma gravação fictícia que só a planilha de teste muda.

Requisitos: Python 3.9+ (stdlib); internet apenas para verificar/baixar atualizações. O painel funciona sem internet após iniciado.

## Próxima etapa
Preparar frontend Testing usando os arquivos de `.testing-local/workspace` e a URL do Apps Script **Testing**, sem cair de volta no backend Stable. Então liberar um endpoint seguro para a interface completa.
