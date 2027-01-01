# Parent controls: native Windows policy; no automatic elevation and no secrets on command line.
[CmdletBinding()]
param(
 [ValidateSet('Plan','Status','Apply','SetAllowlist','ChangePin','Repair','Remove')][string]$Mode='Plan',
 [string[]]$AllowedHosts=@('pbskids.org','www.pbskids.org','spaceplace.nasa.gov'),
 [string]$ExtensionId,[string]$UpdateUrl,[string]$ConfirmDedicatedMachine
)
$ErrorActionPreference='Stop'
$mutating=$Mode -notin @('Plan','Status')
if($mutating){
 if(!([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'Administrator PowerShell and Windows consent are required. No changes made.'}
 if(!$ConfirmDedicatedMachine -or $ConfirmDedicatedMachine -cne $env:COMPUTERNAME){throw 'Confirm the exact dedicated child-machine computer name. HKLM policy affects all Chromium profiles on that machine.'}
 $trusted=Join-Path $env:ProgramFiles 'Kinded\KidMode'
 if((Get-Item -LiteralPath $PSScriptRoot).FullName -ine $trusted){throw 'Install the reviewed helper into administrator-controlled Program Files before use. Never elevate a child-writable source checkout.'}
 $item=Get-Item -LiteralPath $trusted
 while($item){if($item.Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Reparse points are unsupported in the trusted helper path'};$item=$item.Parent}
 if(@(Get-Process chrome -ErrorAction SilentlyContinue).Count){throw 'Close all Chromium/Chrome processes on the dedicated computer first.'}
}
. (Join-Path $PSScriptRoot 'kid-policy-model.ps1')
. (Join-Path $PSScriptRoot 'kid-policy-registry.ps1')
if($Mode -eq 'Plan'){
 New-KindedKidPolicy -AllowedHosts $AllowedHosts -ExtensionId $ExtensionId -UpdateUrl $UpdateUrl|ConvertTo-Json -Depth 10
 return
}
$root='SOFTWARE\Policies\Chromium';$receiptPath='SOFTWARE\Kinded\KidMode'
$h=[Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine,[Microsoft.Win32.RegistryView]::Registry64)
function Ask-Pin([string]$Prompt){
 $s=Read-Host -Prompt $Prompt -AsSecureString;$ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
 try{return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr);$s.Dispose()}
}
function Ask-NewPin {
 $a=Ask-Pin 'Choose new parent PIN (8-12 digits)';$b=Ask-Pin 'Repeat parent PIN'
 try{if($a -cne $b){throw 'PIN entries do not match'};return New-KindedPinRecord $a}finally{$a=$null;$b=$null}
}
function Authorize-Parent($Key,$Receipt){
 $now=[DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
 if($Receipt.retryAfter -gt $now){throw 'Too many failed attempts; try again later'}
 $pin=Ask-Pin 'Enter parent PIN'
 try{$result=Update-KindedParentAttempt $Receipt $pin $now}finally{$pin=$null}
 Save-KindedReceipt $Key $Receipt
 if($result -ne 'authorized'){throw 'Incorrect parent PIN or throttled attempt; no policy changes made'}
}
function Resolve-ReceiptPlan($cfg){
 New-KindedKidPolicy -AllowedHosts @($cfg.allowedHosts) -ExtensionId $cfg.extensionId -UpdateUrl $cfg.updateUrl
}
function Confirm-Release {
 # J137 06.04 release hold: actual native qualification returned unapproved
 # fixture DOM under headless launch despite HeadlessMode=2. An independent
 # managed deployment/network boundary must be verified before lifting this.
 throw 'Kid Mode activation held pending managed extension and bypass-resistance qualification. No policies changed.'
 # Source builds are deliberately not enrolled or activated. This descriptor is
 # delivered by a separately reviewed signed installer, never by a browser page.
 $p=Join-Path $PSScriptRoot 'approved-deployment.json'
 if(!(Test-Path -LiteralPath $p -PathType Leaf)){throw 'No signed-deployment approval descriptor installed; do not activate development Kid Mode'}
 $d=Get-Content -LiteralPath $p -Raw|ConvertFrom-Json
 if($d.schema -ne 1 -or $d.approved -ne $true -or $d.managedEnvironment -ne 'ActiveDirectory'){throw 'Unapproved deployment descriptor'}
 if(!(Get-CimInstance Win32_ComputerSystem).PartOfDomain){throw 'Private off-store force-install is not qualified on unmanaged workgroup Windows. Use the supported dedicated AD-managed deployment.'}
 # Verify the installer-pinned files immediately before executing policy changes.
 if($d.extensionId -cnotmatch '^[a-p]{32}$' -or $d.updateUrl -notmatch '^https://'){throw 'Invalid reviewed extension identity'}
 if(!$d.childSid){throw 'Reviewed deployment must identify the dedicated local standard child account'}
 $audit= & (Join-Path $PSScriptRoot 'kid-deployment-audit.ps1') -ChildSid $d.childSid | ConvertFrom-Json
 $missing=@($audit.missing|Where-Object {$_ -ne 'nativePolicyPresent'})
 if($missing.Count){throw ('Dedicated child-machine prerequisites not satisfied: '+($missing -join ', '))}
 # This preflight is not proof of effective application control; independent live qualification remains mandatory.
 $d
}
$key=$null
try{
 if($Mode -eq 'Status'){
  try{$key=$h.OpenSubKey($receiptPath,$false)}catch [UnauthorizedAccessException]{$key=$null}catch [Security.SecurityException]{$key=$null}
  if(!$key){[pscustomobject]@{installed=$false;enforced=$false;reason='No readable Kinded administrator receipt'}|ConvertTo-Json;return}
  $r=Read-KindedReceipt $key
  $p=Resolve-ReceiptPlan $r.current
  $healthy=$false;try{Assert-KindedRegTree $h $root @(Get-KindedPolicyEntries $p);$healthy=$true}catch{}
  [pscustomobject]@{installed=($r.status -ne 'removed');policyValuesMatch=$healthy;qualification='Requires actual managed extension and standard-user browser qualification';status=$r.status;allowedHosts=$p.allowedHosts}|ConvertTo-Json -Depth 5
  return
 }
 $mutex=[Threading.Mutex]::new($false,'Global\KindedKidPolicyTransaction-v1');$taken=$false
 try{
  try{$taken=$mutex.WaitOne(0)}catch [Threading.AbandonedMutexException]{$taken=$true}
  if(!$taken){throw 'Another parent policy change is running'}
  $key=$h.OpenSubKey($receiptPath,$true)
  if($Mode -eq 'Apply'){
   $reenable=$false
   if($key){$prior=Read-KindedReceipt $key;if($prior.status -ne 'removed'){throw 'Existing receipt; inspect/repair/remove instead'};$reenable=$true}
   $existing=$h.OpenSubKey($root,$false)
   if($existing){$existing.Dispose();if(!$reenable -or @(Get-KindedRegTree $h $root).Count){throw 'Existing Chromium policy values/tree; refusing to overwrite another policy owner'}}
   $release=Confirm-Release
   if($ExtensionId -or $UpdateUrl){throw 'Use the installer-pinned extension identity; command-line override forbidden'}
   $p=New-KindedKidPolicy -AllowedHosts $AllowedHosts -ExtensionId $release.extensionId -UpdateUrl $release.updateUrl
   $pin=Ask-NewPin
   $r=[ordered]@{schema=1;status='pending';operation='apply';current=$p;next=$p;pin=$pin;failures=0;retryAfter=0;createdUtc=[DateTime]::UtcNow.ToString('o')}
   if(!$reenable){$key=New-KindedAdminReceiptKey $h $receiptPath};Save-KindedReceipt $key $r
   Sync-KindedRegTree $h $root @() @(Get-KindedPolicyEntries $p)
   $r.status='active';$r.operation='none';$r.next=$null;Save-KindedReceipt $key $r
   'Kid Mode policies installed. Verify browser/extension and standard-user isolation before use.';return
  }
  if(!$key){throw 'No Kinded administrator receipt; nothing to change'}
  $r=Read-KindedReceipt $key
  if($r.status -eq 'removed'){throw 'Receipt already records removal. Choose Apply to install a new approved deployment with a new PIN.'}
  Authorize-Parent $key $r
  $old=Resolve-ReceiptPlan $r.current;$oldEntries=@(Get-KindedPolicyEntries $old)
  if($Mode -eq 'Repair'){
   $next=if($r.status -eq 'pending' -and $r.next){Resolve-ReceiptPlan $r.next}else{$old}
   # A failed remove never resumes removal silently; repair restores the last protected state.
   Sync-KindedRegTree $h $root $oldEntries @(Get-KindedPolicyEntries $next)
   $r.current=$next;$r.next=$null;$r.status='active';$r.operation='none';Save-KindedReceipt $key $r
   'Repaired expected policy values; no unknown policy values overwritten.';return
  }
  if($r.status -ne 'active'){throw 'Interrupted transaction; use Repair with parent PIN first'}
  Assert-KindedRegTree $h $root $oldEntries
  switch($Mode){
   'ChangePin' {$r.pin=Ask-NewPin;Save-KindedReceipt $key $r;'Parent PIN changed.'}
   'SetAllowlist' {
    $next=New-KindedKidPolicy -AllowedHosts $AllowedHosts -ExtensionId $old.extensionId -UpdateUrl $old.updateUrl
    $r.status='pending';$r.operation='allowlist';$r.next=$next;Save-KindedReceipt $key $r
    Sync-KindedRegTree $h $root $oldEntries @(Get-KindedPolicyEntries $next)
    $r.current=$next;$r.next=$null;$r.status='active';$r.operation='none';Save-KindedReceipt $key $r
    'Parent-approved allowlist updated.'
   }
   'Remove' {
    $confirm=Read-Host 'Type REMOVE KID MODE to confirm removing administrator policy'
    if($confirm -cne 'REMOVE KID MODE'){throw 'Removal cancelled'}
    $r.status='pending';$r.operation='remove';$r.next=$old;Save-KindedReceipt $key $r
    Remove-KindedRegTree $h $root $oldEntries
    $r.status='removed';$r.operation='none';$r.next=$null;$r.pin=$null;Save-KindedReceipt $key $r
    'Only Kinded-owned policies removed. Receipt retained for review.'
   }
  }
 }finally{if($taken){$mutex.ReleaseMutex()};$mutex.Dispose()}
}finally{if($key){$key.Dispose()};$h.Dispose()}
