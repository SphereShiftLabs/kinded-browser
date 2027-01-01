using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Diagnostics;
using System.Security.Cryptography;
using System.Threading;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using Microsoft.Win32;
using System.Collections.Generic;
using System.Runtime.InteropServices;

class Maintenance {
#if ISOLATED
 static string Home=@"TEST_HOME", Software=@"Software\KindedInstallTest\TEST_KEY";
 static string[] LinkDirs={Path.Combine(Home,"StartMenu"),Path.Combine(Home,"Desktop")};
#else
 static string Home=Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), Software="Software";
 static string[] LinkDirs={Environment.GetFolderPath(Environment.SpecialFolder.Programs),Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory)};
#endif
 static string Root=Path.Combine(Home,@"Programs\Kinded"), App=Path.Combine(Root,"app"), Exe=Path.Combine(App,"Kinded.exe"), IconFile=Path.Combine(App,"kinded.ico");
 static string Record=Path.Combine(Root,"install-record.json"), RemoveExe=Path.Combine(Root,"Uninstall Kinded.exe"), Logs=Path.Combine(Home,@"Kinded\Logs"), Profile=Path.Combine(Home,@"Kinded\Chromium\Profile");
 const string Client=@"Clients\StartMenuInternet\Kinded", Html=@"Classes\KindedHTML", Entry=@"Microsoft\Windows\CurrentVersion\Uninstall\Kinded", Registered="RegisteredApplications";
 static string[] Keys={Client,Html,Entry};
 static JavaScriptSerializer Json=new JavaScriptSerializer();
 static string LogPath=Path.Combine(Logs,"Maintenance.log");
 static string Version=Assembly.GetExecutingAssembly().GetName().Version.ToString(3);
 [DllImport("shell32.dll")] static extern void SHChangeNotify(int id,int flags,IntPtr a,IntPtr b);
 static void Log(string s){try{Directory.CreateDirectory(Logs);File.AppendAllText(LogPath,DateTime.Now.ToString("s")+"  "+s+Environment.NewLine);}catch{Trace.WriteLine(s);}}
 static bool Same(string a,string b){return string.Equals(a,b,StringComparison.OrdinalIgnoreCase);}
 static void Check(string path){
   FileAttributes attr;
   try{attr=File.GetAttributes(path);}catch(FileNotFoundException){return;}catch(DirectoryNotFoundException){return;}
   if((attr&FileAttributes.ReparsePoint)!=0)throw new IOException("Unexpected linked file or folder: "+path);
   if((attr&FileAttributes.Directory)!=0)foreach(var f in Directory.EnumerateFileSystemEntries(path))Check(f);
 }
 static void Tree(string dir){if(Directory.Exists(dir)){Check(dir);Directory.Delete(dir,true);}}
 static object Read(string key,string name){return Registry.GetValue(@"HKEY_CURRENT_USER\"+Software+"\\"+key,name,null);}
 static void Set(string key,string name,object value){using(var k=Registry.CurrentUser.CreateSubKey(Software+"\\"+key))k.SetValue(name,value);}
 static void Clear(string key,string name){using(var k=Registry.CurrentUser.OpenSubKey(Software+"\\"+key,true))if(k!=null)k.DeleteValue(name,false);}
 static void Drop(string key){Registry.CurrentUser.DeleteSubKeyTree(Software+"\\"+key,false);}
 static string Q(string path){return "\""+path+"\"";}
 delegate bool WindowVisitor(IntPtr hwnd,IntPtr arg);
 [DllImport("user32.dll")]static extern bool EnumWindows(WindowVisitor visit,IntPtr arg);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out int pid);
 [DllImport("user32.dll")]static extern IntPtr GetWindow(IntPtr h,uint cmd);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")]static extern bool IsWindowEnabled(IntPtr h);
 [DllImport("user32.dll")]static extern bool PostMessage(IntPtr h,uint msg,IntPtr a,IntPtr b);
 static int RequestWindowClose(){
   int sent=0;
   EnumWindows((h,arg)=>{
     int pid;
     if(!IsWindowVisible(h)||!IsWindowEnabled(h)||GetWindow(h,4)!=IntPtr.Zero||GetWindowThreadProcessId(h,out pid)==0)return true;
     try{
       using(var p=Process.GetProcessById(pid)){
         if(!Same(p.ProcessName,"chrome")&&!Same(p.ProcessName,"Kinded"))return true;
         string path=p.MainModule.FileName;
         if(!Same(path,Path.Combine(App,@"Chrome-bin\chrome.exe"))&&!Same(path,Exe))return true;
         int current;
         if(GetWindowThreadProcessId(h,out current)!=0&&current==pid&&PostMessage(h,0x0010,IntPtr.Zero,IntPtr.Zero))sent++;
       }
     }catch(ArgumentException){}catch(InvalidOperationException){}catch(System.ComponentModel.Win32Exception){}
     return true;
   },IntPtr.Zero);
   Log("Requested normal close for "+sent+" Kinded windows.");
   return sent;
 }
 static bool ResolveBusy(){
   using(var d=new KindedDialog("SphereShift Labs    /    Kinded Browser","Close Kinded to continue",
     "Save your work first. You can let setup close Kinded or close it yourself and choose Retry.",
     "Only Kinded windows will be asked to close. If a page asks about unsaved changes, answer in Kinded.",System.Drawing.Color.FromArgb(255,194,108),292))
   using(var timer=new System.Windows.Forms.Timer{Interval=450}){
     var cancel=KindedDialog.MakeButton("Cancel",false,28,232,86);
     var retry=KindedDialog.MakeButton("Retry",false,122,232,78);
     var close=KindedDialog.MakeButton("Close Kinded && Continue",true,208,232,256);
     cancel.DialogResult=DialogResult.Cancel;
     d.Controls.AddRange(new Control[]{cancel,retry,close});
     d.CancelButton=cancel;d.AcceptButton=cancel;
     var info=d.Controls.OfType<Label>().First(x=>x.Top==92);
     var note=d.Controls.OfType<Panel>().Single().Controls.OfType<Label>().Single();
     var wait=new Stopwatch();
     Action check=()=>{
       if(!Busy()){timer.Stop();d.DialogResult=DialogResult.OK;return;}
       if(wait.ElapsedMilliseconds>12000){
         timer.Stop();close.Enabled=true;
         info.Text="Kinded is still running. Check for any open prompts or downloads, then choose Retry.";
         note.Text="If only background tasks remain, exit Kinded from its menu. Setup will never force the browser to quit.";
       }
     };
     timer.Tick+=(s,e)=>check();
     retry.Click+=(s,e)=>{check();if(!timer.Enabled&&d.DialogResult!=DialogResult.OK)info.Text="Kinded is still running. Close it yourself or choose the gold button below.";};
     close.Click+=(s,e)=>{
       close.Enabled=false;
       int sent=RequestWindowClose();
       info.Text=sent>0?"Waiting for Kinded to close. Check your browser for any prompts. Setup will continue automatically.":"Waiting for background tasks to finish. If Kinded is in the system tray, use its Exit command.";
       note.Text="Cancel stops setup. It cannot reopen windows that have already closed.";
       wait.Restart();timer.Start();
     };
     return d.ShowDialog()==DialogResult.OK;
   }
 }

 static bool Busy(){
   foreach(var name in new[]{"chrome","Kinded"})foreach(var p in Process.GetProcessesByName(name))using(p){
     try{if(p.MainModule.FileName.StartsWith(App+"\\",StringComparison.OrdinalIgnoreCase))return true;}catch(InvalidOperationException){}catch(System.ComponentModel.Win32Exception){}
   }
   return false;
 }
 static void Closed(){if(Busy())throw new IOException("Kinded is still running. Save your work and close all Kinded windows, then retry.");}
 static string[] Links(){return LinkDirs.Where(x=>!String.IsNullOrEmpty(x)).Select(x=>Path.GetFullPath(Path.Combine(x,"Kinded.lnk"))).Distinct().ToArray();}
 static string Validate(){
   Check(Root);
   var r=Json.Deserialize<Dictionary<string,object>>(File.ReadAllText(Record));
   if(Convert.ToInt32(r["schema"])!=1||!Same((string)r["installRoot"],Root)||!Same((string)r["profileRoot"],Profile)||!Same((string)r["registryBase"],"HKCU:\\"+Software))
     throw new IOException("This installation record does not match your Windows account.");
   var registered=Read(Entry,"InstallLocation") as string;
   if(registered!=null&&!Same(registered,Root))throw new IOException("A different installation is registered.");
   return (string)r["version"];
 }
 static void Unregister(){
   Drop(Client);Drop(Html);
   if(Same(Read(Registered,"Kinded") as string,Software+"\\"+Client+@"\Capabilities"))Clear(Registered,"Kinded");
   Drop(Entry);
 }
 static bool Owned(string path){
   if(!File.Exists(path))return false;
   Check(path);
   dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
   string target=shell.CreateShortcut(path).TargetPath;
   return Same(target,Exe)||Same(target,Path.Combine(App,@"Chrome-bin\chrome.exe"));
 }
 static void Remove(){
   Closed();var old=Validate();Log("Removing "+old);
   var links=Links().Where(Owned).ToArray();
   Closed();
   // Windows can rename an executing image on the same volume. Never queue a deletion of a future installation.
   Directory.CreateDirectory(Logs);
   var cached=Path.Combine(Logs,"LastRemoval.exe");
   if(File.Exists(cached))File.Delete(cached);
   File.Move(RemoveExe,cached);
   try{
     Tree(App);Tree(Path.Combine(Root,".previous"));
     foreach(var link in links)File.Delete(link);
     foreach(var file in new[]{"install-record.json.previous","uninstall.ps1"})File.Delete(Path.Combine(Root,file));
     Unregister();File.Delete(Record);
   }catch{
     File.Move(cached,RemoveExe);
     if(File.Exists(Record))RegisterRemoval(old,0);
     throw;
   }
   try{Directory.Delete(Root);}catch(IOException){Log("Kept remaining folder: "+Root);}
   SHChangeNotify(0x08000000,0,IntPtr.Zero,IntPtr.Zero);
   Log("Removed. Browser profile preserved.");
 }
 static void RegisterRemoval(string version,int kb){
   Set(Entry,"DisplayName","Kinded"); Set(Entry,"DisplayVersion",version);Set(Entry,"Publisher","SphereShift Labs");
   Set(Entry,"DisplayIcon",IconFile+",0");Set(Entry,"InstallLocation",Root);Set(Entry,"NoModify",1);Set(Entry,"NoRepair",1);
   if(kb>0)Set(Entry,"EstimatedSize",kb);
   Set(Entry,"URLInfoAbout","https://sphereshiftlabs.com/kinded/");
   Set(Entry,"UninstallString",Q(RemoveExe));
 }
#if !REMOVE
 static void Register(string version,int kb){
   string ico=IconFile+",0",cap=Client+@"\Capabilities";
   Set(Client,"","Kinded");Set(Client+@"\DefaultIcon","",ico);Set(Client+@"\shell\open\command","",Q(Exe));
   Set(cap,"ApplicationName","Kinded");Set(cap,"ApplicationIcon",ico);Set(cap,"ApplicationDescription","Kinded browser by SphereShift Labs");
   Set(cap+@"\StartMenu","StartMenuInternet","Kinded");
   foreach(var a in new[]{"http","https"})Set(cap+@"\URLAssociations",a,"KindedHTML");
   foreach(var a in ".htm .html .shtml .xht .xhtml .svg .webp .pdf".Split(' '))Set(cap+@"\FileAssociations",a,"KindedHTML");
   Set(Html,"","Kinded HTML Document");Set(Html,"FriendlyTypeName","Kinded HTML Document");
   Set(Html+@"\Application","ApplicationName","Kinded");Set(Html+@"\Application","ApplicationIcon",ico);Set(Html+@"\Application","ApplicationCompany","SphereShift Labs");
   Set(Html+@"\DefaultIcon","",ico);Set(Html+@"\shell\open\command","",Q(Exe)+" --single-argument %1");
   Set(Registered,"Kinded",Software+"\\"+cap);
   RegisterRemoval(version,kb);
 }
 static void Verify(string stage){
   Check(stage);
   var sums=File.ReadAllLines(Path.Combine(stage,"SHA256SUMS.txt")).Where(x=>x.Length>66&&x.Substring(66).StartsWith("app\\")).ToDictionary(x=>x.Substring(66),x=>x.Substring(0,64));
   using(var sha=SHA256.Create()){
     foreach(var f in Directory.EnumerateFiles(Path.Combine(stage,"app"),"*",SearchOption.AllDirectories)){
       string name=f.Substring(stage.Length+1),hash;
       using(var file=File.OpenRead(f))hash=BitConverter.ToString(sha.ComputeHash(file)).Replace("-","");
       if(!sums.ContainsKey(name)||!Same(hash,sums[name]))throw new IOException("Verification failed: "+name);
       sums.Remove(name);
     }
   }
   if(sums.Count!=0)throw new IOException("The installer is incomplete.");
 }
 static void Install(){
   Closed();
   bool upgrade=File.Exists(Record);
   string old=upgrade?Validate():null;
   if(!upgrade&&Directory.Exists(Root)&&Directory.EnumerateFileSystemEntries(Root).Any())throw new IOException("The Kinded folder contains an unrecognized installation.");
   if(upgrade&&new Version(old)>new Version(Version))throw new IOException("A newer Kinded version is already installed.");
   var previousCommand=Read(Entry,"UninstallString") as string;
   int previousKb=Convert.ToInt32(Read(Entry,"EstimatedSize"));
   Directory.CreateDirectory(Root);
   string stage=Path.Combine(Root,".stage-"+Guid.NewGuid().ToString("N")),payload=Path.Combine(stage,"app"),prior=Path.Combine(stage,"previous"),priorRemove=Path.Combine(stage,"old.exe");
   Directory.CreateDirectory(stage);
   bool swapped=false,placed=false,committed=false,recovered=false;
   var links=new List<string>();var created=new List<string>();
   try{
     Log("Unpacking "+Version);Setup.Unpack(stage);Verify(stage);
     var bin=@"Chrome-bin\chrome.exe";
     if(File.Exists(Path.Combine(App,bin))&&new Version(FileVersionInfo.GetVersionInfo(Path.Combine(App,bin)).ProductVersion)>new Version(FileVersionInfo.GetVersionInfo(Path.Combine(payload,bin)).ProductVersion))throw new IOException("A newer browser engine is already installed.");
     using(var resource=Assembly.GetExecutingAssembly().GetManifestResourceStream("remove.exe"))
     using(var output=File.Create(Path.Combine(stage,"remove.exe")))resource.CopyTo(output);
     Closed();
     if(Directory.Exists(App))Directory.Move(App,prior);
     Directory.Move(payload,App);swapped=true;
     if(File.Exists(RemoveExe))File.Move(RemoveExe,priorRemove);
     File.Move(Path.Combine(stage,"remove.exe"),RemoveExe);placed=true;
     foreach(var link in Links()){
       if(File.Exists(link)){if(Owned(link))links.Add(link);continue;}
       if(upgrade)continue;
       Directory.CreateDirectory(Path.GetDirectoryName(link));
       dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
       dynamic shortcut=shell.CreateShortcut(link);shortcut.TargetPath=Exe;shortcut.IconLocation=IconFile+",0";shortcut.WorkingDirectory=App;shortcut.Description="Kinded Browser";shortcut.Save();created.Add(link);links.Add(link);
     }
     // Explorer owns taskbar pins. Editing a pinned link in place can orphan the pin.
     foreach(var link in links)KindedIdentity.Shortcut(link,true);
     Register(Version,(int)(Directory.EnumerateFiles(App,"*",SearchOption.AllDirectories).Sum(x=>new FileInfo(x).Length)/1024));
     var record=new {schema=1,version=Version,installedAt=DateTimeOffset.Now.ToString("o"),installRoot=Root,profileRoot=Profile,registryBase="HKCU:\\"+Software,registryKeys=Keys,registeredApplicationsValue="Kinded",shortcuts=links};
     string next=Path.Combine(stage,"new.json");File.WriteAllText(next,Json.Serialize(record));
     if(upgrade)File.Replace(next,Record,Path.Combine(stage,"old.json"));else File.Move(next,Record);
     committed=true;Log("Installed "+Version);
   }catch{
     if(placed)File.Delete(RemoveExe);
     if(File.Exists(priorRemove))File.Move(priorRemove,RemoveExe);
     if(swapped)Directory.Move(App,payload);
     if(Directory.Exists(prior))Directory.Move(prior,App);
     foreach(var link in created)File.Delete(link);
     if(placed){
       if(upgrade){Register(old,previousKb);if(previousCommand!=null)Set(Entry,"UninstallString",previousCommand);}
       else Unregister();
     }
     recovered=true;throw;
   }finally{
     try{if(committed||recovered)Tree(stage);if(committed){File.Delete(Path.Combine(Root,"uninstall.ps1"));File.Delete(Path.Combine(Logs,"LastRemoval.exe"));}}catch(Exception e){Log(e.ToString());}
   }
   SHChangeNotify(0x08000000,0,IntPtr.Zero,IntPtr.Zero);
 }
#endif

 static bool Ask(string title,string body,string note,string action,bool safe){
   using(var d=new KindedDialog("SphereShift Labs    /    Kinded Browser",title,body,note,System.Drawing.Color.FromArgb(255,194,108),292)){
     var yes=KindedDialog.MakeButton(action,true,294,232,170);
     var no=KindedDialog.MakeButton("Cancel",false,176,232,108);
     yes.DialogResult=DialogResult.OK;no.DialogResult=DialogResult.Cancel;
     d.Controls.Add(yes);d.Controls.Add(no);d.AcceptButton=safe?no:yes;d.CancelButton=no;
     return d.ShowDialog()==DialogResult.OK;
   }
 }
 [STAThread] static int Main(string[] args){
   Application.EnableVisualStyles();
   Environment.CurrentDirectory=Environment.SystemDirectory;
#if REMOVE
   bool remove=true;Action work=Remove;
#else
   bool remove=false;Action work=Install;
   if(args.Length==1&&args[0]=="/license"){Setup.License();return 0;}
#endif
   bool quiet=false;
#if ISOLATED
   quiet=args.Length==1&&args[0]=="--test";
#endif
   if(args.Length!=0&&!quiet)return 2;
   try{
     using(var mutex=new Mutex(false,@"Local\Kinded-Windows-Setup")){
       try{if(!mutex.WaitOne(0))throw new IOException("Another Kinded setup is open. Finish or cancel it first.");}catch(AbandonedMutexException){}
       Log(remove?"Uninstall started":"Setup started");
       if(remove&&!Same(Application.ExecutablePath,RemoveExe))throw new IOException("Open the installed uninstaller from Windows Settings.");
       if(remove)Validate();
       if(!quiet){
         bool update=File.Exists(Record);
         if(!Ask(remove?"Uninstall Kinded?":(update?"Update or repair Kinded":"Install Kinded"),
           remove?"Remove the browser, its shortcuts and Windows registration for this account. Your bookmarks, settings and history will stay on this computer.":"Kinded "+Version+" for this Windows account. Your browser profile and default browser choice will stay unchanged.",
           remove?"Your profile is kept in %LOCALAPPDATA%\\Kinded\\Chromium\\Profile.":"Unsigned release candidate. Manual updates only. Allow 1.5 GB free space for setup.",
           remove?"Uninstall":(update?"Update or repair":"Install Kinded"),remove))return 0;
       }
       while(Busy()){
         Log("Blocked: Kinded is running.");
         if(quiet)return 32;
         if(!ResolveBusy())return 0;
       }
       if(quiet)work();else{
         var error=KindedDialog.RunProgress(work,remove);
         if(error!=null)throw error;
         KindedDialog.ShowInfo("SphereShift Labs   /   Complete",remove?"Kinded was uninstalled":"Kinded is ready",remove?"Your bookmarks, history and settings are still on this computer. Reinstall Kinded to use them again.":"Open Kinded from the Start menu. You can replay Name Our Solar System from Home.",false);
       }
       return 0;
     }
   }catch(Exception e){
     Log(e.ToString());
     if(!quiet){
       using(var d=new KindedDialog("Kinded Browser   /   Help",remove?"Could not finish removal":"Could not finish setup","Your browser profile was left in place. Review the details below, then try again.",null,System.Drawing.Color.Salmon,370)){
         var detail=new TextBox{ReadOnly=true,Multiline=true,ScrollBars=ScrollBars.Vertical,Left=28,Top=154,Width=436,Height=128,Text=e.Message+"\r\n\r\nLog: "+LogPath};
         var close=KindedDialog.MakeButton("Close",true,324,304,140);
         var copy=KindedDialog.MakeButton("Copy details",false,158,304,156);
         copy.Click+=(s,a)=>{try{Clipboard.SetText(detail.Text);copy.Text="Copied";}catch{detail.SelectAll();detail.Focus();}};
         close.DialogResult=DialogResult.OK;d.CancelButton=close;d.Controls.AddRange(new Control[]{detail,copy,close});d.ShowDialog();
       }
     }
     return 1;
   }
 }
}
