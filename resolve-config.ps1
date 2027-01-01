# The runtime and profile boundaries are intentionally fixed in schema 1.
function Get-KindedProfilePath {
    $config=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'runtime-config.json') -Raw | ConvertFrom-Json
    $names=@($config.PSObject.Properties.Name)
    if ($names.Count -ne 4 -or $config.schema -ne 1 -or $config.profileRelativePath -cne 'Kinded/Chromium/Profile' -or $config.runtimePin -cne 'stable-runtime.json' -or $config.liveSocialEnabled -ne $false) { throw 'Invalid Kinded runtime configuration' }
    if(-not $env:LOCALAPPDATA){throw 'Local application data directory unavailable'}
    $candidate=[IO.Path]::GetFullPath($env:LOCALAPPDATA)
    foreach($part in @('Kinded','Chromium','Profile')){
        $candidate=Join-Path $candidate $part
        if(Test-Path -LiteralPath $candidate){
            $item=Get-Item -LiteralPath $candidate -Force
            if(-not $item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'Profile path is not an ordinary directory; refusing to launch'}
        }
    }
    return $candidate
}