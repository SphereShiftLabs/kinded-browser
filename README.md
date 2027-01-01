<div align="center">
  <img src="assets/Kinded-Image-2.png" alt="Kinded shield logo" width="104" />
  <h1>Kinded</h1>
  <p><strong>The internet, kinder.</strong><br />One phrase at a time, by all of us.</p>
  <p>
    <a href="https://github.com/SphereShiftLabs/kinded-browser/releases/download/v0.6.16/Kinded-Setup.exe"><strong>Download Kinded for Windows</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/SphereShiftLabs/kinded-browser/releases/tag/v0.6.16">Release notes</a>
    &nbsp;·&nbsp;
    <a href="https://sphereshiftlabs.com/kinded/pro/">Kinded Pro</a>
  </p>
  <p><sub>Version 0.6.16 · Beta · Windows 10/11, 64-bit</sub></p>
</div>

Kinded is a Chromium-based browser from SphereShift Labs. It brings a calmer browsing workspace, on-device phrase matching, and community comment marks into one Windows app.

## What Kinded does

- **Kinded Lightbar** — Open the browser tools and workspace from any page.
- **Kinded marks** — Find and filter comments carrying a Kinded mark on pages where the comment layout can be recognized. Site coverage varies, and a site's redesign can affect detection.
- **Kinder wording** — Phrase matching runs on your device. You can choose the wording tools and settings that work for you.
- **Cleaner browsing** — Configure ad and tracker filtering, content categories, and site-specific choices from Kinded's browser controls.
- **A browser that feels like Kinded** — A dedicated Windows app, branded shortcuts, the SphereShift Labs opening, and the Earth welcome screen.

Kinded leaves pages alone when it does not recognize a supported comment area. It does not promise that every site or discussion layout will be detected.

## Install on Windows

1. Download [Kinded-Setup.exe](https://github.com/SphereShiftLabs/kinded-browser/releases/download/v0.6.16/Kinded-Setup.exe) from the official 0.6.16 release.
2. Open the installer and follow the setup prompts. Kinded installs for your Windows user and does not require administrator access.
3. Launch **Kinded** from the Start menu. The welcome experience will guide you through the first visit.

The setup file is about 179 MB. Its SHA-256 digest is:

```text
2f0a5ae5c391f4dd72abb6037ffe8dc77ef2f0291487aa455bfada307c2a9152
```

To check the download in PowerShell:

```powershell
Get-FileHash .\Kinded-Setup.exe -Algorithm SHA256
```

The current beta installer is **not Authenticode-signed**, so Windows SmartScreen may show a warning. The release includes a signed Kinded update notice; installing an update remains a manual choice.

## Remove Kinded

Open **Settings → Apps → Installed apps → Kinded → Uninstall** (or use **Programs and Features** in Control Panel). The normal uninstall removes the app and its shortcuts while keeping your Kinded browsing profile, bookmarks, history, and settings.

## Privacy and safety

Phrase matching happens locally in the browser. Community features can contact SphereShift Labs services when you use them. Your browser profile is stored on your Windows device.

Kinded is beta software. Comment detection, site compatibility, and filtering can vary. Family and child controls have not been qualified for production use; Kinded is not presented as certified child-safety software.

## Source and project notes

This repository contains Kinded's browser core, Windows launcher and installer source, assets, and qualification checks. Read these project notes for implementation and release details:

- [Windows 0.6.16 release and build notes](WINDOWS-RELEASE.md)
- [Protection behavior and data provenance](SHIELD-PROTECTION.md)
- [Asset credits and licenses](ASSET-PROVENANCE.md)
- [Stable runtime qualification](STABLE-QUALIFICATION.md)

The Kinded project code is licensed under the [MIT License](LICENSE). Bundled third-party components and data keep their own license terms; see the provenance notes and the license files alongside those components.

## Get help

For a bug report, include your Kinded version, Windows version, the page or feature involved, and what you expected to happen. Please do not post passwords, private browsing data, or account tokens. Open an issue in this repository or contact SphereShift Labs through [sphereshiftlabs.com](https://sphereshiftlabs.com/).
