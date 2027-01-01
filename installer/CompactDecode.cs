  static void WriteResource(string dir,string name,string expected) {
    using (var input=Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
    using (var sha=SHA256.Create()) {
      if(BitConverter.ToString(sha.ComputeHash(input)).Replace("-","")!=expected)
        throw new InvalidDataException("Damaged installer component: "+name);
      input.Position=0;
      using(var output=File.Open(Path.Combine(dir,name), FileMode.CreateNew, FileAccess.Write,FileShare.None))
        input.CopyTo(output);
    }
  }
  static void Restore(string dir,int id) {
    string core=Path.Combine(dir,@"app\kinded-core");
    string map=Path.Combine(dir,id+".map");
    string path=Path.Combine(core,@"_metadata\generated_indexed_rulesets\_ruleset"+id);
    byte[] m=File.ReadAllBytes(map),x=File.ReadAllBytes(path);
    int h=Array.IndexOf(m,(byte)10);
    string name=System.Text.Encoding.ASCII.GetString(m,0,h);
    byte[] b=File.ReadAllBytes(Path.Combine(core,"shield-data",name));
    int k=0,v=0;
    for(int a=h+1;a<m.Length;a+=8) {
      k+=BitConverter.ToInt32(m,a);
      v+=BitConverter.ToInt32(m,a+4);
      Buffer.BlockCopy(b,v,x,k,BitConverter.ToInt32(x,k-4));
    }
    File.WriteAllBytes(path,x);
    File.Delete(map);
  }
  static void Unpack(string dir) {
    string tmp=Path.Combine(dir,"tools-"+Guid.NewGuid().ToString("N"));
    Directory.CreateDirectory(tmp);
    try {
      // RESOURCES
      foreach(string archive in new[]{"engine.7z","body.7z","rc14.7z","welcome16.7z"}) {
        var psi=new ProcessStartInfo(Path.Combine(tmp,"7z.exe"),"x -y -bso0 -bsp0 -o\""+dir+"\" "+archive) {
          UseShellExecute=false, WorkingDirectory=tmp,CreateNoWindow=true,RedirectStandardError=true
        };
        using(var p=Process.Start(psi)) {
          string err=p.StandardError.ReadToEnd();
          p.WaitForExit();
          if(p.ExitCode!=0) throw new IOException("Extraction failed. "+err);
        }
      }
      foreach(int id in new[]{3,4,8,11,12,13,14,15,16}) Restore(dir,id);
    } finally { Directory.Delete(tmp,true); }
  }


