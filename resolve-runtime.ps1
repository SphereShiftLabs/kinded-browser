# Resolve only the pinned, verified stable runtime. Never fall back to snapshots.
function Get-KindedRuntime {
    $spec = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'stable-runtime.json') -Raw | ConvertFrom-Json
    if ($spec.channel -ne 'stable' -or $spec.version -notmatch '^\d+\.\d+\.\d+\.\d+$' -or $spec.binary -ne 'Chrome-bin/chrome.exe' -or $spec.executableSha256 -notmatch '^[a-fA-F0-9]{64}$') { throw 'Invalid stable runtime specification' }
    $exe = Join-Path $PSScriptRoot ("runtime\stable\" + $spec.version + "\Chrome-bin\chrome.exe")
    if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { throw 'Stable Chromium not installed. Run launcher 70b.' }
    if ((Get-Item -LiteralPath $exe).VersionInfo.ProductVersion -ne $spec.version) { throw 'Stable Chromium version mismatch' }
    if ((Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash -ne $spec.executableSha256) { throw 'Stable Chromium executable checksum mismatch' }
    return $exe
}