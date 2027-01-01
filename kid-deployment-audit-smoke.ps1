# Isolated ACL qualification; no existing installations or application-control policies modified.
$ErrorActionPreference='Stop'
function Assert($ok,[string]$message){if(!$ok){throw $message}}
Assert (([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) 'Elevated test required'
$token=[Guid]::NewGuid().ToString('N')
$dir=Join-Path $env:ProgramFiles ('KindedKidAclQualification-'+$token)
$out=Join-Path $env:ProgramData ('KindedKidAclQualification-'+$token)
$sid=$null
try{
 New-Item -ItemType Directory -Path $dir,$out|Out-Null
 $marker=Join-Path $dir 'installed-runtime-fixture.txt'
 [IO.File]::WriteAllText($marker,'known-good')
 $name='KindedQ'+$token.Substring(0,9)
 $password=ConvertTo-SecureString (([Guid]::NewGuid().ToString('N'))+'aA9!') -AsPlainText -Force
 $u=New-LocalUser -Name $name -Password $password -Description 'Disposable Kinded installed ACL qualification' -AccountNeverExpires -PasswordNeverExpires
 $sid=$u.SID
 Add-LocalGroupMember -Group (Get-LocalGroup -SID 'S-1-5-32-545') -Member $u -ErrorAction SilentlyContinue
 Assert (!(@(Get-LocalGroupMember -SID 'S-1-5-32-544'|Where-Object {$_.SID -eq $sid}).Count)) 'Unexpected administrative account'
 $credential=[pscredential]::new(".\$name",$password)
 function Invoke-Probe([string]$label,[string]$cmd){
  $stdout=Join-Path $out ($label+'.txt');$stderr=Join-Path $out ($label+'.err')
  $p=Start-Process -FilePath "$env:WINDIR\System32\cmd.exe" -ArgumentList ('/d /c '+$cmd) -Credential $credential -LoadUserProfile -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr
  if(!$p.WaitForExit(30000)){Stop-Process -Id $p.Id -Force;throw "Child $label test timed out"}
  return ([IO.File]::ReadAllText($stdout)+[IO.File]::ReadAllText($stderr))
 }
 $r=Invoke-Probe 'read' ('type "'+$marker+'"')
 Assert ($r -match 'known-good') "Read failed: $r"
 foreach($probe in @(@{label='overwrite';cmd=('echo unauthorized > "'+$marker+'"')},@{label='delete';cmd=('del /f /q "'+$marker+'"')},@{label='create';cmd=('echo unauthorized > "'+(Join-Path $dir 'unauthorized.txt')+'"')})){
  $r=Invoke-Probe $probe.label $probe.cmd
  Assert ($r -match 'Access is denied') ("Expected Windows denial for "+$probe.label+": "+$r)
  Write-Output ($probe.label+' DENIED')
 }
 Assert ([IO.File]::ReadAllText($marker) -eq 'known-good') 'Fixture modified'
 Assert (!(Test-Path (Join-Path $dir 'unauthorized.txt'))) 'Child created a file'
 $audit= & (Join-Path $PSScriptRoot 'kid-deployment-audit.ps1') -ChildSid $sid.Value|ConvertFrom-Json
 Assert ($audit.checks.localEnabledStandardAccount) 'Audit did not identify local standard user'
 Assert ($audit.status -in @('not-ready','requires-end-to-end-qualification')) 'Unexpected readiness claim'
 $audit|ConvertTo-Json -Depth 6
 'DEPLOYMENT AUDIT AND INSTALLED ACL FIXTURE PASS'
}finally{
 if($sid){
  Get-CimInstance Win32_UserProfile -Filter "SID='$($sid.Value)'" -ErrorAction SilentlyContinue|Where-Object {!$_.Loaded}|Remove-CimInstance -ErrorAction SilentlyContinue
  Remove-LocalUser -SID $sid -ErrorAction SilentlyContinue
 }
 foreach($p in @($dir,$out)){if(Test-Path -LiteralPath $p){Remove-Item -LiteralPath $p -Recurse -Force}}
}
'ACL QUALIFICATION CLEANUP PASS'
