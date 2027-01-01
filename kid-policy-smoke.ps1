# Elevated, isolated registry/PIN qualification. Never writes actual Chromium policy.
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'kid-policy-model.ps1')
. (Join-Path $PSScriptRoot 'kid-policy-registry.ps1')
function Assert($Condition,[string]$Message){if(!$Condition){throw $Message}}
function Refused([scriptblock]$Action,[string]$Message){$ok=$false;try{& $Action|Out-Null}catch{$ok=$true};Assert $ok $Message}
Assert (([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) 'Elevated test required'
$id='a'*32;$url='https://example.org/update.xml'
$m=New-KindedKidPolicy -ExtensionId $id -UpdateUrl $url
Assert ($m.lists.URLBlocklist[0] -eq '*' -and $m.lists.URLAllowlist -contains 'https://.pbskids.org') 'Wrong default allowlist'
Assert ($m.scalars.IncognitoModeAvailability -eq 1 -and $m.scalars.DeveloperToolsAvailability -eq 2 -and $m.scalars.DownloadRestrictions -eq 3 -and $m.scalars.RemoteDebuggingAllowed -eq 0) 'Missing critical policies'
foreach($bad in @('*','https://pbskids.org','pbskids.org/path','pbskids.org:443','a.local','127.0.0.1','xn--evil.org','www..org','PBSKIDS.org','pbskids.org@evil.org')){
 Refused {New-KindedKidPolicy -ExtensionId $id -UpdateUrl $url -AllowedHosts @($bad)} "Invalid allowlist accepted: $bad"
}
Refused {New-KindedKidPolicy -ExtensionId 'z'*32 -UpdateUrl $url} 'Invalid extension ID accepted'
Refused {New-KindedKidPolicy -ExtensionId $id -UpdateUrl 'http://example.org/update.xml'} 'HTTP update URL accepted'
Refused {New-KindedKidPolicy -ExtensionId $id -UpdateUrl $url -AllowedHosts @('pbskids.org','pbskids.org')} 'Duplicate host accepted'
Refused {New-KindedPinRecord '1234'} 'Weak PIN length accepted'
$pin=New-KindedPinRecord '58392761';$pin2=New-KindedPinRecord '58392761'
Assert ($pin.salt -ne $pin2.salt -and $pin.hash -ne $pin2.hash) 'PIN salts not unique'
Assert ((Test-KindedPin '58392761' $pin) -and !(Test-KindedPin '58392762' $pin)) 'PIN verification mismatch'
$attempt=[pscustomobject]@{pin=$pin;failures=0;retryAfter=0}
for($i=0;$i -lt 5;$i++){Assert ((Update-KindedParentAttempt $attempt '58392762' 1000) -eq 'denied') 'Wrong PIN accepted'}
Assert ($attempt.retryAfter -eq 1300) 'Persistent PIN throttling not set'
Assert ((Update-KindedParentAttempt $attempt '58392761' 1200) -eq 'throttled') 'Correct PIN bypassed throttle'
Assert ((Update-KindedParentAttempt $attempt '58392761' 1300) -eq 'authorized') 'Correct PIN refused after cooldown'
Assert ($attempt.failures -eq 0 -and $attempt.retryAfter -eq 0) 'PIN retry state not reset'
$attempt.pin=New-KindedPinRecord '28491736'
Assert (!(Test-KindedPin '58392761' $attempt.pin) -and (Test-KindedPin '28491736' $attempt.pin)) 'PIN rotation failed'
'POLICY MODEL, PIN ROTATION AND THROTTLE PASS'
$token=[Guid]::NewGuid().ToString('N');$root='SOFTWARE\Kinded\KidModeQualification-'+$token
$policy=$root+'\Chromium';$receipt=$root+'\Receipt'
$m.root=$policy
$old=@(Get-KindedPolicyEntries $m)
$h=[Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine,[Microsoft.Win32.RegistryView]::Registry64)
$user=$null;$sid=$null;$dir=$null;$rk=$null;$created=$false
try{
 Assert ($null -eq $h.OpenSubKey($root,$false)) 'Unexpected test root'
 $created=$true
 $rk=New-KindedAdminReceiptKey $h $receipt
 $r=[ordered]@{schema=1;status='pending';operation='apply';current=$m;next=$m;pin=$pin;failures=0;retryAfter=0}
 Save-KindedReceipt $rk $r
 Assert ((Read-KindedReceipt $rk).status -eq 'pending') 'Receipt not durable'
 Sync-KindedRegTree $h $policy @() $old
 Assert-KindedRegTree $h $policy $old
 $r.status='active';$r.next=$null;Save-KindedReceipt $rk $r
 'REAL HKLM TEST TREE APPLY AND READBACK PASS'
 # Inject an unrelated value as administrator, confirm change/removal refuses it.
 $unexpected=[pscustomobject]@{path=$policy;name='ExternalPolicy';kind='String';value='preserve-me'}
 Set-KindedRegEntry $h $unexpected
 Refused {Sync-KindedRegTree $h $policy $old $old} 'Unknown external policy was not rejected'
 Refused {Remove-KindedRegTree $h $policy $old} 'Unknown external policy could be removed'
 Assert (Test-KindedRegEntry (Read-KindedRegEntry $h $unexpected) $unexpected) 'External data modified'
 Remove-KindedRegEntry $h $unexpected
 $next=New-KindedKidPolicy -ExtensionId $id -UpdateUrl $url -AllowedHosts @('spaceplace.nasa.gov','example.org')
 $next.root=$policy;$new=@(Get-KindedPolicyEntries $next)
 $r.status='pending';$r.operation='allowlist';$r.next=$next;Save-KindedReceipt $rk $r
 # Simulate interruption after deleting an old allowed value and writing one new value.
 $entry=$old|Where-Object {$_.path -eq ($policy+'\URLAllowlist') -and $_.name -eq '3'}
 Remove-KindedRegEntry $h $entry
 $entry2=$new|Where-Object {$_.path -eq ($policy+'\URLAllowlist') -and $_.name -eq '1'}
 Set-KindedRegEntry $h $entry2
 Sync-KindedRegTree $h $policy $old $new
 Assert-KindedRegTree $h $policy $new
 $r.status='active';$r.operation='none';$r.current=$next;$r.next=$null;Save-KindedReceipt $rk $r
 'CONFLICT REFUSAL AND INTERRUPTED TRANSACTION REPAIR PASS'
 # Create a one-time standard account; never record its random password.
 $name='KindedQ'+$token.Substring(0,9)
 $password=ConvertTo-SecureString (([Guid]::NewGuid().ToString('N'))+'aA9!') -AsPlainText -Force
 $user=New-LocalUser -Name $name -Password $password -Description 'Disposable Kinded policy qualification' -AccountNeverExpires -PasswordNeverExpires
 $sid=$user.SID
 $users=Get-LocalGroup -SID 'S-1-5-32-545';Add-LocalGroupMember -Group $users -Member $user -ErrorAction SilentlyContinue
 Assert (!(@(Get-LocalGroupMember -SID 'S-1-5-32-544'|Where-Object {$_.SID -eq $sid}).Count)) 'Test account unexpectedly admin'
 $dir=Join-Path $env:ProgramData ('KindedKidQualification-'+$token)
 New-Item -ItemType Directory -Path $dir | Out-Null
 $cred=[pscredential]::new(".\$name",$password)
 function Run-ChildReg([string]$Arguments,[string]$Label){
  $output=Join-Path $dir ($Label+'.out.txt');$errorFile=Join-Path $dir ($Label+'.err.txt')
  $proc=Start-Process -FilePath "$env:WINDIR\System32\reg.exe" -ArgumentList $Arguments -Credential $cred -LoadUserProfile -PassThru -RedirectStandardOutput $output -RedirectStandardError $errorFile
  if(!$proc.WaitForExit(30000)){Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue;throw 'Child registry probe timed out'}
  $proc.Refresh()
  $o=[IO.File]::ReadAllText($output)+[IO.File]::ReadAllText($errorFile)
  return [pscustomobject]@{exit=$proc.ExitCode;output=$o}
 }
 $q=Run-ChildReg "query HKLM\$policy /v IncognitoModeAvailability /reg:64" 'read'
 Write-Output ('READ EXIT='+[string]$q.exit+'; OUTPUT='+$q.output)
 Assert ($q.output -match 'IncognitoModeAvailability\s+REG_DWORD\s+0x1') 'Child cannot read mandatory policy'
 $q=Run-ChildReg "add HKLM\$policy /v UnauthorizedTest /t REG_DWORD /d 1 /f /reg:64" 'write'
 Assert ($q.exit -ne 0 -and $q.output -match 'Access is denied') 'Child policy write not denied'
 $q=Run-ChildReg "query HKLM\$receipt /v Receipt /reg:64" 'receipt'
 Assert ($q.exit -ne 0 -and $q.output -match 'Access is denied') 'Child PIN receipt read not denied'
 'STANDARD CHILD: policy readable, policy write denied, PIN receipt read denied'
 Remove-KindedRegTree $h $policy $new
 Assert (@(Get-KindedRegTree $h $policy).Count -eq 0) 'Residual registry policy'
 'OWNED POLICY REMOVAL PASS'
}finally{
 if($rk){$rk.Dispose()}
 if($sid){
  Get-CimInstance Win32_UserProfile -Filter "SID='$($sid.Value)'" -ErrorAction SilentlyContinue|Where-Object {!$_.Loaded}|Remove-CimInstance -ErrorAction SilentlyContinue
  Remove-LocalUser -SID $sid -ErrorAction SilentlyContinue
 }
 if($dir -and (Test-Path -LiteralPath $dir)){Remove-Item -LiteralPath $dir -Recurse -Force}
 if($created){$h.DeleteSubKeyTree($root,$false)}
 $h.Dispose()
}
'ISOLATED POLICY/PIN QUALIFICATION PASS; test account, files and registry removed'
