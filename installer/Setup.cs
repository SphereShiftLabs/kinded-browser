using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Diagnostics;
using System.Security.Cryptography;
using System.Threading;
using System.Windows.Forms;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Threading.Tasks;

[assembly: AssemblyTitle("Kinded Setup")]
[assembly: AssemblyCompany("SphereShift Labs")]
[assembly: AssemblyProduct("Kinded")]
[assembly: AssemblyFileVersion("APP_VERSION")]
[assembly: AssemblyVersion("APP_VERSION")]

class KindedDialog : Form {
  static readonly Color BgDark = Color.FromArgb(5, 4, 7);
  static readonly Color CardBg = Color.FromArgb(14, 13, 21);
  static readonly Color BorderCol = Color.FromArgb(54, 46, 68);
  static readonly Color InkMain = Color.FromArgb(241, 234, 223);
  static readonly Color InkMuted = Color.FromArgb(174, 166, 172);
  static readonly Color Gold = Color.FromArgb(255, 181, 99);
  static readonly Color GoldDark = Color.FromArgb(27, 15, 4);
  static readonly Color Mint = Color.FromArgb(127, 211, 188);
  static readonly Color Coral = Color.FromArgb(255, 118, 108);

  Point dragStart;
  bool dragging;
  Color accentColor;

  public KindedDialog(string eyebrow, string headline, string body, string note, Color accent, int height) {
    accentColor = accent;
    Text = "Kinded Browser — SphereShift Labs";
    FormBorderStyle = FormBorderStyle.None;
    StartPosition = FormStartPosition.CenterScreen;
    BackColor = BgDark;
    ForeColor = InkMain;
    Width = 492;
    Height = height;
    DoubleBuffered = true;
    ShowInTaskbar = true;
    try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch {}

    MouseDown += (s, e) => { if (e.Button == MouseButtons.Left) { dragging = true; dragStart = e.Location; } };
    MouseMove += (s, e) => { if (dragging) Location = new Point(Left + e.X - dragStart.X, Top + e.Y - dragStart.Y); };
    MouseUp += (s, e) => { dragging = false; };

    Controls.Add(new Label {
      Text = eyebrow.ToUpperInvariant(),
      Font = new Font("Consolas", 8.5f, FontStyle.Bold),
      ForeColor = accent,
      Left = 28, Top = 24, Width = 436, Height = 18,
      BackColor = Color.Transparent
    });

    Controls.Add(new Label {
      Text = headline,
      Font = new Font("Georgia", 19f, FontStyle.Regular),
      ForeColor = InkMain,
      Left = 26, Top = 46, Width = 440, Height = 38,
      BackColor = Color.Transparent
    });

    Controls.Add(new Label {
      Text = body,
      Font = new Font("Segoe UI", 10f, FontStyle.Regular),
      ForeColor = Color.FromArgb(222, 215, 206),
      Left = 28, Top = 92, Width = 436, Height = 64,
      BackColor = Color.Transparent
    });

    if (!String.IsNullOrEmpty(note)) {
      var notePanel = new Panel {
        Left = 28, Top = 160, Width = 436, Height = 54,
        BackColor = CardBg
      };
      notePanel.Paint += (s, e) => {
        using (var pen = new Pen(BorderCol, 1)) e.Graphics.DrawRectangle(pen, 0, 0, notePanel.Width - 1, notePanel.Height - 1);
      };
      notePanel.Controls.Add(new Label {
        Text = note,
        Font = new Font("Segoe UI", 8.75f, FontStyle.Regular),
        ForeColor = InkMuted,
        Left = 12, Top = 9, Width = 412, Height = 38,
        BackColor = Color.Transparent
      });
      Controls.Add(notePanel);
    }
  }

  protected override void OnPaint(PaintEventArgs e) {
    base.OnPaint(e);
    e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
    using (var brush = new LinearGradientBrush(new Rectangle(0, 0, Width, 4), Gold, accentColor, 0f)) {
      e.Graphics.FillRectangle(brush, 0, 0, Width, 4);
    }
    using (var pen = new Pen(BorderCol, 1)) {
      e.Graphics.DrawRectangle(pen, 0, 0, Width - 1, Height - 1);
    }
  }

  public static Button MakeButton(string text, bool primary, int left, int top, int width) {
    var b = new Button {
      Text = text,
      Left = left, Top = top, Width = width, Height = 38,
      FlatStyle = FlatStyle.Flat,
      Font = new Font("Segoe UI", 9.5f, primary ? FontStyle.Bold : FontStyle.Regular),
      BackColor = primary ? Gold : Color.FromArgb(22, 20, 31),
      ForeColor = primary ? GoldDark : InkMain,
      Cursor = Cursors.Hand
    };
    b.FlatAppearance.BorderSize = 1;
    b.FlatAppearance.BorderColor = primary ? Gold : BorderCol;
    b.FlatAppearance.MouseOverBackColor = primary ? Color.FromArgb(255, 207, 137) : Color.FromArgb(34, 30, 48);
    return b;
  }

  public static DialogResult AskInstall(string version, string policy) {
    using (var dlg = new KindedDialog(
      "Kinded Browser  ·  SphereShift Labs",
      "Install Kinded " + version,
      "Ready to install Kinded for your Windows account.\nClose any open Kinded windows first. Your profile and default browser choice stay exactly as they are.",
      policy,
      Mint,
      292
    )) {
      var ok = MakeButton("Install Kinded", true, 294, 232, 170);
      ok.DialogResult = DialogResult.OK;
      var cancel = MakeButton("Cancel", false, 182, 232, 102);
      cancel.DialogResult = DialogResult.Cancel;
      dlg.Controls.Add(ok);
      dlg.Controls.Add(cancel);
      dlg.AcceptButton = ok;
      dlg.CancelButton = cancel;
      return dlg.ShowDialog();
    }
  }

  public static void ShowInfo(string eyebrow, string headline, string body, bool isError) {
    using (var dlg = new KindedDialog(
      eyebrow,
      headline,
      body,
      null,
      isError ? Coral : Mint,
      232
    )) {
      var ok = MakeButton(isError ? "Close" : "Done", true, 334, 172, 130);
      ok.DialogResult = DialogResult.OK;
      dlg.Controls.Add(ok);
      dlg.AcceptButton = ok;
      dlg.CancelButton = ok;
      dlg.ShowDialog();
    }
  }

  public static Exception RunProgress(Action work) {
    Exception fault = null;
    using (var dlg = new KindedDialog(
      "Kinded Browser  ·  Preparing",
      "Installing Kinded...",
      "Verifying package integrity and preparing your local browser files.",
      null,
      Mint,
      214
    )) {
      var barBg = new Panel { Left = 28, Top = 158, Width = 436, Height = 8, BackColor = Color.FromArgb(28, 25, 40) };
      var barFill = new Panel { Left = 0, Top = 0, Width = 110, Height = 8, BackColor = Gold };
      barBg.Controls.Add(barFill);
      dlg.Controls.Add(barBg);

      int pos = -110;
      var anim = new System.Windows.Forms.Timer { Interval = 18 };
      anim.Tick += (s, e) => {
        pos += 9;
        if (pos > barBg.Width) pos = -110;
        barFill.Left = pos;
      };
      anim.Start();

      dlg.Shown += async delegate {
        try { await Task.Run(work); }
        catch (Exception e) { fault = e; }
        finally { anim.Stop(); anim.Dispose(); dlg.Close(); }
      };
      Application.Run(dlg);
    }
    return fault;
  }
}

class Setup {
  const string Hash = "ARCHIVE_HASH";
  static void Unpack(string dir) {
    using (var input = Assembly.GetExecutingAssembly().GetManifestResourceStream("browser.zip")) {
      using (var sha = SHA256.Create()) {
        if (BitConverter.ToString(sha.ComputeHash(input)).Replace("-", "") != Hash)
          throw new InvalidDataException("This copy of Kinded is damaged. Please download it again.");
      }
      input.Position = 0;
      using (var zip = new ZipArchive(input, ZipArchiveMode.Read)) {
        foreach (var entry in zip.Entries) {
          var path = Path.GetFullPath(Path.Combine(dir, entry.FullName));
          if (!path.StartsWith(dir + "\\", StringComparison.OrdinalIgnoreCase))
            throw new InvalidDataException("Unexpected file path.");
          if (String.IsNullOrEmpty(entry.Name)) continue;
          Directory.CreateDirectory(Path.GetDirectoryName(path));
          entry.ExtractToFile(path);
        }
      }
    }
  }
  static void Install() {
    string dir = Path.Combine(Path.GetTempPath(), "Kinded-" + Guid.NewGuid().ToString("N"));
    Directory.CreateDirectory(dir);
    try {
      Unpack(dir);
      var psi = new ProcessStartInfo(
        Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"),
        "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File \"" + Path.Combine(dir, "install.ps1") + "\" -Quiet"
      ) {
        UseShellExecute = false, WorkingDirectory = dir, CreateNoWindow = true, RedirectStandardError = true
      };
      using (var p = Process.Start(psi)) {
        var err = p.StandardError.ReadToEnd();
        p.WaitForExit();
        if (p.ExitCode != 0)
          throw new Exception(String.IsNullOrWhiteSpace(err) ? "Windows could not install Kinded." : err.Split('\n')[0]);
      }
    } finally {
      if (Directory.Exists(dir) && Directory.GetParent(dir).FullName.TrimEnd('\\') == Path.GetTempPath().TrimEnd('\\') && Path.GetFileName(dir).StartsWith("Kinded-"))
        try { Directory.Delete(dir, true); } catch {}
    }
  }

  [STAThread]
  static int Main(string[] args) {
    Application.EnableVisualStyles();
    try {
      if (args.Length == 2 && args[0] == "/extract") {
        var target = Path.GetFullPath(args[1]).TrimEnd('\\');
        if (File.Exists(target) || Directory.Exists(target)) return 2;
        Directory.CreateDirectory(target);
        Unpack(target);
        return 0;
      }
      if (args.Length != 0) return 2;
      using (var mutex = new Mutex(false, @"Local\Kinded-Windows-Setup")) {
        if (!mutex.WaitOne(0)) throw new Exception("Kinded setup is already running.");
        if (KindedDialog.AskInstall("APP_VERSION", "UPDATE_POLICY") != DialogResult.OK) return 0;
        var fault = KindedDialog.RunProgress(Install);
        if (fault != null) throw fault;
        KindedDialog.ShowInfo("Kinded Browser  ·  Ready", "Kinded is installed", "Open Kinded from your Start menu or desktop shortcut.\nWelcome to a calmer internet.", false);
        return 0;
      }
    } catch (Exception e) {
      if (args.Length > 0 && args[0] == "/extract") return 1;
      KindedDialog.ShowInfo("Kinded Browser  ·  Setup Notice", "Kinded setup could not finish", e.Message, true);
      return 1;
    }
  }
}
