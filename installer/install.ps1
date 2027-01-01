# Kinded per-user installer (no admin). Copies the app, adds Start menu/desktop
# shortcuts, lists Kinded in Windows "Default apps" (the person still chooses),
# and adds an entry to Windows "Installed apps" so it can be removed normally.
# Verify the complete staged app before switching versions.
param(
  [string]$InstallRoot = (Join-Path $env:LOCALAPPDATA 'Programs\Kinded'),
  [string]$ProfileRoot = (Join-Path $env:LOCALAPPDATA 'Kinded\Chromium\Profile'),
  [string]$RegistryBase = 'HKCU:\Software',
  [string]$StartMenuDir = ([Environment]::GetFolderPath('Programs')),
  [string]$DesktopDir = ([Environment]::GetFolderPath('DesktopDirectory')),
  [switch]$NoDesktop,
  [switch]$Quiet
)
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
Assert-KindedRegistry $RegistryBase
$src = $PSScriptRoot
$payload = Join-Path $src 'app'
foreach ($need in @('Kinded.exe', 'Chrome-bin\chrome.exe', 'kinded-core\manifest.json', 'kinded.ico')) {
  if (-not (Test-Path -LiteralPath (Join-Path $payload $need))) { throw "Installer is incomplete: app\$need missing" }
}
$version = (Get-Content -LiteralPath (Join-Path $payload 'kinded-core\manifest.json') -Raw | ConvertFrom-Json).version
function Say($m) { if (-not $Quiet) { Write-Host $m } }

if ($version -notmatch '^\d+\.\d+\.\d+(\.\d+)?$') { throw 'Invalid Kinded version' }
$inventory = @{}
foreach ($line in (Get-Content -LiteralPath (Join-Path $src 'SHA256SUMS.txt') -Encoding UTF8)) {
  if ($line -notmatch '^([0-9a-f]{64})  (.+)$' -or $inventory.ContainsKey($Matches[2])) { throw 'Invalid package inventory' }
  $inventory[$Matches[2]] = $Matches[1]
}
function Get-KindedDigest([string]$file) {
  $sha = [Security.Cryptography.SHA256]::Create()
  $stream = [IO.File]::OpenRead($file)
  try { return [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-', '') }
  finally { $stream.Dispose(); $sha.Dispose() }
}
function Assert-Payload([string]$dir) {
  $count = 0
  foreach ($item in (Get-ChildItem -LiteralPath $dir -Force -Recurse)) {
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Package contains a link' }
    if ($item.PSIsContainer) { continue }
    $rel = 'app\' + $item.FullName.Substring($dir.Length + 1)
    if (!$inventory.ContainsKey($rel) -or (Get-KindedDigest $item.FullName) -ne $inventory[$rel]) { throw "Package verification failed for $rel" }
    $count++
  }
  if ($count -ne @($inventory.Keys | Where-Object { $_.StartsWith('app\') }).Count) { throw 'Package files missing' }
}
foreach ($name in 'install.ps1','uninstall.ps1') {
  if ((Get-KindedDigest (Join-Path $src $name)) -ne $inventory[$name]) { throw "Invalid $name" }
}
$InstallRoot = [IO.Path]::GetFullPath($InstallRoot).TrimEnd('\')
$ProfileRoot = [IO.Path]::GetFullPath($ProfileRoot).TrimEnd('\')
$record = Join-Path $InstallRoot 'install-record.json'
$app = Join-Path $InstallRoot 'app'
$previous = Join-Path $InstallRoot '.previous'
$staging = Join-Path $InstallRoot ('.stage-' + [guid]::NewGuid().ToString('N'))
$upgrade = Test-Path -LiteralPath $record -PathType Leaf
if ($InstallRoot -eq [IO.Path]::GetPathRoot($InstallRoot).TrimEnd('\')) { throw 'Choose a program directory' }
Assert-KindedTree $InstallRoot
Assert-KindedTree $payload
if (($ProfileRoot+'\').StartsWith($InstallRoot+'\',[StringComparison]::OrdinalIgnoreCase)) { throw 'Profile must be outside the program folder' }
if (Test-Path -LiteralPath $InstallRoot) {
  if ((Get-Item -LiteralPath $InstallRoot).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Install folder is a link' }
  if (!$upgrade -and @(Get-ChildItem -LiteralPath $InstallRoot -Force).Count) { throw 'Folder is not a Kinded installation' }
  if ($upgrade) {
    $old = Get-Content -LiteralPath $record -Raw -Encoding UTF8 | ConvertFrom-Json
    $permitted = @($DesktopDir,$StartMenuDir,[Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('DesktopDirectory'),[Environment]::GetFolderPath('Programs')) |
      Where-Object { $_ } | ForEach-Object { [IO.Path]::GetFullPath((Join-Path $_ 'Kinded.lnk')) } | Select-Object -Unique
    foreach ($shortcut in $old.shortcuts) {
      $normShortcut = [IO.Path]::GetFullPath($shortcut)
      if ($permitted -notcontains $normShortcut) { throw 'Unexpected shortcut location' }
    }
    if ($old.schema -ne 1 -or $old.installRoot -ne $InstallRoot -or $old.profileRoot -ne $ProfileRoot -or $old.registryBase -ne $RegistryBase) { throw 'Install record does not match' }
    if ([version]$old.version -gt [version]$version) { throw 'A newer version of Kinded is installed' }
    $newExe = Join-Path $payload 'Chrome-bin\chrome.exe'
    $oldExe = Join-Path $app 'Chrome-bin\chrome.exe'
    if ((Test-Path -LiteralPath $oldExe) -and [version](Get-Item -LiteralPath $oldExe).VersionInfo.ProductVersion -gt [version](Get-Item -LiteralPath $newExe).VersionInfo.ProductVersion) { throw 'Refusing a Chromium downgrade' }
  }
}
function Assert-Closed {
  $running = @(Get-Process chrome,Kinded -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($InstallRoot+'\',[StringComparison]::OrdinalIgnoreCase) })
  if ($running.Count) { throw 'Close all Kinded windows and try again.' }
}
function Remove-ProgramTree([string]$dir) {
  $full = [IO.Path]::GetFullPath($dir)
  if ((Split-Path $full -Parent) -ne $InstallRoot -or (Split-Path $full -Leaf) -notmatch '^(\.stage-[a-f0-9]{32}|\.previous|app)$') { throw 'Unexpected program folder' }
  if (Test-Path -LiteralPath $full) {
    if ((Get-Item -LiteralPath $full).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected folder link' }
    Assert-KindedTree $full
    Remove-Item -LiteralPath $full -Recurse -Force
  }
}
Assert-Closed
New-Item -ItemType Directory -Force -Path $InstallRoot | Out-Null
if ($upgrade -and (Test-Path -LiteralPath $previous) -and !(Test-Path -LiteralPath $app)) { Move-Item -LiteralPath $previous -Destination $app }
$oldMoved = $false; $newMoved = $false
$uninstall = Join-Path $InstallRoot 'uninstall.ps1'
$newRecord = $record + '.new'
$oldUninstaller = if ($upgrade) { [IO.File]::ReadAllBytes($uninstall) }
$shortcuts = @(); $keys = @()
try {
  Say "Checking and copying Kinded $version ..."
  Assert-Payload $payload
  Copy-Item -LiteralPath $payload -Destination $staging -Recurse
  Assert-Payload $staging
  New-Item -ItemType Directory -Force -Path $ProfileRoot | Out-Null
  Assert-Closed
  if (Test-Path -LiteralPath $app) {
    Remove-ProgramTree $previous
    Move-Item -LiteralPath $app -Destination $previous
    $oldMoved = $true
  }
  Move-Item -LiteralPath $staging -Destination $app
  $newMoved = $true
  Copy-Item -LiteralPath (Join-Path $src 'uninstall.ps1') -Destination $uninstall -Force

$exe = Join-Path $app 'Kinded.exe'
$ico = Join-Path $app 'kinded.ico'
$openCmd = "`"$exe`" --single-argument %1"

# Registry (all under $RegistryBase; HKCU by default, so no admin)
$keys = @()
function Set-Key([string]$rel, [hashtable]$values) {
  $path = Join-Path $RegistryBase $rel
  if (-not (Test-Path -LiteralPath $path)) { New-Item -Path $path -Force | Out-Null }
  foreach ($n in $values.Keys) {
    $v = $values[$n]
    if ($n -eq '(default)') { Set-Item -LiteralPath $path -Value $v }
    elseif ($v -is [int]) { New-ItemProperty -LiteralPath $path -Name $n -Value $v -PropertyType DWord -Force | Out-Null }
    else { New-ItemProperty -LiteralPath $path -Name $n -Value $v -PropertyType String -Force | Out-Null }
  }
}
$client = 'Clients\StartMenuInternet\Kinded'
Set-Key $client @{ '(default)' = 'Kinded' }
Set-Key "$client\DefaultIcon" @{ '(default)' = "$ico,0" }
Set-Key "$client\shell\open\command" @{ '(default)' = "`"$exe`"" }
Set-Key "$client\Capabilities" @{ ApplicationName = 'Kinded'; ApplicationDescription = 'Kinded browser by SphereShift Labs'; ApplicationIcon = "$ico,0" }
Set-Key "$client\Capabilities\StartMenu" @{ StartMenuInternet = 'Kinded' }
$assoc = @{}; foreach ($p in 'http', 'https') { $assoc[$p] = 'KindedHTML' }
Set-Key "$client\Capabilities\URLAssociations" $assoc
$files = @{}; foreach ($e in '.htm', '.html', '.shtml', '.xht', '.xhtml', '.svg', '.webp', '.pdf') { $files[$e] = 'KindedHTML' }
Set-Key "$client\Capabilities\FileAssociations" $files
$keys += $client
Set-Key 'Classes\KindedHTML' @{ '(default)' = 'Kinded HTML Document'; FriendlyTypeName = 'Kinded HTML Document' }
Set-Key 'Classes\KindedHTML\Application' @{ ApplicationName = 'Kinded'; ApplicationIcon = "$ico,0"; ApplicationCompany = 'SphereShift Labs' }
Set-Key 'Classes\KindedHTML\DefaultIcon' @{ '(default)' = "$ico,0" }
Set-Key 'Classes\KindedHTML\shell\open\command' @{ '(default)' = $openCmd }
$keys += 'Classes\KindedHTML'
Set-Key 'RegisteredApplications' @{ Kinded = "Software\$client\Capabilities" }
$uninstallRel = 'Microsoft\Windows\CurrentVersion\Uninstall\Kinded'
$sizeKb = [int]((Get-ChildItem -LiteralPath $app -Recurse -File | Measure-Object Length -Sum).Sum / 1KB)
Set-Key $uninstallRel @{
  DisplayName = 'Kinded'; DisplayVersion = $version; Publisher = 'SphereShift Labs'; DisplayIcon = "$ico,0"
  InstallLocation = $InstallRoot; EstimatedSize = $sizeKb; NoModify = 1; NoRepair = 1
  UninstallString = "`"$([Environment]::SystemDirectory)\WindowsPowerShell\v1.0\powershell.exe`" -NoProfile -ExecutionPolicy Bypass -File `"$InstallRoot\uninstall.ps1`""
}
$keys += $uninstallRel

# Shortcuts
$shortcuts = @()
$shell = New-Object -ComObject WScript.Shell
$targets = @($StartMenuDir); if (-not $NoDesktop) { $targets += $DesktopDir }
if ($upgrade) { $targets = @($old.shortcuts | Where-Object { (Split-Path $_ -Leaf) -eq 'Kinded.lnk' -and (Test-Path -LiteralPath $_) } | ForEach-Object { Split-Path $_ -Parent }) }
foreach ($dir in $targets) {
  if (-not $dir) { continue }
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  $lnk = [IO.Path]::GetFullPath((Join-Path $dir 'Kinded.lnk'))
  Assert-KindedTree $lnk
  $s = $shell.CreateShortcut($lnk)
  $s.TargetPath = $exe; $s.Arguments = ''; $s.WorkingDirectory = $app
  $s.IconLocation = "$ico,0"; $s.Description = 'Kinded Browser'; $s.Save()
  $shortcuts += $lnk
}

# A pre-standalone taskbar pin launched chrome.exe directly and kept Chromium's
# icon. Repair only the existing Kinded pin when it still targets this install.
$pinnedDir = Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar'
$pinnedLink = Join-Path $pinnedDir 'Kinded.lnk'
if (Test-Path -LiteralPath $pinnedLink) {
  $pinned = $shell.CreateShortcut($pinnedLink)
  $pinnedTarget = ''
  try { $pinnedTarget = [IO.Path]::GetFullPath($pinned.TargetPath) } catch {}
  $oldChrome = [IO.Path]::GetFullPath((Join-Path $app 'Chrome-bin\chrome.exe'))
  if ($pinnedTarget -ieq $oldChrome -or $pinnedTarget -ieq [IO.Path]::GetFullPath($exe)) {
    $pinned.TargetPath = $exe; $pinned.Arguments = ''; $pinned.WorkingDirectory = $app
    $pinned.IconLocation = "$ico,0"; $pinned.Description = 'Kinded Browser'; $pinned.Save()
  }
}

[ordered]@{
  schema = 1; version = $version; installedAt = (Get-Date).ToString('o')
  installRoot = $InstallRoot; profileRoot = $ProfileRoot; registryBase = $RegistryBase
  registryKeys = $keys; registeredApplicationsValue = 'Kinded'; shortcuts = $shortcuts
} | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $newRecord -Encoding UTF8
if ($upgrade) { [IO.File]::Replace($newRecord,$record,($record+'.previous')) } else { [IO.File]::Move($newRecord,$record) }
} catch {
  $failure = $_
  if ($newMoved) { Remove-ProgramTree $app }
  if ($oldMoved) { Move-Item -LiteralPath $previous -Destination $app }
  if ($upgrade -and $oldUninstaller) {
    [IO.File]::WriteAllBytes($uninstall, [byte[]]$oldUninstaller)
    if ($uninstallRel -and (Test-Path -LiteralPath (Join-Path $RegistryBase $uninstallRel))) {
      Set-Key $uninstallRel @{DisplayVersion=$old.version; EstimatedSize=[int]((Get-ChildItem -LiteralPath $app -Recurse -File | Measure-Object Length -Sum).Sum / 1KB)}
    }
  } elseif ($newMoved) {
    foreach ($lnk in $shortcuts) { Remove-Item -LiteralPath $lnk -Force -ErrorAction SilentlyContinue }
    foreach ($k in $keys) { Remove-Item -LiteralPath (Join-Path $RegistryBase $k) -Force -Recurse -ErrorAction SilentlyContinue }
    Remove-ItemProperty -LiteralPath (Join-Path $RegistryBase 'RegisteredApplications') -Name Kinded -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $uninstall -Force -ErrorAction SilentlyContinue
  }
  throw $failure
} finally {
  Remove-ProgramTree $staging
  if (Test-Path -LiteralPath $newRecord -PathType Leaf) { Remove-Item -LiteralPath $newRecord -Force }
}
if ($oldMoved) { try { Remove-ProgramTree $previous } catch { Write-Warning 'Previous files will be cleared on the next upgrade.' } }
if ($upgrade) { Remove-Item -LiteralPath ($record+'.previous') -Force -ErrorAction SilentlyContinue }

# Tell Windows that file/link handlers changed so Default apps refreshes.
try {
  Add-Type -Namespace KindedInstall -Name Shell -MemberDefinition '[DllImport("shell32.dll")] public static extern void SHChangeNotify(int e, int f, System.IntPtr a, System.IntPtr b);'
  [KindedInstall.Shell]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero)
} catch {}
Say "Kinded $version installed."
Say 'To make it your browser: Windows Settings > Apps > Default apps > Kinded.'
