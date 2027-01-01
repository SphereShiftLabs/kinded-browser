# Optional adult Windows policy writer. Plan is read-only. Apply/Rollback affect
# the current Windows user's Chromium policies (not Chrome or Edge). The
# normal launcher uses isolated profile defaults and does not touch this key.
param([ValidateSet('Plan','Apply','Rollback')][string]$Mode='Plan')
$ErrorActionPreference='Stop'
$reg='HKCU:\Software\Policies\Chromium'
$backupDir=Join-Path $env:LOCALAPPDATA 'Kinded\Chromium\PolicyBackup'
$backup=Join-Path $backupDir 'adult-policy-receipt.json'
$values=[ordered]@{
    DefaultSearchProviderEnabled=1
    DefaultSearchProviderName='Kinded Search'
    DefaultSearchProviderKeyword='kinded'
    DefaultSearchProviderSearchURL='https://sphereshiftlabs.com/start/?q={searchTerms}'
    HomepageLocation='https://sphereshiftlabs.com/'
    HomepageIsNewTabPage=0
    ShowHomeButton=1
    PromptForDownloadLocation=1
    DefaultGeolocationSetting=3
    DefaultNotificationsSetting=3
    DefaultClipboardSetting=3
    DefaultSensorsSetting=2
}
if($Mode -eq 'Plan'){ $values | ConvertTo-Json; return }
# Policies are shared by all unbranded Chromium instances under this user.
# Do not modify them while any such instance is running.
$running=@(Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe'" | Where-Object {
    $_.ExecutablePath -and (Get-Item -LiteralPath $_.ExecutablePath -ErrorAction SilentlyContinue).VersionInfo.ProductName -eq 'Chromium'
})
if($running.Count){throw 'Close all Chromium instances before applying or rolling back shared Chromium policies.'}
if($Mode -eq 'Apply'){
    if(Test-Path -LiteralPath $backup){throw 'Policy receipt already exists; rollback or inspect before reapplying.'}
    $present=@()
    if(Test-Path -LiteralPath $reg){$key=Get-Item -LiteralPath $reg;$present=@($key.GetValueNames())}
    # Never overwrite existing policy settings, even if they happen to match.
    $conflicts=@($values.Keys | Where-Object {$present -contains $_})
    if($conflicts.Count){throw ('Existing Chromium policy conflicts: '+($conflicts -join ', '))}
    New-Item -ItemType Directory -Force $backupDir | Out-Null
    $receipt=[ordered]@{schema=1;registry=$reg;createdUtc=[DateTime]::UtcNow.ToString('o');createdValues=$values}
    $receipt | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $backup -Encoding UTF8
    try { New-Item -Path $reg -Force | Out-Null }
    catch {
        # No policy value has been written at this point. Preserve failure evidence,
        # but don't strand a receipt that would prevent a later authorized retry.
        Move-Item -LiteralPath $backup -Destination (Join-Path $backupDir ('failed-'+[guid]::NewGuid().ToString('N')+'.json'))
        throw
    }
    foreach($name in $values.Keys){
        $type=if($values[$name] -is [int]){'DWord'}else{'String'}
        New-ItemProperty -LiteralPath $reg -Name $name -Value $values[$name] -PropertyType $type -ErrorAction Stop | Out-Null
    }
    Write-Host "Applied adult Chromium policy; rollback receipt: $backup"
    return
}
if(-not (Test-Path -LiteralPath $backup)){throw 'No Kinded policy receipt; nothing will be removed'}
$r=Get-Content -LiteralPath $backup -Raw | ConvertFrom-Json
if($r.schema -ne 1 -or $r.registry -ne $reg){throw 'Invalid policy receipt'}
foreach($name in $values.Keys){
    $entry=$r.createdValues.PSObject.Properties[$name]
    if(-not $entry -or ([string]$entry.Value) -ne ([string]$values[$name])){throw "Receipt differs: $name"}
}
# Preflight the entire rollback. Leave other policy keys and changed values untouched.
if(Test-Path -LiteralPath $reg){
    $key=Get-Item -LiteralPath $reg
    foreach($name in $values.Keys){
        if($key.GetValueNames() -contains $name -and ([string]$key.GetValue($name)) -ne ([string]$values[$name])){throw "Policy changed since Kinded applied it: $name"}
    }
    foreach($name in $values.Keys){if($key.GetValueNames() -contains $name){Remove-ItemProperty -LiteralPath $reg -Name $name -ErrorAction Stop}}
}
Move-Item -LiteralPath $backup -Destination (Join-Path $backupDir ('rolled-back-'+[guid]::NewGuid().ToString('N')+'.json'))
Write-Host 'Rolled back only the Kinded-created policy values.'
