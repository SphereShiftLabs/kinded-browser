# Kinded stable Chromium; standalone and isolated from Electron/Chrome/Edge/old preview.
param([switch]$NoLaunch, [switch]$SphereHome)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
. (Join-Path $root 'resolve-runtime.ps1')
$binary = Get-KindedRuntime
& (Join-Path $root 'install-initial-preferences.ps1')
$ext = Join-Path $root 'kinded-core'
if (-not (Test-Path (Join-Path $ext 'manifest.json'))) { throw 'Kinded core missing' }
. (Join-Path $root 'resolve-config.ps1')
$profile = Get-KindedProfilePath
Write-Host ("Kinded stable Chromium: " + (Get-Item $binary).VersionInfo.ProductVersion)
Write-Host "Isolated profile: $profile"
Write-Host 'Child restrictions and signed automatic updates are not yet implemented.'
$startPage = if ($SphereHome) { 'https://sphereshiftlabs.com/' } else { 'chrome://newtab/' }
# A disabled core still opens the ordinary website, with no Kinded controls.
# Read only. Let the owner use Chromium's own switch to restore the features.
if ($SphereHome) {
    $coreId = 'fnkkcmafkmadcdhcegkkholklnccigof'
    $prefsPath = Join-Path $profile 'Default\Secure Preferences'
    if (Test-Path -LiteralPath $prefsPath) {
        try {
            $raw = [IO.File]::ReadAllText($prefsPath)
            if ($PSVersionTable.PSVersion.Major -ge 7) {
                $prefs = ConvertFrom-Json -InputObject $raw -AsHashtable
            } else {
                Add-Type -AssemblyName System.Web.Extensions
                $reader = New-Object System.Web.Script.Serialization.JavaScriptSerializer
                $reader.MaxJsonLength = [int]::MaxValue
                $prefs = $reader.DeserializeObject($raw)
            }
            if ($prefs.extensions.settings.$coreId.disable_reasons -contains 1) {
                Write-Warning 'Kinded is switched off. To restore search, open the address below in Kinded, turn it on and refresh Home.'
                Write-Host "chrome://extensions/?id=$coreId"
                if (-not $NoLaunch) { Read-Host "Press Enter to continue to SphereShift Home" | Out-Null }
            }
        } catch { Write-Warning 'Could not check whether Kinded is enabled. Continuing to Home.' }
    }
}
Write-Host "Start page: $startPage"
if ($NoLaunch) { exit 0 }
# Let Chromium itself initialize a fresh profile from the deployment defaults.
# Existing profiles are never rewritten; preferences remain user-controlled.
$args = @(('--user-data-dir="' + $profile + '"'),('--load-extension="' + $ext + '"'),'--no-default-browser-check',$startPage)
if (Test-Path -LiteralPath (Join-Path $profile 'First Run')) { $args += '--no-first-run' }
Start-Process -FilePath $binary -ArgumentList $args -WorkingDirectory (Split-Path $binary -Parent)
