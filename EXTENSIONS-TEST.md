# Extensions test (plan Section 6) — Pass 11, 2026-11-28

Script: `extensions-compat.cjs` (throwaway profile, Chrome Web Store only, no accounts).
Targets: uBlock Origin Lite, Bitwarden, Grammarly, Dark Reader, Google Translate: install, runs, off/on, update check, remove; Kinded + uBlock Origin Lite blocking together and alone.

## Result: NOT QUALIFIED (blocked by automated store install)
- Every automated Web Store install now hangs on the store's spinner (button "Add to Chrome", page shows "Switch to Chrome?" callout in an ogs.google.com frame; dismissing it does not help).
- The unchanged Pass 01 script `webstore-qualification.cjs` (no Kinded loaded, same pinned 158.0.8127.89) passed on 2026-11-25 and fails the same way today, so this is a store/automation change, not caused by Kinded.
- Not yet known whether a real person clicking "Add to Chrome" in Kinded is affected. Next: Joe tries one install by hand (Dark Reader) in launcher 70 or the installed Kinded; if it works, rerun compat via side-loaded store packages; if not, investigate store support for non-Chrome Chromium.
