# Iniciar pela pasta do repositório (branch testing).
# Requer Python 3.9+ instalado no Windows.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
if (Get-Command py -ErrorAction SilentlyContinue) {
  & py -3 (Join-Path $PSScriptRoot 'local-server.py')
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
  & python (Join-Path $PSScriptRoot 'local-server.py')
} else {
  Write-Error 'Python 3.9+ não encontrado. Instale Python para usar o servidor local.'
}
