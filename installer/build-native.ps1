param([string]$Work,[string]$Output,[switch]$Isolated)
$ErrorActionPreference='Stop'
$version=(Get-Content "$PSScriptRoot\..\kinded-core\manifest.json" -Raw | ConvertFrom-Json).version
if($version -notmatch '^[0-9]+[.][0-9]+[.][0-9]+$'){throw 'Invalid version'}
$base=Get-Content "$PSScriptRoot\Setup.cs" -Raw -Encoding utf8
$gui=$base.Substring(0,$base.IndexOf('class Setup {')).Replace('APP_VERSION',$version).Replace('RunProgress(Action work)','RunProgress(Action work,bool removing)').Replace('"Installing Kinded..."','removing?"Uninstalling Kinded…":"Installing Kinded…"').Replace('"Verifying package integrity','removing?"Removing the browser and keeping your profile.":"Verifying package integrity').Replace('dlg.Shown += async delegate {','bool done=false;dlg.FormClosing+=(s,e)=>{if(!done)e.Cancel=true;};dlg.Shown += async delegate {').Replace('finally { anim.Stop();','finally { done=true;anim.Stop();')
$gui=$gui.Remove($gui.IndexOf('  public static DialogResult AskInstall'),$gui.IndexOf('  public static void ShowInfo')-$gui.IndexOf('  public static DialogResult AskInstall'))
$code=Get-Content "$PSScriptRoot\Maintenance.cs" -Raw -Encoding utf8
$opts=@('/nologo','/target:winexe','/platform:x64','/optimize+',"/win32icon:$Work\pkg\app\kinded.ico",'/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll','/reference:System.Web.Extensions.dll','/reference:Microsoft.CSharp.dll','/reference:System.IO.Compression.dll')
$dir=Join-Path $Work 'native'
if($Isolated){
 $dir+='-test'
 $opts+='/define:ISOLATED'
 $code=$code.Replace('TEST_HOME',"$Work\kinded-install-ga3322").Replace('TEST_KEY','nativega3322')
}
New-Item -Type Directory -Force $dir | Out-Null
$csc="$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$code | Set-Content "$dir\Main.cs" -Encoding utf8BOM
$gui.Replace('Kinded Setup','Uninstall Kinded') | Set-Content "$dir\RemoveUI.cs" -Encoding utf8BOM
& $csc @opts /define:REMOVE "/out:$dir\remove.exe" "$dir\Main.cs" "$dir\RemoveUI.cs"
if($LASTEXITCODE){throw 'Removal compilation failed'}
$overlay=Join-Path $Work 'welcome16'
New-Item -ItemType Directory -Force "$overlay\app" | Out-Null
(Get-Content "$PSScriptRoot\KindedLauncher.cs" -Raw -Encoding utf8).Replace('APP_VERSION',$version) | Set-Content "$dir\Launcher.cs" -Encoding utf8BOM
& $csc @opts "/out:$overlay\app\Kinded.exe" "$dir\Launcher.cs" "$PSScriptRoot\KindedIdentity.cs"
if($LASTEXITCODE){throw 'Launcher compilation failed'}
$inventory=@{}
foreach($line in Get-Content "$Work\rc14\SHA256SUMS.txt"){$inventory[$line.Substring(66)]=$line.Substring(0,64)}
$inventory['app\Kinded.exe']=(Get-FileHash "$overlay\app\Kinded.exe").Hash.ToLower()
$dest="$overlay\app\kinded-core"
New-Item -Type Directory -Force $dest|Out-Null
foreach($name in 'manifest.json','release-key.json','updates.js','updates-ui.js','kinded-start16.js','orbit.html','legacy-welcome.js','kinded-tab.svg','artificial-overlord.jpg','cleanup.html','cleanup.js','cleanup.css','solar-start.js','tour-route.js','newtab.js','lightbar-worker.js','onboard.html','onboard-port.js','welcome.html','welcome.css','welcome.js','sphereshift-opening.webm','live.html','live.js','lightbar-items.js','newtab-pulse.js','newtab.html','sidecar.js','worker.js'){
  Copy-Item "$PSScriptRoot\..\kinded-core\$name" $dest -Force
  $inventory["app\kinded-core\$name"]=(Get-FileHash "$dest\$name").Hash.ToLower()
}
$skin=Join-Path $overlay 'app\kinded-theme'
New-Item -Type Directory -Force $skin|Out-Null
Copy-Item "$PSScriptRoot\..\kinded-theme\manifest.json" $skin -Force
$inventory['app\kinded-theme\manifest.json']=(Get-FileHash "$skin\manifest.json").Hash.ToLower()
$inventory.Keys|Sort-Object|ForEach-Object {$inventory[$_]+'  '+$_}|Set-Content "$overlay\SHA256SUMS.txt" -Encoding utf8
Push-Location $overlay
try{
 & 'C:\Program Files\7-Zip\7z.exe' a -bso0 -t7z "$Work\welcome16.7z" app SHA256SUMS.txt
 if($LASTEXITCODE){throw 'Launcher packaging failed'}
}finally{Pop-Location}
$resources=@("/resource:$dir\remove.exe,remove.exe")
$lines=@()
foreach($name in 'engine.7z','body.7z','rc14.7z','welcome16.7z','7z.exe','7z.dll','License.txt'){
 $file=if($name.EndsWith('.7z')){"$Work\$name"}else{"C:\Program Files\7-Zip\$name"}
 $hash=(Get-FileHash -LiteralPath $file).Hash
 $lines+='WriteResource(tmp,"'+$name+'","'+$hash+'");'
 $resources+="/resource:$file,$name"
}
$unpack=(Get-Content "$PSScriptRoot\CompactDecode.cs" -Raw).Replace('// RESOURCES',($lines -join [Environment]::NewLine)).Replace('static void Unpack','public static void Unpack')
$license='public static void License(){using(var r=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("License.txt")))using(var f=new Form()){f.Text="7-Zip | https://www.7-zip.org/";f.Width=750;f.Height=550;f.Controls.Add(new TextBox{Dock=DockStyle.Fill,Multiline=true,ScrollBars=ScrollBars.Vertical,ReadOnly=true,Text=r.ReadToEnd()});f.ShowDialog();}}'
($gui+'class Setup {'+$unpack+$license+'}') | Set-Content "$dir\SetupUI.cs" -Encoding utf8BOM
& $csc @opts @resources "/out:$Output" "$PSScriptRoot\KindedIdentity.cs" "$dir\Main.cs" "$dir\SetupUI.cs"
if($LASTEXITCODE){throw 'Setup compilation failed'}
(Get-Item $Output).Length
