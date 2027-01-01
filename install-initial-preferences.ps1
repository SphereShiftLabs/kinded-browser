# Deploy a standard Chromium initial_preferences file only alongside Kinded's
# pinned runtime. Never changes any existing user profile or registry policy.
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'resolve-runtime.ps1')
$binary=Get-KindedRuntime
$source=Join-Path $PSScriptRoot 'initial_preferences.json'
$target=Join-Path (Split-Path $binary -Parent) 'initial_preferences'
if(-not (Test-Path -LiteralPath $source -PathType Leaf)){throw 'Kinded first-run defaults missing'}
if(Test-Path -LiteralPath $target){
    if((Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash){throw 'Runtime first-run preferences differ from Kinded source; review before replacing'}
}else{Copy-Item -LiteralPath $source -Destination $target}
Write-Host 'Verified Kinded runtime first-run defaults.'
