# Accepted foundation status - Nov 25 2026

J137 Pass 01 CLOSED under owner-approved D7: 4/48 tasks, 1/12 passes. Locks 01.01 6b65bd32; 01.02 1a1cd950; 01.03 65c94f3d; 01.04 a4462a7c. Fresh stable smoke, defaults, import and migration 7/7 passed. Deferred managed policy and strict one-time grants to Pass 06; advanced direct browser history/profile import and native password-manager import qualification to Pass 10. No credentials extracted; no publication. Next Pass 02, not started.

Earlier status below is historical evidence.

# Current stable foundation — November 25, 2026

J137 Pass 01: 2/48 tasks complete. 01.01 private baseline and 01.02 stable Chromium 158.0.8127.89 verified and locked. 01.03 working isolated browser defaults; HKCU policy access denied, one-time-only grants unverified. 01.04 tested HTML bookmark import, independent configuration and migration scaffolding; direct Chrome/Edge history/password import not qualified. Pass 01 open; no public release. Launchers 70/70b/70c now use Kinder/browser/chromium.

The following material is historical prototype evidence, not current launch instructions.

# Kinded Browser — Electron to native Chromium

## Current status (2026-11-23)
The prototype scaffolding is separate from the working Electron browser. The existing "60 - Kinded Browser.cmd" and its user data are unchanged.

### Built as a first migration step
- Native Chromium process (not Electron) launched with a dedicated user profile.
- Real Chromium browser tabs, bookmarks, downloads, history, passwords where supported, native extension manager.
- Separate profile: %LOCALAPPDATA%\Kinded\ChromiumPreview\Profile.
- Kinded Core extension copied from the 0.6.0 beta implementation, including real community swaps, no-sign rendering, options, contribution and feedback flows, badges and Pro identity.
- Other browser extensions are NOT disabled by the normal launcher.
- Optional official Chromium snapshot installer; snapshot revisions are not stable releases and have no automatic updater.
- Offline test using the existing Playwright Chromium runtime, strictly for local fixture verification.

### NOT yet carried over from the Electron browser
- Redesigned Kinded browser shell and custom UI, Lightbar, workspaces, tab-sleep logic.
- Browser-level protections: ad/tracker blocker, Clean Web category blocks, YouTube Restricted Mode, permission prompts, and especially the enforced under-18 allowlist.
- Expanded Kinded Browser social account, labels, site overlays, messaging, rooms, quiet-hours service.
- Automatic import of the old Electron profile, settings and Kinded identity; cookies and credentials must never be copied without explicit consent.
- Production branding, Windows integration, release signing, automatic security updates, multi-platform packaging, privacy and extension compatibility audits.

## Test it on this machine
1. Run "70b - Install Kinded Chromium Runtime.cmd" in LATEST to download a current **upstream snapshot** from Google's Chromium snapshot storage, into this folder's runtime subfolder.
2. Run "70 - Kinded Chromium Preview.cmd" to open a separate native Chromium browser with Kinded Core loaded.
3. Open chrome://extensions to inspect the core extension and test adding another extension.
4. Run "node chromium-preview/smoke.cjs" from the browser directory to test extension loading and phrase swapping with a localhost fixture.

## Release rules
Do not replace the Electron beta or distribute this proof-of-concept as finished. Chromium's normal extension support is a better basis than Electron's limited extension APIs, but Chrome Web Store behavior must be verified on the chosen shipping build. Google Chrome Sync, licensed Widevine/DRM, and some Chrome-branded services are not provided simply because a browser is based on Chromium.

Critical safety: **the preview is not child-safe**. Its profile has no enforced under-18 allowlist or browser-level Clean Web protections. Never represent its extension's optional content tools as an equivalent replacement.

Chromium snapshots have no auto-updates. For a real product, use a maintained Chromium branch, a tested and signed update channel, urgent security fixes, staged release tests, and a migration of custom Kinded functionality to proper browser-integrated services. A full bespoke Chromium fork has significant ongoing build and maintenance costs.

## Why not CEF or WebView2?
Embedding Chromium via Electron, CEF or WebView2 is convenient, but extension API parity and Chrome Web Store workflows are not guaranteed. Building on upstream desktop Chromium directly provides the browser-style extension subsystem needed for this requirement.

## DC verification on 2026-11-23
- Fetched official Chromium Win_x64 snapshot revision 1752064 from Google Cloud Storage. Executable reports 160.0.8181.0-devel.
- Local test passed on that installed Chromium engine: loaded Kinded Core, performed community swap, protected harm text, preserved editable text, displayed native Kinded new tab and loaded a second independent Manifest V3 extension alongside Kinded.
- Launched a separate desktop Chromium process using this build, the dedicated Kinded profile and the Kinded Core extension. Verified process command line through Windows process inspection.
- Existing Electron browser process and launcher were left in place. User data was not copied or modified.
- Chrome Web Store one-click installation, ongoing extension updating, Google sync and streaming DRM are not yet qualified. Browser is an experimental development preview only.

## Design choice — image 2 (2026-11-23)
- Desktop shortcut now points to native Chromium preview with custom icon extracted from user-selected **image 2** (blue shield, orange brain, golden sparkle): `assets/Kinded-Image-2.ico`.
- Shortcut location: Windows desktop `Kinded Browser (Chromium Preview).lnk`; icon target and executable verified through Windows Shell link API.
- Kinded extension toolbar icons and new-tab favicon use the same image 2 artwork. New-tab page adopts the dark-blue/cyan/orange visual design and a functional Lightbar **on the new-tab page** that toggles `chrome.storage.local.kinded.on`.
- The full **browser-wide** Lightbar from Electron is NOT migrated. Native Chromium extension support does not allow arbitrary changes to browser chrome; persistent overlay/side-panel work needs separately tested adapters and permissions.
- The existing Chromium extension smoke test passed after the changes: community swaps, harmless text retention, coexistence with another MV3 extension, first-use Maxintelligent modal, image loading and Lightbar storage toggling. The child safety gate remains unported.

## Startup page vs real homepage (2026-11-23)
- Every launch and every New Tab opens the branded Kinded introduction (`chrome://newtab/`). It prominently credits **SphereShift Labs** in the header, hero CTA, and footer.
- The native Chromium **Home** button is configured to `https://sphereshiftlabs.com/` (`homepage`, `homepage_is_newtabpage=false`, `browser.show_home_button=true`) in the dedicated Kinded Chromium profile only.
- The desktop image-2 shortcut now invokes `launch.ps1`, which configures the Home preference **only when the Kinded Chromium profile is not already running**. Close all Kinded Preview windows before re-opening to pick up the configuration; it does not close or alter other sessions automatically.
- Pre-existing Chromium Preferences are backed up as `Preferences.pre-kinded-home-backup` and then written atomically. Chrome and Edge profiles remain untouched.
- Verified: temporary-profile Home preferences, desktop shortcut target and preserved image-2 icon, and full native Chromium extension smoke test with all SphereShift Labs homepage links.
