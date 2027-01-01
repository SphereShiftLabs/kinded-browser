# J137 Pass 02 — artwork, textures, typography and library provenance

This inventory covers the Chromium home and first-run journey, not future tools or the final installer. No public release is authorized.

| Asset | Provenance and rights |
| --- | --- |
| home-hope.js; home-electron.css; onboard.css; adapted onboard.js/world.js and markup | Original SphereShift Labs Kinded Electron source (browser/shared and browser/ui). Project MIT license retained as LICENSE-KINDED.txt. Adaptations limited to extension paths, browser integration, and accessibility/safety messaging. |
| kinded-shield.png; icon16/48/128.png | Existing owner-selected Image 2 Kinded branding, carried forward unchanged from the protected Chromium baseline. No new third-party artwork imported; the existing project branding is not an external trademark license. Confirm branding rights in the release inventory. |
| earth-blue-marble.png | NASA/Goddard Space Flight Center Scientific Visualization Studio, visualization 2915; Blue Marble data courtesy Reto Stockli (NASA/GSFC) and NASA Earth Observatory. https://svs.gsfc.nasa.gov/2915/ — direct file https://svs.gsfc.nasa.gov/vis/a000000/a002900/a002915/bluemarble-2048.png |
| earth-night-lights.png | NASA/GSFC SVS visualization 2916; data Marc Imhoff (NASA/GSFC), Christopher Elvidge (NOAA/NGDC), imagery Craig Mayhew and Robert Simmon (NASA/GSFC). https://svs.gsfc.nasa.gov/2916/ — direct file https://svs.gsfc.nasa.gov/vis/a000000/a002900/a002916/earthatnight-2048.png |
| vendor/three.webgpu.global.js | Three.js r170, original locally bundled global adapter; MIT, copyright 2010–2024 Three.js authors. Original unmodified vendor bundle and accompanying vendor/three-LICENSE.txt copied exactly. https://github.com/mrdoob/three.js/tree/r170 |
| Typography | Original Electron CSS system-ui, -apple-system, Segoe UI, Georgia, Times New Roman and generic system fallbacks. No font binary redistributed or remote font service used. |
| Music/audio | No soundtrack, audio reference or bundled audio in the canonical Electron home/journey, or in the local Kinded site journey sources inspected. No unrelated Event-Horizon music copied; the port preserves the source's silent experience. Any future soundtrack requires a specified source and documented redistribution rights. |

NASA usage: https://www.nasa.gov/nasa-brand-center/images-and-media/ — NASA media including texture maps is generally not copyrighted in the United States, subject to applicable usage guidelines, third-party rights, and no implied endorsement. No NASA emblems are used and NASA does not endorse Kinded. Verify final commercial use in the release inventory.

Verification, 2026-11-25: downloaded both NASA files via Node HTTPS and compared exact bytes to the local copied maps; both MATCH true. Their SHA-256 values also match the canonical Electron originals. Both loaded in the real WebGPU onboarding. The Three vendor files match the canonical shared/vendor byte-for-byte. asset-integrity.cjs verifies pinned hashes and absence of unexpected font/audio binaries; asset-manifest.json lists the shipped assets. Good News titles/source labels are fetched from the existing endpoint, not bundled third-party article content.
