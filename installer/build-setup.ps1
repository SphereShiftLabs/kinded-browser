# Build a private test EXE by default. -Production requires the trusted signing identity.
param([switch]$Production, [string]$Signer, [string]$TimestampServer, [string]$UpdatePublicKey)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot 'sign.ps1')
if ($Production) { $cert = Get-KindedSigner $Signer; if (!$TimestampServer) { throw 'Missing timestamp server' } }
elseif ($Signer) { throw 'Use -Production when signing a release' }
$version = (Get-Content (Join-Path $root 'kinded-core\manifest.json') -Raw | ConvertFrom-Json).version
$engine = (Get-Content (Join-Path $root 'stable-runtime.json') -Raw | ConvertFrom-Json).version
if ($Production -and $UpdatePublicKey) { throw 'Use one release signing mode' }
& (Join-Path $PSScriptRoot 'build-package.ps1') -Signer $Signer -TimestampServer $TimestampServer -UpdatePublicKey $UpdatePublicKey
$pkg = Join-Path $root "dist\Kinded-$version"
$out = Join-Path $root ("dist\release-$version-" + [guid]::NewGuid().ToString('N').Substring(0,8))
New-Item -ItemType Directory -Path $out | Out-Null
$zip = Join-Path $out 'browser.zip'
$exe = if ($Production) { Join-Path $out 'Kinded-Setup.exe' } else { Join-Path $out "Kinded-$version-Windows-Test.exe" }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($pkg,$zip,[IO.Compression.CompressionLevel]::Optimal,$false)
$src = Join-Path $out 'Setup.cs'
$policy = if ($Production) { 'Kinded checks for signed release notices. You decide when to install updates.' } else { 'This unsigned test build needs manual updates. For local testing only.' }
if ($UpdatePublicKey) { $policy = 'Unsigned Windows build. Kinded checks for authenticated notices. Installing updates is manual.' }
$code = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'Setup.cs')).Replace('ARCHIVE_HASH',(Get-FileHash -LiteralPath $zip).Hash).Replace('APP_VERSION',$version).Replace('UPDATE_POLICY',$policy)
[IO.File]::WriteAllText($src,$code,[Text.Encoding]::UTF8)
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$icon = Join-Path $pkg 'app\kinded.ico'
& $compiler /nologo /target:winexe /platform:x64 /optimize+ "/out:$exe" "/win32icon:$icon" "/resource:$zip,browser.zip" /reference:System.IO.Compression.dll /reference:System.IO.Compression.FileSystem.dll /reference:System.Windows.Forms.dll /reference:System.Drawing.dll $src
if ($LASTEXITCODE -ne 0) { throw 'Setup compilation failed' }
if ($Production) {
  Set-KindedSignature $exe $cert $TimestampServer
  $key = [Security.Cryptography.X509Certificates.RSACertificateExtensions]::GetRSAPrivateKey($cert)
  if (!$key -or $key.KeySize -lt 2048) { throw 'RSA signing provider required for the release notice' }
  $notice = [ordered]@{ product='Kinded-Windows-x64'; version=$version; chromium=$engine; sha256=(Get-FileHash $exe).Hash.ToLower(); expires=[DateTimeOffset]::UtcNow.AddDays(45).ToUnixTimeMilliseconds() } | ConvertTo-Json -Compress
  $bytes = [Text.Encoding]::UTF8.GetBytes($notice)
  $sig = $key.SignData($bytes,[Security.Cryptography.HashAlgorithmName]::SHA256,[Security.Cryptography.RSASignaturePadding]::Pkcs1)
  [IO.File]::WriteAllText((Join-Path $out 'Kinded-Windows.json'),(@{notice=$notice; signature=[Convert]::ToBase64String($sig)} | ConvertTo-Json -Compress))
}
Write-Host "Created $exe"
Get-FileHash -LiteralPath $exe | Format-List
