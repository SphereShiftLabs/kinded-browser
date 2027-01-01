# J137 01.04 — browser import and migration infrastructure
- First-use and permanent bookmark-import entry points. Chrome/Edge/Safari exported HTML processed locally, preview then confirmation, separate destination folder, safe HTTP/HTTPS URLs only, credential-bearing/unsafe links excluded, bounded input, rollback of new folder on failure.
- Stable import-smoke.cjs exit 0: three synthetic bookmarks, nested folder, two excluded links, no import before confirmation, originals preserved. Native importer and Password Manager settings routes opened. Stable smoke re-run exit 0.
- Native import sources on this build: Internet Explorer and Bookmarks HTML File. Direct Chrome/Edge history/password profile import unavailable; password-manager route only, no credentials accessed. Full migration in Pass 10; native history/password import not qualified.
- runtime-config.json and resolve-config.ps1 validate fixed isolated profile path, stable pin, schema, social disabled, and reject reparse points. Launcher NoLaunch passed.
- migration-contract.cjs dry-run, consent-gated apply and divergence-checked rollback for explicit non-sensitive preference exports: 7/7 fixture tests locally and Windows. Nine synthetic Git secret exclusion checks passed.
- Strict direct browser profile import requirement remains partial. No live profile migration, publication, or completion tag.
