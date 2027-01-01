# Builds the Kinded installer folder: dist\Kinded-<version>\ with app\ (pinned
# stable Chromium + Kinded.exe + kinded-core), install.ps1, uninstall.ps1 and
# "Install Kinded.cmd". Leaves out backups, logs and Chromium's own caches.
param([string]$OutRoot = (Join-Path (Split-Path $PSScriptRoot -Parent) 'dist'), [string]$Signer, [string]$TimestampServer, [string]$UpdatePublicKey)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
. (Join-Path $root 'resolve-runtime.ps1')
$binary = Get-KindedRuntime                     # verifies the pinned checksum
$chromeBin = Split-Path $binary -Parent
$ext = Join-Path $root 'kinded-core'
$manifest = Get-Content -LiteralPath (Join-Path $ext 'manifest.json') -Raw | ConvertFrom-Json
if (-not $manifest.key) { throw 'Kinded core has no permanent key; refusing to package' }
$out = Join-Path $OutRoot ("Kinded-" + $manifest.version)
$out = [IO.Path]::GetFullPath($out)
if ($manifest.version -notmatch '^\d+\.\d+\.\d+(\.\d+)?$' -or (Split-Path $out -Parent) -ne [IO.Path]::GetFullPath($OutRoot).TrimEnd('\')) { throw 'Unexpected output folder' }
if (Test-Path -LiteralPath $out) {
  if (!(Test-Path -LiteralPath (Join-Path $out 'SHA256SUMS.txt')) -or ((Get-Item -LiteralPath $out).Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Not a Kinded package folder' }
  Rename-Item -LiteralPath $out -NewName ((Split-Path $out -Leaf) + '-prior-' + [guid]::NewGuid().ToString('N').Substring(0,8))
}
$app = Join-Path $out 'app'
New-Item -ItemType Directory -Force -Path $app | Out-Null

function Copy-Clean([string]$from, [string]$to, [string[]]$skipDirs) {
  $fromFull = (Get-Item -LiteralPath $from).FullName.TrimEnd('\')
  Get-ChildItem -LiteralPath $fromFull -Recurse -File -Force | ForEach-Object {
    $rel = $_.FullName.Substring($fromFull.Length + 1)
    if ($_.Name -match '\.bak' -or $_.Name -eq 'debug.log') { return }
    if ($_.Attributes -band [IO.FileAttributes]::ReparsePoint -or $_.Name -match '\.(pem|pfx|p12|key|env|sqlite|log|tmp)$') { throw "Unexpected package input: $rel" }
    foreach ($d in $skipDirs) { if ($rel -like "$d\*") { return } }
    $dest = Join-Path $to $rel
    $dir = Split-Path $dest -Parent
    if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    Copy-Item -LiteralPath $_.FullName -Destination $dest
  }
}
Copy-Clean $chromeBin (Join-Path $app 'Chrome-bin') @()
Copy-Item -LiteralPath (Join-Path $root 'initial_preferences.json') -Destination (Join-Path $app 'Chrome-bin\initial_preferences') -Force
Copy-Clean $ext (Join-Path $app 'kinded-core') @('_metadata')
$icoDest = Join-Path $app 'kinded.ico'
Copy-Item -LiteralPath (Join-Path $root 'assets\Kinded-Image-2.ico') -Destination $icoDest
$launcherSrc = Join-Path $env:TEMP ('KindedLauncher-' + [guid]::NewGuid().ToString('N') + '.cs')
try {
  $launcherCode = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'KindedLauncher.cs')).Replace('APP_VERSION', $manifest.version)
  [IO.File]::WriteAllText($launcherSrc, $launcherCode, [Text.Encoding]::UTF8)
  $compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
  $launcherExe = Join-Path $app 'Kinded.exe'
  & $compiler /nologo /target:winexe /platform:x64 /optimize+ "/out:$launcherExe" "/win32icon:$icoDest" /reference:System.Web.Extensions.dll /reference:System.Windows.Forms.dll $launcherSrc (Join-Path $PSScriptRoot 'KindedIdentity.cs')
  if ($LASTEXITCODE -ne 0) { throw 'Kinded.exe compilation failed' }
} finally {
  Remove-Item -LiteralPath $launcherSrc -Force -ErrorAction SilentlyContinue
}
# Replace Start Menu VisualElements tiles and patch chrome.exe's embedded taskbar icon with Kinded's Shield
$logo150 = Join-Path $root 'assets\Logo-150.png'
$logo70  = Join-Path $root 'assets\SmallLogo-70.png'
Get-ChildItem -LiteralPath (Join-Path $app 'Chrome-bin') -Recurse -Directory -Filter 'VisualElements' -ErrorAction SilentlyContinue | ForEach-Object {
  if (Test-Path -LiteralPath $logo150) { Copy-Item -LiteralPath $logo150 -Destination (Join-Path $_.FullName 'Logo.png') -Force }
  if (Test-Path -LiteralPath $logo70)  { Copy-Item -LiteralPath $logo70  -Destination (Join-Path $_.FullName 'SmallLogo.png') -Force }
}
$copiedChrome = Join-Path $app 'Chrome-bin\chrome.exe'
$rceditExe = Join-Path $PSScriptRoot 'tools\rcedit-x64.exe'
if (Test-Path -LiteralPath $rceditExe) {
  & $rceditExe $copiedChrome --set-icon $icoDest --set-version-string ProductName "Kinded Browser" --set-version-string FileDescription "Kinded Browser"
  if ($LASTEXITCODE -ne 0) { throw 'rcedit icon patch failed' }
}
foreach ($f in 'install.ps1', 'uninstall.ps1') { Copy-Item -LiteralPath (Join-Path $PSScriptRoot $f) -Destination $out }
@'
@echo off
echo Installing Kinded for this Windows user (no admin needed)...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
pause
'@ | Set-Content -LiteralPath (Join-Path $out 'Install Kinded.cmd') -Encoding ASCII

if ($Signer) {
  . (Join-Path $PSScriptRoot 'sign.ps1')
  $cert = Get-KindedSigner $Signer
  Set-KindedSignature (Join-Path $app 'Kinded.exe') $cert $TimestampServer
  foreach ($file in 'install.ps1','uninstall.ps1') { Set-KindedSignature (Join-Path $out $file) $cert $TimestampServer }
  $rsa = [Security.Cryptography.X509Certificates.RSACertificateExtensions]::GetRSAPublicKey($cert)
  $key = $rsa.ExportParameters($false)
  $pin = @{ kty='RSA'; n=(ConvertTo-KindedBase64 $key.Modulus); e=(ConvertTo-KindedBase64 $key.Exponent) }
  [IO.File]::WriteAllText((Join-Path $app 'kinded-core\release-key.json'),($pin | ConvertTo-Json -Compress))
}
if ($UpdatePublicKey) {
  $pin = Get-Content -LiteralPath $UpdatePublicKey -Raw | ConvertFrom-Json
  if ($pin.kty -ne 'RSA' -or $pin.e -ne 'AQAB' -or $pin.n -notmatch '^[a-zA-Z0-9_-]{512,1024}$' -or $pin.d) { throw 'Expected an RSA public update key of at least 3072 bits' }
  [IO.File]::WriteAllText((Join-Path $app 'kinded-core\release-key.json'),(@{kty='RSA';n=$pin.n;e=$pin.e} | ConvertTo-Json -Compress))
}
# Checksums of every file, so a copied installer can be checked before running.
$sums = Get-ChildItem -LiteralPath $out -Recurse -File | Where-Object Name -ne 'SHA256SUMS.txt' | ForEach-Object {
  "{0}  {1}" -f (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLower(), $_.FullName.Substring($out.Length + 1)
}
$sums | Set-Content -LiteralPath (Join-Path $out 'SHA256SUMS.txt') -Encoding UTF8
$mb = [math]::Round((Get-ChildItem -LiteralPath $out -Recurse -File | Measure-Object Length -Sum).Sum / 1MB)
Write-Host "Built $out ($mb MB, $($sums.Count) files)"
