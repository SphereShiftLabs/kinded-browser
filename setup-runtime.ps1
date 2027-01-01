# Installs the pinned stable Windows build, never a nightly. No existing profiles touched.
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'resolve-runtime.ps1')
$spec = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'stable-runtime.json') -Raw | ConvertFrom-Json
if ($spec.channel -ne 'stable' -or $spec.version -notmatch '^\d+\.\d+\.\d+\.\d+$' -or $spec.archiveSha256 -notmatch '^[a-fA-F0-9]{64}$' -or $spec.archiveUrl -notmatch '^https://github\.com/Hibbiki/chromium-win64/releases/download/v[0-9.\-r]+/chrome\.7z$') { throw 'Invalid stable runtime specification' }
$root = Join-Path $PSScriptRoot 'runtime'
$target = Join-Path $root ("stable\" + $spec.version)
if (Test-Path -LiteralPath $target) {
    Write-Host ('Using verified stable runtime: ' + (Get-KindedRuntime))
    & (Join-Path $PSScriptRoot 'install-initial-preferences.ps1')
    exit 0
}
$seven = @((Join-Path $env:ProgramFiles '7-Zip\7z.exe'), (Join-Path ${env:ProgramFiles(x86)} '7-Zip\7z.exe')) | Where-Object {Test-Path -LiteralPath $_ -PathType Leaf} | Select-Object -First 1
if (-not $seven) { $cmd = Get-Command 7z.exe -ErrorAction SilentlyContinue; if($cmd){$seven=$cmd.Source} }
if (-not $seven) { throw '7-Zip is required for the stable archive; install it, then rerun 70b.' }
$cache = Join-Path $root 'downloads'
New-Item -ItemType Directory -Force -Path $cache,(Split-Path $target -Parent) | Out-Null
$archive = Join-Path $cache ($spec.version + '-chrome.7z')
$prior = Join-Path $root ("stable-qualification\" + $spec.version + "\chrome.7z")
if (Test-Path -LiteralPath $prior) { $archive = $prior }
if (-not (Test-Path -LiteralPath $archive)) {
    $partial = "$archive.partial"
    & curl.exe --fail --location --retry 2 --continue-at - --output $partial $spec.archiveUrl
    if ($LASTEXITCODE -ne 0) { throw 'Stable download failed; existing runtime unchanged' }
    if ((Get-FileHash -LiteralPath $partial -Algorithm SHA256).Hash -ne $spec.archiveSha256) { throw 'Downloaded archive hash mismatch; refusing extraction' }
    Move-Item -LiteralPath $partial -Destination $archive
}
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $spec.archiveSha256) { throw 'Archive checksum mismatch; refusing extraction' }
$stage = Join-Path $root ('stage-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
try {
    & $seven x $archive "-o$stage" -y -bsp0 -bso0
    if ($LASTEXITCODE -ne 0) { throw 'Stable archive extraction failed' }
    $candidate = Join-Path $stage 'Chrome-bin\chrome.exe'
    if (-not (Test-Path -LiteralPath $candidate -PathType Leaf)) { throw 'Stable binary missing' }
    if ((Get-Item -LiteralPath $candidate).VersionInfo.ProductVersion -ne $spec.version -or (Get-FileHash -LiteralPath $candidate -Algorithm SHA256).Hash -ne $spec.executableSha256) { throw 'Extracted binary verification failed' }
    Move-Item -LiteralPath $stage -Destination $target
    Write-Host ('Installed stable runtime: ' + (Get-KindedRuntime))
    & (Join-Path $PSScriptRoot 'install-initial-preferences.ps1')
} finally {
    if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
}