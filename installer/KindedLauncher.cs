using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows.Forms;

[assembly: AssemblyTitle("Kinded Browser")]
[assembly: AssemblyDescription("Kinded Browser")]
[assembly: AssemblyCompany("SphereShift Labs")]
[assembly: AssemblyProduct("Kinded Browser")]
[assembly: AssemblyFileVersion("APP_VERSION")]
[assembly: AssemblyVersion("APP_VERSION")]

static class KindedLauncher {
  static string QuoteArg(string arg) {
    if (arg == null) return "\"\"";
    if (arg.Length > 0 && arg.IndexOfAny(new[] { ' ', '\t', '\n', '\v', '\"' }) < 0) return arg;
    var sb = new StringBuilder();
    sb.Append('\"');
    for (int i = 0; i < arg.Length; i++) {
      int backslashes = 0;
      while (i < arg.Length && arg[i] == '\\') { backslashes++; i++; }
      if (i == arg.Length) {
        sb.Append('\\', backslashes * 2);
        break;
      } else if (arg[i] == '\"') {
        sb.Append('\\', backslashes * 2 + 1);
        sb.Append('\"');
      } else {
        sb.Append('\\', backslashes);
        sb.Append(arg[i]);
      }
    }
    sb.Append('\"');
    return sb.ToString();
  }

  static string ResolveProfileRoot(string appDir) {
    try {
      var parent = Directory.GetParent(appDir);
      if (parent != null) {
        var recordPath = Path.Combine(parent.FullName, "install-record.json");
        if (File.Exists(recordPath)) {
          var raw = File.ReadAllText(recordPath, Encoding.UTF8);
          var data = new JavaScriptSerializer().Deserialize<Dictionary<string, object>>(raw);
          object val;
          if (data != null && data.TryGetValue("profileRoot", out val) && val is string && !String.IsNullOrWhiteSpace((string)val)) {
            return Path.GetFullPath((string)val);
          }
        }
      }
    } catch {}
    return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Kinded\Chromium\Profile");
  }

  [STAThread]
  static int Main(string[] args) {
    try {
      string appDir = Path.GetFullPath(AppDomain.CurrentDomain.BaseDirectory).TrimEnd('\\');
      string chromeExe = Path.Combine(appDir, @"Chrome-bin\chrome.exe");
      string coreDir = Path.Combine(appDir, "kinded-core");
      if (!File.Exists(chromeExe) || !File.Exists(Path.Combine(coreDir, "manifest.json"))) {
        MessageBox.Show("Kinded Browser files are incomplete. Please reinstall Kinded.", "Kinded Browser", MessageBoxButtons.OK, MessageBoxIcon.Error);
        return 2;
      }

      if(args.Length==1 && args[0]=="--kinded-taskbar-only"){KindedIdentity.Watch(appDir);return 0;}
      bool hasUserDataDir = false;
      bool hasLoadModule = false;
      bool waitForChild = false;
      int singleArgIndex = -1;

      for (int i = 0; i < args.Length; i++) {
        string a = args[i] ?? "";
        if (a.StartsWith("--user-data-dir=", StringComparison.OrdinalIgnoreCase)) hasUserDataDir = true;
        if (a.StartsWith("--load-extension=", StringComparison.OrdinalIgnoreCase)) hasLoadModule = true;
        if (a.StartsWith("--remote-debugging-port=", StringComparison.OrdinalIgnoreCase) ||
            a.StartsWith("--headless", StringComparison.OrdinalIgnoreCase)) waitForChild = true;
        if (String.Equals(a, "--single-argument", StringComparison.Ordinal)) {
          singleArgIndex = i;
          break;
        }
      }

      var parts = new List<string>();
      if (!hasUserDataDir) parts.Add("--user-data-dir=" + QuoteArg(ResolveProfileRoot(appDir)));
      if (!hasLoadModule) {
        string theme = Path.Combine(appDir, "kinded-theme");
        string modules = File.Exists(Path.Combine(theme, "manifest.json")) ? coreDir + "," + theme : coreDir;
        parts.Add("--load-extension=" + QuoteArg(modules));
      }
      parts.Add("--no-default-browser-check");
      parts.Add("--force-dark-mode");

      int forwardCount = singleArgIndex >= 0 ? singleArgIndex : args.Length;
      for (int i = 0; i < forwardCount; i++) {
        parts.Add(QuoteArg(args[i]));
      }

      string finalArgs = String.Join(" ", parts.ToArray());
      if (singleArgIndex >= 0) {
        string rawCmd = Environment.CommandLine ?? "";
        int pos = rawCmd.IndexOf("--single-argument", StringComparison.Ordinal);
        if (pos >= 0) {
          finalArgs = finalArgs + " " + rawCmd.Substring(pos);
        }
      }

      var psi = new ProcessStartInfo(chromeExe, finalArgs) {
        UseShellExecute = false,
        WorkingDirectory = Path.GetDirectoryName(chromeExe)
      };
      using (var proc = Process.Start(psi)) {
        if (proc == null) return 1;
        if (waitForChild) {
          proc.WaitForExit();
          return proc.ExitCode;
        }
        KindedIdentity.Watch(appDir,proc);
      }
      return 0;
    } catch (Exception e) {
      MessageBox.Show("Kinded Browser could not start: " + e.Message, "Kinded Browser", MessageBoxButtons.OK, MessageBoxIcon.Error);
      return 1;
    }
  }
}
