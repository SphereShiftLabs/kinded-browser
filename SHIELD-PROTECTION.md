# Shield & Web Protection — J137 Pass 05

## Scope and actual behavior

- Native MV3 DNR static lists, no Chromium fork. 30,000 selected EasyList/EasyPrivacy network rules; 12,825 simple cosmetic selectors. Only subresources are blocked by the ad lists. The supported ABP subset, exceptions and rule-budget omissions are explicitly recorded in provenance.json; this is not complete Electron list parity.
- Clean web: five default-on independent categories; 1,258,104 domain entries and canonical keyword/brand rules. Main/sub-frame block screens, preserved allow domains, and a salted PBKDF2 convenience PIN with retry throttling. Alcohol and tobacco use brands/keywords only. An adult can remove or disable the extension; this is not enforced Kid Mode.
- Scam guard: 190,191 phishing, 2,655,752 malware, and 8,527 scam domain entries (not necessarily unique across sources), native block/redirect and local look-alike warnings. Search URL transforms on supported Google domains, Bing and DuckDuckGo; YouTube Strict request header while adult content is hidden. No claim of comprehensive protection or Google Safe Browsing API coverage.
- Protection status in the sidecar reports actual enabled, missing and unexpected rulesets. Explicit Repair and serialized startup repair restore configured rules without clearing the PIN or altering opted-out settings. Rule availability depends on browser budget; the 16 native rulesets were qualified on the pinned stable Chromium. Cross-extension coexistence remains Pass 11.01.
- Existing profile, shipping Electron, launcher 60, production social and public downloads untouched.

## List provenance and licensing

Eight input snapshots are pinned in shield-source-lock.json by URL, version, byte length and SHA-256. The three converters emit separate provenance and rule hashes, and use the recorded conservative subset. The source headers and terms are preserved: EasyList authors, CC BY-SA 3.0-or-later with full legal text; The Block List Project, list headers state MIT while the repository LICENSE states Unlicense. Both upstream statements and attribution are retained; reconcile the discrepancy before commercial publication. No claim that these pinned source dates are current threat intelligence.

The reviewed output inventory is fixed by the trusted extension manifest plus the source provenance, cosmetics, category constants and license texts. An update that changes the ruleset inventory requires a separately reviewed extension package change, not a silently widened remote bundle. Generated data are stored in shield-data; the source snapshots are local private evidence, not credentials.

## Private build and update workflow (Node 24)

From the canonical chromium directory:

1. Create a separate trusted staging root under evidence-private. Run `node shield-list-release.cjs audit` to check current static data, provenance, license notices and inventory.
2. `node shield-list-release.cjs fetch-pinned <staging-root>` downloads only the eight approved HTTPS source URLs, with certificate validation, no redirects, strict size/digest checks. A changed source is refused. For proposed new snapshots use `node shield-list-release.cjs fetch-review <staging-root>`; this produces a **review-required** directory and proposed source lock, not an accepted or installed update. Review upstream version, licensing, additions/removals, and rules; stale and ambiguous same-version changes fail closed.
3. `node shield-list-release.cjs build <source-dir> <staging-root> [review-lock]` verifies all pins before isolated conversion and audits the generated output. Do not run a converter directly against active data for an update. The eight original pinned inputs reproduce all 16 rulesets and all 25 rule/data/license files (provenance compared semantically).
4. `node shield-list-release.cjs prepare <reviewed-data-dir> <staging-root> <new-revision>` creates a separate unsigned bundle, with exact file inventory, byte counts, SHA-256, monotonic revision, and 14-day manifest expiry. Sign the **exact raw manifest.json bytes** with the separately controlled Ed25519 signing key, saving a 64-byte manifest.sig. No production key is provisioned or retained by this task; the smoke test generates ephemeral keys and removes all fixture material.
5. `node shield-list-release.cjs download <trusted-https-base/> <staging-root> <trusted-public-key-file> <minimum-revision>` verifies the signed manifest using a separately trusted public key and revision floor before requesting any payload. TLS and redirect checks, file and total size limits, exact inventory, bounded reads, signature/expiry/replay checks, and individual file hashes are mandatory. `node shield-list-release.cjs stage <signed-dir> <separate-staging-root> <trusted-public-key-file> <minimum-revision>` rechecks and stages into a new directory; it never overwrites installed data. Tampered or failed candidates leave the known-good baseline intact. Keep staging roots under trusted installer ownership, use Windows ACL/reparse-point protections, and reverify bytes at activation.
6. Production release trust anchor, persistent accepted-revision storage, atomic signed package activation/rollback and distribution are installer/updater work in Pass 12 (D2 undecided); no automatic remote activation, no public endpoint, no production key and no publication are claimed in Pass 05. The signed-list format and verified staging/transport are established here. The user may use the native Protection status / Repair for rule-state recovery today.

## Verification

- adblock-smoke.cjs; clean-smoke.cjs; threat-smoke.cjs: real stable Chromium, local loopback fixtures only.
- protection-recovery-smoke.cjs: real native rule drift, missing/unexpected detection, actual sidecar repair, preserved PIN/opt-outs, restart restoration.
- shield-update-verifier.test.cjs: 12 tests, including wrong key/signature, stale/expired, traversal, duplicates, tamper, reparse/junction, separate staging roots and cleanup.
- shield-source-review.test.cjs: 3 tests, all eight real source headers, staged refresh with a changed version, unchanged baseline, failed candidate cleanup.
- shield-list-release-smoke.cjs: real deterministic rebuild, signed 25-file transfer over certificate-validated loopback HTTPS, signature and replay refused before payload, redirects refused, tampered payload rejected, baseline audit identical, changed pinned source/non-HTTPS refusal. No live production updates.
