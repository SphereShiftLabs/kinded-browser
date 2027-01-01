# Kinded per-user uninstaller. Removes exactly what install.ps1 recorded.
# Your Kinded profile (bookmarks, history, settings) is kept unless -RemoveProfile.
param([switch]$RemoveProfile, [switch]$Quiet, [string]$InstallRoot = $PSScriptRoot)
$ErrorActionPreference = 'Stop'
function Assert-KindedTree([string]$path) {
  if (!(Test-Path -LiteralPath $path)) { return }
  $item = Get-Item -LiteralPath $path -Force
  if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected link in Kinded program files' }
  if (!$item.PSIsContainer) { return }
  foreach ($entry in [IO.Directory]::EnumerateFileSystemEntries($item.FullName)) {
    $attrs = [IO.File]::GetAttributes($entry)
    if ($attrs -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected link in Kinded program files' }
    if ($attrs -band [IO.FileAttributes]::Directory) { Assert-KindedTree $entry }
  }
}
function Assert-KindedRegistry([string]$reg) {
  if ($reg -ne 'HKCU:\Software' -and $reg -notmatch '^HKCU:\\Software\\KindedInstallTest\\[a-z0-9]{8,64}$') { throw 'Unexpected registry location' }
}
function Say($m) { if (-not $Quiet) { Write-Host $m } }
$InstallRoot = [IO.Path]::GetFullPath($InstallRoot)
$recordPath = Join-Path $InstallRoot 'install-record.json'
if ($InstallRoot -eq [IO.Path]::GetPathRoot($InstallRoot)) { throw 'Expected a Kinded program directory' }
Assert-KindedTree $recordPath
if (-not (Test-Path -LiteralPath $recordPath)) { throw "No Kinded install found at $InstallRoot" }
$r = Get-Content -LiteralPath $recordPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($r.schema -ne 1 -or [IO.Path]::GetFullPath($r.installRoot) -ne $InstallRoot) { throw 'Install record does not match this folder; refusing' }

Assert-KindedRegistry $r.registryBase
$expectedRoot = [IO.Path]::GetFullPath((Join-Path $env:LOCALAPPDATA 'Programs\Kinded'))
$allowedLinks = @([Environment]::GetFolderPath('Programs'),[Environment]::GetFolderPath('DesktopDirectory'))
if ($r.registryBase -ne 'HKCU:\Software' -or $InstallRoot -ne $expectedRoot) {
  $testRoot = Split-Path (Split-Path $InstallRoot -Parent) -Parent
  if ((Split-Path $testRoot -Leaf) -match '^(kinded-install-[a-z0-9]{6}|upgrade-[a-f0-9]{32})$') {
    $allowedLinks = @('StartMenu','Start Menu','Desktop') | ForEach-Object { Join-Path $testRoot $_ }
  }
}
$allowedLinks = $allowedLinks | Where-Object { $_ } | ForEach-Object { [IO.Path]::GetFullPath((Join-Path $_ 'Kinded.lnk')) } | Select-Object -Unique
foreach ($link in $r.shortcuts) {
  $normLink = [IO.Path]::GetFullPath($link)
  if ($allowedLinks -notcontains $normLink) { throw 'Unexpected shortcut location' }
  Assert-KindedTree $normLink
}
Assert-KindedTree $InstallRoot

# A script cannot delete the folder it runs from, so hand off to a temp copy.
$self = $MyInvocation.MyCommand.Path
if ($self -and $self.StartsWith($InstallRoot, [StringComparison]::OrdinalIgnoreCase)) {
  $tmp = Join-Path $env:TEMP ("kinded-uninstall-" + [guid]::NewGuid().ToString('N') + '.ps1')
  Copy-Item -LiteralPath $self -Destination $tmp
  $a = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $tmp, '-InstallRoot', $InstallRoot)
  if ($RemoveProfile) { $a += '-RemoveProfile' }; if ($Quiet) { $a += '-Quiet' }
  try { & (Join-Path ([Environment]::SystemDirectory) 'WindowsPowerShell\v1.0\powershell.exe') @a; $result = $LASTEXITCODE } finally { Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue }
  exit $result
}

$running = @(Get-Process chrome,Kinded -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($InstallRoot, [StringComparison]::OrdinalIgnoreCase) })
if ($running.Count) { throw 'Kinded is running. Close it, then uninstall again.' }

$allowed = @('Clients\StartMenuInternet\Kinded', 'Classes\KindedHTML', 'Microsoft\Windows\CurrentVersion\Uninstall\Kinded')
foreach ($k in $r.registryKeys) {
  if ($allowed -notcontains $k) { throw "Unexpected registry key in install record: $k" }
  $p = Join-Path $r.registryBase $k
  if (Test-Path -LiteralPath $p) { Remove-Item -LiteralPath $p -Recurse -Force }
}
$ra = Join-Path $r.registryBase 'RegisteredApplications'
if (Test-Path -LiteralPath $ra) { Remove-ItemProperty -LiteralPath $ra -Name 'Kinded' -ErrorAction SilentlyContinue }
foreach ($s in $r.shortcuts) {
  if ((Split-Path $s -Leaf) -ne 'Kinded.lnk') { throw "Unexpected shortcut in install record: $s" }
  if (Test-Path -LiteralPath $s) { Remove-Item -LiteralPath $s -Force }
}
foreach ($name in 'app','.previous','install-record.json','install-record.json.previous','uninstall.ps1') {
  $target = Join-Path $InstallRoot $name
  if (Test-Path -LiteralPath $target) {
    if ((Get-Item -LiteralPath $target -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected link in installation' }
    Remove-Item -LiteralPath $target -Recurse -Force
  }
}
if (!@(Get-ChildItem -LiteralPath $InstallRoot -Force).Count) { [IO.Directory]::Delete($InstallRoot) }
if ($RemoveProfile -and $r.profileRoot -and (Test-Path -LiteralPath $r.profileRoot)) {
  $expected = [IO.Path]::GetFullPath((Join-Path $env:LOCALAPPDATA 'Kinded\Chromium\Profile'))
  if ([IO.Path]::GetFullPath($r.profileRoot) -ne $expected -or ((Get-Item -LiteralPath $expected).Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Custom profile kept. Remove it manually if needed.' }
  Assert-KindedTree $expected
  Remove-Item -LiteralPath $expected -Recurse -Force
  Say 'Kinded profile removed.'
}
try {
  Add-Type -Namespace KindedUninstall -Name Shell -MemberDefinition '[DllImport("shell32.dll")] public static extern void SHChangeNotify(int e, int f, System.IntPtr a, System.IntPtr b);'
  [KindedUninstall.Shell]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero)
} catch {}
Say 'Kinded removed.'
if (-not $RemoveProfile) { Say "Your Kinded profile was kept at $($r.profileRoot)" }
