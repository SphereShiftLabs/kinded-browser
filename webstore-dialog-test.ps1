# Disposable test profiles only. Use the actual store confirmation UI.
param([Parameter(Mandatory)][int]$BrowserProcess,[Parameter(Mandatory)][string]$Profile,
 [Parameter(Mandatory)][ValidateSet('uBlock Origin Lite','Dark Reader','Bitwarden','Grammarly','Google Translate')][string]$DisplayName,[switch]$Remove)
$ErrorActionPreference='Stop'
if ((Split-Path $Profile -Parent).TrimEnd('\') -ne [IO.Path]::GetTempPath().TrimEnd('\') -or
    (Split-Path $Profile -Leaf) -notmatch '^kinded-(ext-compat|store-qualification)-[a-zA-Z0-9]{6}$') {throw 'Expected disposable profile'}
$p=Get-CimInstance Win32_Process -Filter "ProcessId = $BrowserProcess"
$browser=(& node -p "require('./stable-path.cjs')")
if (!$browser -or $p.ExecutablePath -ne $browser -or !$p.CommandLine.Contains("--user-data-dir=$Profile") -or !$p.CommandLine.Contains('--remote-debugging-port=0')) {throw 'Unexpected test instance'}
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$auto=[System.Windows.Automation.AutomationElement]
$scope=[System.Windows.Automation.TreeScope]::Descendants
$pidFilter=[System.Windows.Automation.PropertyCondition]::new($auto::ProcessIdProperty,$BrowserProcess)
$windowFilter=[System.Windows.Automation.PropertyCondition]::new($auto::ControlTypeProperty,[System.Windows.Automation.ControlType]::Window)
$action=if($Remove){'Remove'}else{'Add'}
$buttonName=if($Remove){'Remove'}else{'Add extension'}
$buttonFilter=[System.Windows.Automation.PropertyCondition]::new($auto::NameProperty,$buttonName)
for($i=0;$i -lt 22;$i++){
 foreach($w in $auto::RootElement.FindAll([System.Windows.Automation.TreeScope]::Children,$pidFilter)){
  if(!$Remove -and $w.Current.Name -notlike '*Chrome Web Store*') {continue}
  foreach($dialog in $w.FindAll($scope,$windowFilter)){
   if($dialog.Current.Name -notmatch ('^' + $action + ' "' + [regex]::Escape($DisplayName) + '(?:[ :\-].*)?"\?$')) {continue}
   $button=$dialog.FindFirst($scope,$buttonFilter)
   if($button -and $button.Current.IsEnabled -and !$button.Current.IsOffscreen){
    $button.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
    exit 0
   }
  }
 }
 Start-Sleep -Milliseconds 300
}
throw "No matching install dialog for $DisplayName"
