# Read-only policy model; no registry writes or elevation.
Set-StrictMode -Version Latest
function New-KindedKidPolicy {
 param([string[]]$AllowedHosts=@('pbskids.org','www.pbskids.org','spaceplace.nasa.gov'),[string]$ExtensionId,[string]$UpdateUrl)
 if($ExtensionId -cnotmatch '^[a-p]{32}$'){throw 'A reviewed stable Kinded extension ID is required'}
 $uri=$null
 if(-not [Uri]::TryCreate($UpdateUrl,[UriKind]::Absolute,[ref]$uri) -or $uri.Scheme -ne 'https' -or $uri.UserInfo -or $uri.Fragment -or $uri.Query -or $uri.Port -ne 443 -or $uri.HostNameType -ne [UriHostNameType]::Dns -or $uri.AbsolutePath -eq '/'){throw 'A reviewed HTTPS extension update-manifest URL is required'}
 if($AllowedHosts.Count -lt 1 -or $AllowedHosts.Count -gt 100){throw 'Choose 1-100 approved HTTPS hosts'}
 $hosts=@()
 foreach($h in $AllowedHosts){
  if(-not $h -or $h.Length -gt 253 -or $h -cnotmatch '^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$' -or $h.EndsWith('.local') -or $h.EndsWith('.localhost') -or $h.EndsWith('.test') -or $h.EndsWith('.invalid') -or $h.EndsWith('.example') -or $h -match '(^|\.)xn--'){throw 'Use only explicit lowercase public DNS hostnames; no schemes, wildcards, paths or local hosts'}
  if($hosts -contains $h){throw 'Duplicate allowed host'}
  $hosts+= $h
 }
 $hosts=@($hosts|Sort-Object)
 $urls=@($hosts|ForEach-Object{'https://.'+$_})
 $scalars=[ordered]@{
  IncognitoModeAvailability=1;BrowserGuestModeEnabled=0;BrowserAddPersonEnabled=0;BrowserSignin=0
  DeveloperToolsAvailability=2;RemoteDebuggingAllowed=0;ExtensionDeveloperModeSettings=1;HeadlessMode=2
  DownloadRestrictions=3;ForceGoogleSafeSearch=1;ForceYouTubeRestrict=2
  DefaultGeolocationSetting=2;DefaultNotificationsSetting=2;DefaultClipboardSetting=2;DefaultSensorsSetting=2
  AudioCaptureAllowed=0;VideoCaptureAllowed=0;DefaultPopupsSetting=2;PasswordManagerEnabled=0
  DefaultSearchProviderEnabled=0;SyncDisabled=1
  DnsOverHttpsMode='off';PrintingEnabled=0
 }
 $lists=[ordered]@{URLBlocklist=@('*');URLAllowlist=$urls;ExtensionInstallBlocklist=@('*');ExtensionInstallAllowlist=@($ExtensionId);ExtensionInstallForcelist=@("$ExtensionId;$UpdateUrl")}
 return [ordered]@{schema=1;root='SOFTWARE\Policies\Chromium';extensionId=$ExtensionId;updateUrl=$UpdateUrl;allowedHosts=$hosts;scalars=$scalars;lists=$lists;managed=[ordered]@{KidModeEnabled=1;KidAllowedHostsJson=(ConvertTo-Json -InputObject $hosts -Compress)}}
}
function Get-KindedPolicyEntries($Plan){
 $e=@()
 foreach($n in $Plan.scalars.Keys){$v=$Plan.scalars[$n];$kind=if($v -is [int]){'DWord'}else{'String'};$e+= [pscustomobject]@{path=$Plan.root;name=$n;kind=$kind;value=$v}}
 foreach($n in $Plan.lists.Keys){$i=0;foreach($v in $Plan.lists[$n]){$i++;$e+= [pscustomobject]@{path=($Plan.root+'\'+$n);name=[string]$i;kind='String';value=[string]$v}}}
 foreach($n in $Plan.managed.Keys){$v=$Plan.managed[$n];$kind=if($v -is [int]){'DWord'}else{'String'};$e+= [pscustomobject]@{path=($Plan.root+'\3rdparty\extensions\'+$Plan.extensionId+'\policy');name=$n;kind=$kind;value=$v}}
 return $e
}
function Test-KindedPinFormat([string]$Pin){return ($Pin -cmatch '^[0-9]{8,12}$')}
function New-KindedPinRecord([string]$Pin){
 if(-not (Test-KindedPinFormat $Pin)){throw 'Choose 8-12 digits'}
 $salt=New-Object byte[] 32
 $rng=[Security.Cryptography.RandomNumberGenerator]::Create();try{$rng.GetBytes($salt)}finally{$rng.Dispose()}
 $k=[Security.Cryptography.Rfc2898DeriveBytes]::new($Pin,$salt,210000,[Security.Cryptography.HashAlgorithmName]::SHA256)
 try{return [ordered]@{salt=[Convert]::ToBase64String($salt);hash=[Convert]::ToBase64String($k.GetBytes(32));iterations=210000}}finally{$k.Dispose()}
}
function Test-KindedPin([string]$Pin,$Record){
 if(-not (Test-KindedPinFormat $Pin) -or $Record.iterations -ne 210000){return $false}
 $salt=[Convert]::FromBase64String($Record.salt);$expected=[Convert]::FromBase64String($Record.hash)
 if($salt.Length -ne 32 -or $expected.Length -ne 32){throw 'Invalid PIN receipt'}
 $k=[Security.Cryptography.Rfc2898DeriveBytes]::new($Pin,$salt,210000,[Security.Cryptography.HashAlgorithmName]::SHA256)
 try{$actual=$k.GetBytes(32);$d=0;for($i=0;$i -lt 32;$i++){$d=$d -bor ($actual[$i] -bxor $expected[$i])};return ($d -eq 0)}finally{$k.Dispose()}
}

# Mutate only an administrator-owned receipt; callers persist before reporting a failed attempt.
function Update-KindedParentAttempt($Receipt,[string]$Pin,[long]$Now){
 if($Receipt.retryAfter -gt $Now){return 'throttled'}
 if(!(Test-KindedPin $Pin $Receipt.pin)){
  $Receipt.failures=[Math]::Min(100,[int]$Receipt.failures+1)
  if($Receipt.failures -ge 5){$Receipt.retryAfter=$Now+300}
  return 'denied'
 }
 $Receipt.failures=0;$Receipt.retryAfter=0
 return 'authorized'
}
