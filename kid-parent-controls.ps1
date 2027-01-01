# Parent-operated command menu; deliberately no web/native-messaging elevation bridge.
$ErrorActionPreference='Stop'
$helper=Join-Path $PSScriptRoot 'kid-policy.ps1'
if(!([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){
 throw 'Open the administrator-installed Kinded Parent Controls shortcut with Windows administrator consent.'
}
while($true){
 Write-Host ''
 Write-Host 'Kinded Parent Controls'
 Write-Host 'Only for a dedicated, approved managed child computer.'
 Write-Host '1. Inspect installed policies'
 Write-Host '2. Install protected Kid Mode'
 Write-Host '3. Change approved HTTPS websites'
 Write-Host '4. Change parent PIN'
 Write-Host '5. Repair interrupted or missing policy values'
 Write-Host '6. Remove Kid Mode policies'
 Write-Host '0. Exit'
 $choice=Read-Host 'Choose'
 if($choice -eq '0'){break}
 try{
  if($choice -eq '1'){& $helper -Mode Status;continue}
  $m=switch($choice){'2'{'Apply'};'3'{'SetAllowlist'};'4'{'ChangePin'};'5'{'Repair'};'6'{'Remove'};default{$null}}
  if(!$m){Write-Host 'Choose one of the listed options.';continue}
  $confirm=Read-Host "Type the dedicated machine name ($env:COMPUTERNAME) to confirm"
  if($confirm -cne $env:COMPUTERNAME){Write-Host 'Cancelled.';continue}
  if($m -in @('Apply','SetAllowlist')){
   $text=Read-Host 'Approved exact HTTPS hostnames, comma-separated (blank for PBS Kids and NASA Space Place)'
   if([string]::IsNullOrWhiteSpace($text)){
    if($m -eq 'SetAllowlist'){Write-Host 'Blank change cancelled; provide the explicit approved list.';continue}
    & $helper -Mode $m -ConfirmDedicatedMachine $confirm
   }else{
    $hosts=@($text.Split(',')|ForEach-Object{$_.Trim()})
    & $helper -Mode $m -ConfirmDedicatedMachine $confirm -AllowedHosts $hosts
   }
  }else{& $helper -Mode $m -ConfirmDedicatedMachine $confirm}
 }catch{Write-Host ("Parent operation refused: "+$_.Exception.Message) -ForegroundColor Yellow}
}
