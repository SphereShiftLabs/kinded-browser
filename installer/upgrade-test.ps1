# Exercises an old install, a damaged package, rollback on a locked file,
# upgrade and uninstall. All paths and registry entries are test-only.
param([string]$Package)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$here=Split-Path $PSScriptRoot -Parent
$release=(Get-Content -LiteralPath (Join-Path $here 'kinded-core\manifest.json') -Raw|ConvertFrom-Json).version
$archive=(Resolve-Path (Join-Path $here '..\..\_work\browser-release-20261212\Kinded-Browser-Windows-Beta.zip')).Path
if ((Get-FileHash -LiteralPath $archive).Hash -ne '32ea09129a600e93edac10c02bf6de0622fa2e554bb4dd4f4e5ed89016cc802d') { throw 'Unexpected 0.6.10 fixture' }
if (!$Package) { $Package=Join-Path $here "dist\Kinded-$release" }
$tag=[guid]::NewGuid().ToString('N')
$test=Join-Path $here "evidence-private\upgrade-$tag"
$install=Join-Path $test 'programs\Kinded'
$reg="HKCU:\Software\KindedInstallTest\$tag"
$profile=Join-Path $test 'profile'
$inputs=@{InstallRoot=$install;ProfileRoot=$profile;RegistryBase=$reg;StartMenuDir=(Join-Path $test 'Start Menu');DesktopDir=(Join-Path $test 'Desktop');Quiet=$true}
$run=Join-Path $Package 'install.ps1'
$un=Join-Path $install 'uninstall.ps1'
function Confirm-State([string]$version) {
  $manifestRel = if ($version -eq '0.6.10') { 'app\extension\manifest.json' } else { 'app\kinded-core\manifest.json' }
  if ((Get-Content (Join-Path $install $manifestRel) -Raw|ConvertFrom-Json).version -ne $version -or
      ($version -ne '0.6.10' -and ((Test-Path (Join-Path $install 'app\extension')) -or !(Test-Path (Join-Path $install 'app\Kinded.exe')))) -or
      (Get-Content (Join-Path $install 'install-record.json') -Raw|ConvertFrom-Json).version -ne $version -or
      (Get-Content (Join-Path $profile 'retained.txt') -Raw).Trim() -ne 'bookmarks' -or
      (Get-ItemProperty (Join-Path $reg 'Microsoft\Windows\CurrentVersion\Uninstall\Kinded')).DisplayVersion -ne $version) { throw "Wrong state after update: $version" }
}
try {
  [IO.Compression.ZipFile]::ExtractToDirectory($archive,$test)
  & (Join-Path $test 'Kinded-0.6.10\install.ps1') @inputs
  Set-Content -LiteralPath (Join-Path $profile 'retained.txt') -Value bookmarks
  Confirm-State '0.6.10'
  Write-Output 'PASS old 0.6.10 installed in isolated paths'
  $damaged=Join-Path $test 'damaged'
  Copy-Item -LiteralPath $Package -Destination $damaged -Recurse
  Add-Content -LiteralPath (Join-Path $damaged 'app\kinded-core\worker.js') -Value '// changed after packaging'
  try { & (Join-Path $damaged 'install.ps1') @inputs; throw 'Accepted damaged payload' }
  catch { if ($_.Exception.Message -notmatch 'Package verification failed for app\\kinded-core\\worker.js') { throw } }
  Confirm-State '0.6.10'; Write-Output 'PASS altered file blocked before replacing the browser'
  # Force an I/O failure after the new app has been moved into place.
  $lock=[IO.File]::Open((Join-Path $install 'install-record.json.new'), 'CreateNew','ReadWrite','None')
  try {
    $failed=$false
    try { & $run @inputs } catch { $failed=$true; Write-Output ("Observed failure " + $_.Exception.Message) }
    if (!$failed) { throw 'Lock did not prevent completion' }
  } finally { $lock.Dispose() }
  Confirm-State '0.6.10'
  if (Test-Path -LiteralPath (Join-Path $install '.previous')) { throw 'Previous install not restored' }
  Write-Output 'PASS rollback restored the earlier app and registry after a late write failure'
  & $run @inputs
  Confirm-State $release
  Write-Output "PASS upgraded to $release and retained the profile"
  & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $un -Quiet
  if ($LASTEXITCODE -or (Test-Path -LiteralPath $install) -or !(Test-Path -LiteralPath (Join-Path $profile 'retained.txt'))) { throw 'Uninstall failed' }
  Write-Output 'PASS uninstall kept the profile'
} finally {
  if ($reg -match '^HKCU:\\Software\\KindedInstallTest\\[a-f0-9]{32}$' -and (Test-Path -LiteralPath $reg)) { Remove-Item -LiteralPath $reg -Recurse -Force }
  if ((Test-Path -LiteralPath $test) -and [IO.Path]::GetFullPath($test) -eq (Join-Path $here "evidence-private\upgrade-$tag") -and $tag -match '^[0-9a-f]{32}$') { Remove-Item -LiteralPath $test -Recurse -Force }
}
