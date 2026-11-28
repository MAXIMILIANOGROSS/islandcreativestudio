# Windows: descarga y compila el motor ae-motion v2.27.2 (MIT) en app\vendor\ae-motion-mcp.
$ErrorActionPreference = "Stop"
$Version = "v2.27.2"
$Root = Split-Path -Parent $PSScriptRoot
$Tmp = Join-Path $env:TEMP ("ae-motion-" + [guid]::NewGuid())
git clone --depth 1 --branch $Version https://github.com/dha-aa/ae-motion $Tmp
Push-Location $Tmp
npm ci; if ($LASTEXITCODE -ne 0) { npm install }
npm run build
Pop-Location
$Dest = Join-Path $Root "app\vendor\ae-motion-mcp"
if (Test-Path $Dest) { Remove-Item -Recurse -Force $Dest }
New-Item -ItemType Directory -Force $Dest | Out-Null
foreach ($i in "dist","panel","package.json","README.md","LICENSE") { Copy-Item -Recurse (Join-Path $Tmp $i) $Dest }
Write-Host "ae-motion $Version instalado en $Dest"
