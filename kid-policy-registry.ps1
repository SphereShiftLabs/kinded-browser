# Registry transaction primitives; callers supply an already-open HKLM hive.
# The production helper fixes the policy and receipt roots. Tests use a unique disposable root.
Set-StrictMode -Version Latest
function Read-KindedRegEntry($Hive,$Entry){
 $k=$Hive.OpenSubKey($Entry.path,$false)
 if(!$k){return $null}
 try{
  if($k.GetValueNames() -cnotcontains $Entry.name){return $null}
  return [pscustomobject]@{path=$Entry.path;name=$Entry.name;kind=$k.GetValueKind($Entry.name).ToString();value=$k.GetValue($Entry.name,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)}
 }finally{$k.Dispose()}
}
function Test-KindedRegEntry($Actual,$Expected){
 return ($null -ne $Actual -and $Actual.kind -ceq $Expected.kind -and [string]$Actual.value -ceq [string]$Expected.value)
}
function Get-KindedRegTree($Hive,[string]$Root){
 $k=$Hive.OpenSubKey($Root,$false);if(!$k){return}
 try{
  foreach($n in $k.GetValueNames()){
   [pscustomobject]@{path=$Root;name=$n;kind=$k.GetValueKind($n).ToString();value=$k.GetValue($n,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)}
  }
  foreach($sub in $k.GetSubKeyNames()){Get-KindedRegTree $Hive ($Root+'\'+$sub)}
 }finally{$k.Dispose()}
}
function Get-KindedEntryKey($e){return ($e.path.ToLowerInvariant()+'|'+$e.name.ToLowerInvariant())}
function Assert-KindedRegTree($Hive,[string]$Root,$Expected,[switch]$PermitMissing,$Alternate=@()){
 $known=@{}
 foreach($e in @($Expected)+@($Alternate)){
  $id=Get-KindedEntryKey $e
  if(!$known.ContainsKey($id)){$known[$id]=@()}
  $known[$id]+= $e
 }
 foreach($a in @(Get-KindedRegTree $Hive $Root)){
  $id=Get-KindedEntryKey $a
  if(!$known.ContainsKey($id)){throw "Unowned policy value: $($a.path) / $($a.name)"}
  $ok=$false;foreach($e in $known[$id]){if(Test-KindedRegEntry $a $e){$ok=$true}}
  if(!$ok){throw "Policy changed outside Kinded: $($a.path) / $($a.name)"}
 }
 if(!$PermitMissing){foreach($e in $Expected){if(!(Test-KindedRegEntry (Read-KindedRegEntry $Hive $e) $e)){throw "Missing or divergent policy: $($e.path) / $($e.name)"}}}
}
function Set-KindedRegEntry($Hive,$e){
 $k=$Hive.CreateSubKey($e.path)
 try{$kind=[Microsoft.Win32.RegistryValueKind]::$($e.kind);$v=if($e.kind -eq 'DWord'){[int]$e.value}else{[string]$e.value};$k.SetValue($e.name,$v,$kind);$k.Flush()}finally{$k.Dispose()}
 if(!(Test-KindedRegEntry (Read-KindedRegEntry $Hive $e) $e)){throw "Registry readback failed: $($e.name)"}
}
function Remove-KindedRegEntry($Hive,$e){
 $current=Read-KindedRegEntry $Hive $e
 if(!$current){return}
 if(!(Test-KindedRegEntry $current $e)){throw "Refusing to remove changed policy $($e.name)"}
 $k=$Hive.OpenSubKey($e.path,$true);try{$k.DeleteValue($e.name,$false);$k.Flush()}finally{$k.Dispose()}
}
function Sync-KindedRegTree($Hive,[string]$Root,$Previous,$Next){
 # Conflict preflight; interrupted writes may equal either journaled configuration.
 Assert-KindedRegTree $Hive $Root $Previous -PermitMissing -Alternate $Next
 $wanted=@{};foreach($e in $Next){$wanted[(Get-KindedEntryKey $e)]=$e}
 # Restrictive deny list first. No permissive allowlist until stale entries removed.
 foreach($e in $Next|Where-Object {$_.path -ieq ($Root+'\URLBlocklist')}){Set-KindedRegEntry $Hive $e}
 foreach($e in @(Get-KindedRegTree $Hive $Root)){
  $id=Get-KindedEntryKey $e
  if(!$wanted.ContainsKey($id) -or !(Test-KindedRegEntry $e $wanted[$id])){Remove-KindedRegEntry $Hive $e}
 }
 foreach($e in $Next|Where-Object {$_.path -ine ($Root+'\URLAllowlist')}){Set-KindedRegEntry $Hive $e}
 foreach($e in $Next|Where-Object {$_.path -ieq ($Root+'\URLAllowlist')}){Set-KindedRegEntry $Hive $e}
 Assert-KindedRegTree $Hive $Root $Next
}
function Remove-KindedRegTree($Hive,[string]$Root,$Owned){
 Assert-KindedRegTree $Hive $Root $Owned
 # Don't recursively delete unknown subkeys or values. Only remove the exact owned values.
 foreach($e in $Owned|Where-Object {$_.path -ine ($Root+'\URLBlocklist')}){Remove-KindedRegEntry $Hive $e}
 foreach($e in $Owned|Where-Object {$_.path -ieq ($Root+'\URLBlocklist')}){Remove-KindedRegEntry $Hive $e}
 if(@(Get-KindedRegTree $Hive $Root).Count){throw 'Residual policy values remain'}
 # Leave empty keys, which have no policy effect. Never delete a tree with external data.
}
function New-KindedAdminReceiptKey($Hive,[string]$Root){
 $exists=$Hive.OpenSubKey($Root,$false);if($exists){$exists.Dispose();throw 'Receipt already exists'}
 $parentPath=Split-Path $Root -Parent;$name=Split-Path $Root -Leaf
 $parent=$Hive.CreateSubKey($parentPath)
 try{
  $acl=New-Object Security.AccessControl.RegistrySecurity
  $acl.SetAccessRuleProtection($true,$false)
  foreach($sid in @('S-1-5-18','S-1-5-32-544')){
   $id=[Security.Principal.SecurityIdentifier]::new($sid)
   $rule=[Security.AccessControl.RegistryAccessRule]::new($id,'FullControl','ContainerInherit','None','Allow')
   $acl.AddAccessRule($rule)
  }
  $acl.SetOwner([Security.Principal.SecurityIdentifier]::new('S-1-5-32-544'))
  return $parent.CreateSubKey($name,[Microsoft.Win32.RegistryKeyPermissionCheck]::ReadWriteSubTree,[Microsoft.Win32.RegistryOptions]::None,$acl)
 }finally{$parent.Dispose()}
}
function Save-KindedReceipt($Key,$Receipt){
 $Key.SetValue('Receipt',($Receipt|ConvertTo-Json -Depth 12 -Compress),[Microsoft.Win32.RegistryValueKind]::String);$Key.Flush()
}
function Read-KindedReceipt($Key){
 $v=$Key.GetValue('Receipt',$null);if(!$v){throw 'Incomplete policy receipt; manual administrator recovery required'}
 $r=$v|ConvertFrom-Json
 if($r.schema -ne 1 -or $r.status -notin @('pending','active','removed')){throw 'Invalid policy receipt'}
 return $r
}
