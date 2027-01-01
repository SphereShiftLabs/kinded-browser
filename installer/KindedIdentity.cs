using System;
using System.IO;
using System.Text;
using System.Diagnostics;
using System.Threading;
using System.Runtime.InteropServices;
using System.Collections.Generic;

public static class KindedIdentity {
 const string Id="SphereShiftLabs.Kinded.Browser";
 [StructLayout(LayoutKind.Sequential)]struct Key{public Guid fmt;public uint pid;}
 [StructLayout(LayoutKind.Explicit,Size=24)]struct Value{[FieldOffset(0)]public ushort kind;[FieldOffset(8)]public IntPtr ptr;}
 [ComImport,Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 interface Store{void Count(out uint n);void At(uint n,out Key k);void Get(ref Key k,out Value v);void Set(ref Key k,ref Value v);void Commit();}
 [DllImport("shell32.dll")]static extern int SHGetPropertyStoreForWindow(IntPtr h,ref Guid id,out Store store);
 [DllImport("shell32.dll",CharSet=CharSet.Unicode)]static extern int SHGetPropertyStoreFromParsingName(string path,IntPtr ctx,uint flags,ref Guid id,out Store store);
 [DllImport("ole32.dll")]static extern int PropVariantClear(ref Value v);
 [DllImport("shell32.dll")]static extern int SetCurrentProcessExplicitAppUserModelID(string id);
 [DllImport("shell32.dll",CharSet=CharSet.Unicode)]static extern void SHChangeNotify(int ev,int flags,string path,IntPtr unused);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern IntPtr LoadImage(IntPtr mod,string file,uint type,int x,int y,uint flags);
 [DllImport("user32.dll")]static extern int GetSystemMetrics(int i);
 [DllImport("user32.dll")]static extern IntPtr SendMessageTimeout(IntPtr h,uint msg,IntPtr w,IntPtr l,uint flags,uint timeout,out IntPtr result);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out int pid);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder name,int len);
 delegate bool Visit(IntPtr h,IntPtr data);
 [DllImport("user32.dll")]static extern bool EnumWindows(Visit visit,IntPtr data);
 static Key K(uint id){return new Key{fmt=new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3"),pid=id};}
 static string Read(Store s,uint id){var k=K(id);Value v;s.Get(ref k,out v);try{return v.kind==31?Marshal.PtrToStringUni(v.ptr):"";}finally{PropVariantClear(ref v);}}
 static void Put(Store s,uint id,string text){
  if(Read(s,id)==text)return;
  var k=K(id);var v=new Value{kind=31,ptr=Marshal.StringToCoTaskMemUni(text)};
  try{s.Set(ref k,ref v);}finally{PropVariantClear(ref v);}
 }
 public static string Shortcut(string file,bool write){
   Store s;var g=typeof(Store).GUID;
   Marshal.ThrowExceptionForHR(SHGetPropertyStoreFromParsingName(file,IntPtr.Zero,write?2u:0u,ref g,out s));
   try{if(write&&Read(s,5)!=Id){Put(s,5,Id);s.Commit();SHChangeNotify(0x2000,5,file,IntPtr.Zero);}return Read(s,5);}
   finally{Marshal.ReleaseComObject(s);}
 }
 static IntPtr[] icons=new IntPtr[2];
 static string iconPath;
 static IntPtr Msg(IntPtr h,uint m,int n,IntPtr v){IntPtr r;SendMessageTimeout(h,m,(IntPtr)n,v,2,350,out r);return r;}
 [DllImport("kernel32.dll")]static extern IntPtr OpenProcess(uint access,bool inherit,int pid);
 [DllImport("kernel32.dll")]static extern bool CloseHandle(IntPtr handle);
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode)]static extern bool QueryFullProcessImageName(IntPtr process,int flags,StringBuilder path,ref int length);
 static bool Own(IntPtr h,string chrome){
   var name=new StringBuilder(80);GetClassName(h,name,name.Capacity);
   int pid;if(name.ToString()!="Chrome_WidgetWin_1"||!IsWindowVisible(h)||GetWindowThreadProcessId(h,out pid)==0)return false;
   var handle=OpenProcess(0x1000,false,pid);if(handle==IntPtr.Zero)return false;
   try{int length=1024;var path=new StringBuilder(length);return QueryFullProcessImageName(handle,0,path,ref length)&&String.Equals(path.ToString(),chrome,StringComparison.OrdinalIgnoreCase);}
   finally{CloseHandle(handle);}
 }
 static void Apply(IntPtr h,string dir){
   for(int n=0;n<2;n++){
     if(icons[n]==IntPtr.Zero){int size=GetSystemMetrics(n==0?49:11);icons[n]=LoadImage(IntPtr.Zero,iconPath,1,size,size,16);}
     if(icons[n]!=IntPtr.Zero&&Msg(h,127,n,IntPtr.Zero)!=icons[n])Msg(h,128,n,icons[n]);
   }
   Store s;var g=typeof(Store).GUID;
   Marshal.ThrowExceptionForHR(SHGetPropertyStoreForWindow(h,ref g,out s));
   try{
     Put(s,2,"\""+Path.Combine(dir,"Kinded.exe")+"\"");
     Put(s,3,iconPath+",0");Put(s,4,"Kinded Browser");Put(s,5,Id);s.Commit();
   }finally{Marshal.ReleaseComObject(s);}
 }
 public static string Inspect(IntPtr h){
   Store s;var g=typeof(Store).GUID;
   Marshal.ThrowExceptionForHR(SHGetPropertyStoreForWindow(h,ref g,out s));
   try{return Read(s,5)+" | "+Read(s,3)+" | "+Read(s,2)+" | small="+Msg(h,127,0,IntPtr.Zero)+" large="+Msg(h,127,1,IntPtr.Zero);}
   finally{Marshal.ReleaseComObject(s);}
 }
 static bool BrowserRunning(string exe){
   bool any=false;
   foreach(var p in Process.GetProcessesByName("chrome")){
    using(p){try{if(!any && String.Equals(p.MainModule.FileName,exe,StringComparison.OrdinalIgnoreCase))any=true;}catch(System.ComponentModel.Win32Exception){}catch(InvalidOperationException){}}
   }
   return any;
 }
 public static void Watch(string dir,Process startup=null){
   var chrome=Path.Combine(dir,@"Chrome-bin\chrome.exe");iconPath=Path.Combine(dir,"kinded.ico");
   SetCurrentProcessExplicitAppUserModelID(Id);
   bool first;
   using(var mutex=new Mutex(true,@"Local\Kinded.Taskbar."+dir.ToUpperInvariant().GetHashCode(),out first)){
    if(!first)return;
    var seen=new HashSet<IntPtr>();int empty=0,tick=0;bool opened=false;
    while(true){
     // Chromium can recreate the last window while another launch is handing off.
     if(empty>=8 && (startup==null||startup.HasExited) && !BrowserRunning(chrome))break;
     tick=(tick+1)%5;
     var now=new HashSet<IntPtr>();
     EnumWindows((h,arg)=>{
       if(Own(h,chrome)){
         try{if(tick==0||!seen.Contains(h)||Msg(h,127,1,IntPtr.Zero)!=icons[1]||Msg(h,127,0,IntPtr.Zero)!=icons[0])Apply(h,dir);now.Add(h);}
         catch(Exception e){Trace.WriteLine(e.Message);now.Add(h);}
       }
       return true;
     },IntPtr.Zero);
     seen=now;if(now.Count>0)opened=true;empty=now.Count==0?empty+1:0;Thread.Sleep(opened?600:250);
    }
   }
 }
}
