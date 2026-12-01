# Thin wrapper for Windows PowerShell: checks Node 20+ and runs install.mjs with the same arguments.
$ErrorActionPreference = 'Stop'
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Error 'Node.js 20+ non trovato nel PATH. Installalo da https://nodejs.org e riprova.'
  exit 1
}
$major = [int](& node -p 'process.versions.node.split(".")[0]')
if ($major -lt 20) {
  Write-Error "Serve Node.js 20 o superiore (trovato $(& node -v))."
  exit 1
}
& node (Join-Path $PSScriptRoot 'install.mjs') @args
exit $LASTEXITCODE
