# Read-only deployment prerequisites. Does not change Windows application control.
param([Parameter(Mandatory=$true)][string]$ChildSid)
$ErrorActionPreference='Stop'
$sid=[Security.Principal.SecurityIdentifier]::new($ChildSid)
$admin=([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if(!$admin){throw 'Run the audit from the parent administrator account'}
$checks=[ordered]@{}
$checks.activeDirectoryJoined=[bool](Get-CimInstance Win32_ComputerSystem).PartOfDomain
# This release qualifies local standard accounts on a dedicated managed machine;
# group nesting/domain administrator accounts require separate policy qualification.
$user=Get-LocalUser -SID $sid -ErrorAction SilentlyContinue
$checks.localEnabledStandardAccount=[bool]($user -and $user.Enabled -and !(@(Get-LocalGroupMember -SID 'S-1-5-32-544'|Where-Object {$_.SID -eq $sid}).Count))
$trusted=Join-Path $env:ProgramFiles 'Kinded\KidMode'
$checks.reviewedHelperInstalled=Test-Path -LiteralPath (Join-Path $trusted 'approved-deployment.json') -PathType Leaf
$checks.appLockerExecutableEnforced=$false;$checks.appLockerScriptEnforced=$false;$checks.appLockerInstallerEnforced=$false;$checks.appIdentityRunning=$false
try{
 [xml]$p=Get-AppLockerPolicy -Effective -Xml
 foreach($c in $p.AppLockerPolicy.RuleCollection){
  if($c.Type -eq 'Exe' -and $c.EnforcementMode -eq 'Enabled'){$checks.appLockerExecutableEnforced=$true}
  if($c.Type -eq 'Script' -and $c.EnforcementMode -eq 'Enabled'){$checks.appLockerScriptEnforced=$true}
  if($c.Type -eq 'Msi' -and $c.EnforcementMode -eq 'Enabled'){$checks.appLockerInstallerEnforced=$true}
 }
 $checks.appIdentityRunning=(Get-Service AppIDSvc -ErrorAction Stop).Status -eq 'Running'
}catch{}
$checks.nativePolicyPresent=Test-Path 'HKLM:\SOFTWARE\Policies\Chromium'
# Even passing configuration checks is not a claim of successful enforcement.
$failed=@($checks.Keys|Where-Object {!$checks[$_]})
[pscustomobject]@{schema=1;status=if($failed.Count){'not-ready'}else{'requires-end-to-end-qualification'};checks=$checks;missing=$failed;requiredLiveTests=@('Private Kinded CRX force-installed and not removable','Child denied policy/receipt and installed binary modification','Child cannot launch other browsers, portable executables or alternate unrestricted network clients','Child cannot change approved hosts or weaken protection','Native browser navigation, incognito, profile, developer tools, extensions, downloads and safe-search verified') }|ConvertTo-Json -Depth 5
