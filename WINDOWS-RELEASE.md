# Kinded Browser 0.6.17 for Windows

[Download the Windows x64 beta](https://github.com/SphereShiftLabs/kinded-browser/releases/download/v0.6.17/Kinded-Setup.exe) · [Release notes and checksums](https://github.com/SphereShiftLabs/kinded-browser/releases/tag/v0.6.17)

The installer includes Chromium 159.0.8154.59 and Kinded Core 0.6.17. The installer is unsigned. The release also includes a separately signed update notice. Install 0.6.17 manually if you have 0.6.16. From 0.6.17 onward, Kinded checks published Windows releases here, including betas, and verifies the signed notice before offering an update.

## What's in the source

- [Kinded Core](kinded-core/manifest.json) loads [the startup worker](kinded-core/kinded-start16.js). The browser also loads the [Kinded theme](kinded-theme/manifest.json).
- [The launcher](installer/KindedLauncher.cs) starts the Windows browser. [Maintenance](installer/Maintenance.cs) handles setup and removal.
- [The pinned Chromium runtime](stable-runtime.json) is downloaded separately. Generated Chromium rule indexes and the runtime binaries are excluded from the source.
- [The compact installer script](installer/build-native.ps1) requires prebuilt archive layers, a file inventory, 7-Zip and Windows build tools. These external inputs are required to reproduce the distributed installer. The repository includes the public verification key. Signing keys stay private.

See the [README](README.md) for installation, verification and removal instructions.
