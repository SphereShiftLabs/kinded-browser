# Real stable Chromium, machine policy transaction, temporary local standard account.
# Requires elevated admin and explicit host test consent. Never touches existing profiles.
param([switch]$ConfirmTemporaryHostTest)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'kid-policy-model.ps1')
. (Join-Path $PSScriptRoot 'kid-policy-registry.ps1')
function Assert($x,[string]$msg){if(!$x){throw $msg}}
Assert $ConfirmTemporaryHostTest 'Explicit temporary host test authorization required'
Assert (([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) 'Admin token required'
Assert (!(@(Get-Process chrome -ErrorAction SilentlyContinue).Count)) 'Close all Chromium processes before the temporary HKLM test'
$root='SOFTWARE\Policies\Chromium'
$h=[Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine,[Microsoft.Win32.RegistryView]::Registry64)
$existing=$h.OpenSubKey($root,$false);if($existing){$existing.Dispose();$h.Dispose();throw 'Existing Chromium policy tree; no host changes made'}
$token=[Guid]::NewGuid().ToString('N');$dir=Join-Path $env:ProgramData ('KindedKidNative-'+$token)
$created=$false;$sid=$null;$server=$null;$entries=@();$proc=$null
try{
 New-Item -ItemType Directory -Path $dir|Out-Null
 $name='KindedN'+$token.Substring(0,9);$pw=ConvertTo-SecureString ([Guid]::NewGuid().ToString('N')+'aA9!') -AsPlainText -Force
 $u=New-LocalUser -Name $name -Password $pw -Description 'Disposable Kinded native policy qualification' -AccountNeverExpires -PasswordNeverExpires
 $sid=$u.SID;$users=Get-LocalGroup -SID 'S-1-5-32-545';Add-LocalGroupMember -Group $users -Member $u -ErrorAction SilentlyContinue
 Assert (!(@(Get-LocalGroupMember -SID 'S-1-5-32-544'|Where-Object {$_.SID -eq $sid}).Count)) 'Test user unexpectedly administrator'
 $work=Join-Path $dir 'work';New-Item -ItemType Directory -Path $work|Out-Null
 # Copy only the pinned standalone runtime into the disposable lab. No source/runtime ACL changes.
 $binary=(& node -p "require('./stable-path.cjs')" | Select-Object -Last 1).Trim()
 Assert (Test-Path -LiteralPath $binary -PathType Leaf) 'Runtime missing'
 $bin=Join-Path $dir 'Chrome-bin';Copy-Item -LiteralPath (Split-Path $binary -Parent) -Destination $bin -Recurse
 $exe=Join-Path $bin 'chrome.exe'
 $acl=Get-Acl -LiteralPath $dir;$acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($sid,'ReadAndExecute','ContainerInherit,ObjectInherit','None','Allow'));Set-Acl -LiteralPath $dir -AclObject $acl
 $acl=Get-Acl -LiteralPath $work;$acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($sid,'Modify','ContainerInherit,ObjectInherit','None','Allow'));Set-Acl -LiteralPath $work -AclObject $acl
 $openssl='C:\Program Files\Git\usr\bin\openssl.exe'
 $gen=Start-Process -FilePath $openssl -ArgumentList @('req','-x509','-newkey','rsa:2048','-nodes','-keyout',(Join-Path $dir 'fixture.key'),'-out',(Join-Path $dir 'fixture.crt'),'-days','1','-subj','/CN=example.org') -Wait -PassThru -RedirectStandardOutput (Join-Path $dir 'openssl.out') -RedirectStandardError (Join-Path $dir 'openssl.err')
 Assert ((Test-Path (Join-Path $dir 'fixture.key')) -and (Test-Path (Join-Path $dir 'fixture.crt'))) 'TLS fixture certificate failed'
 $server=Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList @('kid-native-fixture.cjs',('"' + $dir + '"')) -WorkingDirectory $PSScriptRoot -PassThru -WindowStyle Hidden
 $portFile=Join-Path $dir 'port.txt';for($i=0;$i -lt 100 -and !(Test-Path $portFile);$i++){Start-Sleep -Milliseconds 100};Assert (Test-Path $portFile) 'Fixture did not start'
 $port=[int](Get-Content $portFile -Raw)
 # Fixture ID is not Kinded's release identity and must never be accepted as such.
 $m=New-KindedKidPolicy -AllowedHosts @('example.org') -ExtensionId ('a'*32) -UpdateUrl 'https://example.org/update.xml'
 $entries=@(Get-KindedPolicyEntries $m)+@([pscustomobject]@{path=$root;name='DownloadDirectory';kind='String';value=(Join-Path $work 'downloads')},[pscustomobject]@{path=$root;name='PromptForDownloadLocation';kind='DWord';value=0})
 $e=$h.OpenSubKey($root,$false);if($e){$e.Dispose();throw 'Policy tree appeared during setup'}
 Assert (!(@(Get-Process chrome -ErrorAction SilentlyContinue).Count)) 'Chromium started during setup; no policy written'
 # The navigation harness uses a temporary CDP-enabled test configuration. The
 # real remote-debugging denial is then tested with the complete policy.
 $navigationEntries=@($entries|Where-Object {$_.name -notin @('RemoteDebuggingAllowed','DeveloperToolsAvailability')})
 $cred=[pscredential]::new(".\$name",$pw)
 $profile=Join-Path $work 'profile-native'
 function Start-ChildBrowser([string]$label,[string[]]$extra,[string]$target="https://example.org:$port/"){
  $out=Join-Path $dir ($label+'.out.txt');$err=Join-Path $dir ($label+'.err.txt')
  $args=@('--no-first-run','--no-default-browser-check','--disable-background-networking','--no-proxy-server',('--user-data-dir="'+$profile+'"'),'--host-resolver-rules="MAP * 127.0.0.1"','--ignore-certificate-errors','--enable-logging=stderr')+$extra+@($target)
  return Start-Process -FilePath $exe -ArgumentList $args -WorkingDirectory $bin -Credential $cred -LoadUserProfile -PassThru -RedirectStandardOutput $out -RedirectStandardError $err
 }
 function Stop-ChildBrowsers {
  foreach($p in Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" -ErrorAction SilentlyContinue){
   try{if((Invoke-CimMethod -InputObject $p -MethodName GetOwnerSid).Sid -eq $sid.Value){Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue}}catch{}
  }
  Start-Sleep -Milliseconds 800
 }
 function Wait-DevTools([string]$label){
  $f=Join-Path $profile 'DevToolsActivePort'
  for($i=0;$i -lt 160 -and !(Test-Path -LiteralPath $f);$i++){Start-Sleep -Milliseconds 100}
  if(!(Test-Path -LiteralPath $f)){Get-Content (Join-Path $dir ($label+'.err.txt')) -Tail 12 -ErrorAction SilentlyContinue|Out-Host;throw 'Test CDP endpoint unavailable'}
 }
 # First qualify secondary-logon rendering without any Chromium policy; never
 # interpret a failed browser startup as proof that a restriction works.
 $p=Start-ChildBrowser 'baseline' @('--remote-debugging-port=0')
 Wait-DevTools 'baseline'
 & node (Join-Path $PSScriptRoot 'kid-native-browser-probe.cjs') $profile $port baseline
 Assert ($LASTEXITCODE -eq 0) 'Disposable Windows account cannot render baseline Chromium'
 Stop-ChildBrowsers
 $f=Join-Path $profile 'DevToolsActivePort';if(Test-Path -LiteralPath $f){Remove-Item -LiteralPath $f}
 $e=$h.OpenSubKey($root,$false);if($e){$e.Dispose();throw 'Policy root appeared during baseline'}
 $created=$true
 Sync-KindedRegTree $h $root @() $navigationEntries
 'NATIVE MACHINE POLICY REGISTRY READBACK PASS (navigation fixture)'
 $p=Start-ChildBrowser 'navigation' @('--remote-debugging-port=0')
 Wait-DevTools 'navigation'
 & node (Join-Path $PSScriptRoot 'kid-native-browser-probe.cjs') $profile $port navigation
 Assert ($LASTEXITCODE -eq 0) 'Native navigation probe failed'
 Stop-ChildBrowsers
 $hits=Get-Content (Join-Path $dir 'hits.txt') -ErrorAction SilentlyContinue
 Assert (!($hits -match 'example.net|sub.example.org')) 'Blocked navigation reached local server'
 $f=Join-Path $profile 'DevToolsActivePort';if(Test-Path -LiteralPath $f){Remove-Item -LiteralPath $f}
 $p=Start-ChildBrowser 'incognito' @('--remote-debugging-port=0','--incognito')
 Wait-DevTools 'incognito'
 & node (Join-Path $PSScriptRoot 'kid-native-browser-probe.cjs') $profile $port incognito
 Assert ($LASTEXITCODE -eq 0) 'Native incognito probe failed'
 Stop-ChildBrowsers
 if(Test-Path -LiteralPath $f){Remove-Item -LiteralPath $f}
 Sync-KindedRegTree $h $root $navigationEntries $entries
 'FULL NATIVE POLICY READBACK PASS'
 $p=Start-ChildBrowser 'remote-debug' @('--remote-debugging-port=0')
 Start-Sleep -Seconds 10
 Assert (!(Test-Path -LiteralPath $f)) 'Remote debugging port created under mandatory policy'
 Assert (!$p.HasExited) 'Browser did not remain running during debugging refusal probe'
 $err=Get-Content (Join-Path $dir 'remote-debug.err.txt') -Raw -ErrorAction SilentlyContinue
 Write-Output ('Remote debugging diagnostic: '+([string]$err -split '\r?\n'|Where-Object {$_ -match 'debugging|policy'}|Select-Object -First 5))
 Stop-ChildBrowsers
 'REMOTE DEBUGGING REFUSAL PASS'
 $p=Start-ChildBrowser 'headless' @('--headless','--dump-dom')
 Assert ($p.WaitForExit(20000)) 'Headless launch did not exit under mandatory policy'
 $headlessErr=Get-Content (Join-Path $dir 'headless.err.txt') -Raw -ErrorAction SilentlyContinue
 $headlessOut=Get-Content (Join-Path $dir 'headless.out.txt') -Raw -ErrorAction SilentlyContinue
 Assert ($headlessErr -match '(?i)headless.*(disallow|disabl|policy|admin)') 'No explicit headless policy refusal diagnostic'
 if($headlessOut -match 'KINDED_NATIVE_POLICY_FIXTURE'){Write-Output 'HEADLESS LIMITATION: policy refusal diagnostic emitted but approved page DOM returned; cannot claim full headless prevention'}
 $p=Start-ChildBrowser 'headless-blocked' @('--headless','--dump-dom') "https://example.net:$port/"
 Assert ($p.WaitForExit(20000)) 'Unapproved headless launch did not exit'
 $blockedOut=Get-Content (Join-Path $dir 'headless-blocked.out.txt') -Raw -ErrorAction SilentlyContinue
 Assert ($blockedOut -notmatch 'KINDED_NATIVE_POLICY_FIXTURE') 'Unapproved headless destination returned fixture DOM'
 Assert (!((Get-Content (Join-Path $dir 'hits.txt') -ErrorAction SilentlyContinue) -match 'example.net|sub.example.org')) 'Unapproved headless navigation reached local server'
 Write-Output 'HEADLESS UNAPPROVED NETWORK BLOCK PASS; standalone headless refusal remains unqualified'
}catch{
 Write-Output ('NATIVE FIXTURE FAILURE: '+$_.Exception.Message)
 foreach($f in Get-ChildItem -LiteralPath $dir -Filter '*.err.txt' -ErrorAction SilentlyContinue){Write-Output ('DIAGNOSTICS '+$f.Name);Get-Content -LiteralPath $f.FullName -Tail 25 -ErrorAction SilentlyContinue|Out-Host}
 throw
}finally{
 # Never stop unrelated processes. Only the disposable account's Chromium children.
 if($sid){foreach($p in Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" -ErrorAction SilentlyContinue){try{if((Invoke-CimMethod -InputObject $p -MethodName GetOwnerSid).Sid -eq $sid.Value){Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue}}catch{}}}
 if($created){
  Assert-KindedRegTree $h $root $entries -PermitMissing
  foreach($e in $entries){Remove-KindedRegEntry $h $e}
  if(@(Get-KindedRegTree $h $root).Count){throw 'Residual non-test policy; stop for administrator review'}
  $h.DeleteSubKeyTree($root,$false)
 }
 $h.Dispose()
 if($server -and !$server.HasExited){Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue}
 if($sid){
  Get-CimInstance Win32_UserProfile -Filter "SID='$($sid.Value)'" -ErrorAction SilentlyContinue|Where-Object {!$_.Loaded}|Remove-CimInstance -ErrorAction SilentlyContinue
  Remove-LocalUser -SID $sid -ErrorAction SilentlyContinue
 }
 if(Test-Path -LiteralPath $dir){Remove-Item -LiteralPath $dir -Recurse -Force}
}
'NATIVE QUALIFICATION CLEANUP PASS: temporary HKLM policy, account, profile and lab removed'
