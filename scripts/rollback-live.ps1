# Louvores — uma acao para reverter o Live depois da configuracao inicial.
# Nao reverte a planilha: ela contem registros criados depois da publicacao.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw 'Node.js 20+ nao encontrado.'
  }
  & node (Join-Path $PSScriptRoot 'rollback-live.mjs') restore --confirm=RESTAURAR_LIVE
  if ($LASTEXITCODE -ne 0) { throw 'Rollback interrompido. Consulte os erros acima; nao repita sem conferir o estado remoto.' }
} finally {
  Pop-Location
}
