$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
. (Join-Path $root 'resolve-runtime.ps1')
$exe = Get-KindedRuntime
$ext = Join-Path $root 'kinded-core'
$ico = Join-Path $root 'assets\Kinded-Image-2.ico'
if (-not (Test-Path $exe)) { throw "Missing Chromium executable: $exe" }
if (-not (Test-Path $ico)) { throw "Missing Kinded Image 2 icon: $ico" }
$desktop = [Environment]::GetFolderPath('Desktop')
if (-not $desktop) { throw 'Desktop path unavailable' }
$lnkPath = Join-Path $desktop 'Kinded Browser (Chromium Preview).lnk'
$profile = Join-Path $env:LOCALAPPDATA 'Kinded\Chromium\Profile'
$wsh = New-Object -ComObject WScript.Shell
$lnk = $wsh.CreateShortcut($lnkPath)
# Route through the Kinded launcher so Home-button preferences can be applied safely
# before Chromium starts; keep the image-2 desktop icon.
$launcher = Join-Path $root 'launch.ps1'
$lnk.TargetPath = (Join-Path $PSHOME 'powershell.exe')
$lnk.Arguments = ('-NoProfile -ExecutionPolicy Bypass -File "' + $launcher + '"')
$lnk.WorkingDirectory = $root
$lnk.IconLocation = "$ico,0"
$lnk.Description = 'Kinded Browser — native stable Chromium with Kinded Core'
$lnk.Save()
$check = $wsh.CreateShortcut($lnkPath)
if ($check.IconLocation -notlike '*Kinded-Image-2.ico*') { throw 'Shortcut icon assignment did not persist' }
if ($check.Arguments -notlike '*launch.ps1*') { throw 'Shortcut must use Kinded launcher' }
Write-Host ('SUCCESS: ' + $lnkPath)
Write-Host ('Target: ' + $check.TargetPath)
Write-Host ('Icon: ' + $check.IconLocation)
