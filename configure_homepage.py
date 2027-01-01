"""Set Kinded preview's Chromium Home button destination, preserving other preferences.
Only run while Chromium is closed for this profile; launcher enforces that.
"""
import json
import os
import shutil
import sys
import tempfile
from pathlib import Path
HOME = "https://sphereshiftlabs.com/"
if len(sys.argv) != 2:
    raise SystemExit("Usage: python configure_homepage.py PROFILE_PATH")
profile = Path(sys.argv[1])
profile.mkdir(parents=True, exist_ok=True)
prefs = profile / "Default" / "Preferences"
prefs.parent.mkdir(parents=True, exist_ok=True)
if prefs.exists():
    if prefs.stat().st_size > 20_000_000:
        raise RuntimeError("Unexpectedly large Chromium Preferences; refusing to edit")
    with prefs.open("r", encoding="utf-8") as f:
        data=json.load(f)
    if not isinstance(data,dict):
        raise RuntimeError("Unexpected Chromium Preferences shape")
else:
    data={}
# Native Chromium's normal Home button is distinct from startup page / new tabs.
data["homepage"] = HOME
data["homepage_is_newtabpage"] = False
browser = data.setdefault("browser",{})
if not isinstance(browser,dict):
    raise RuntimeError("Unexpected Chromium browser Preferences shape")
browser["show_home_button"] = True
# Only set these defaults on the dedicated profile, preserving explicit user choices.
download = data.setdefault("download", {})
if not isinstance(download, dict):
    raise RuntimeError("Unexpected Chromium download Preferences shape")
download.setdefault("prompt_for_download", True)
profile_settings = data.setdefault("profile", {})
if not isinstance(profile_settings, dict):
    raise RuntimeError("Unexpected Chromium profile Preferences shape")
permissions = profile_settings.setdefault("default_content_setting_values", {})
if not isinstance(permissions, dict):
    raise RuntimeError("Unexpected Chromium permission Preferences shape")
for name, value in {
    "geolocation": 3, "notifications": 3, "media_stream_mic": 3,
    "media_stream_camera": 3, "clipboard": 3, "sensors": 2,
}.items():
    permissions.setdefault(name, value)

if prefs.exists():
    backup=prefs.with_suffix(".pre-kinded-home-backup")
    if not backup.exists():
        shutil.copy2(prefs, backup)
fd,tmp=tempfile.mkstemp(prefix=".kinded-home-",suffix=".json",dir=str(prefs.parent))
try:
    with os.fdopen(fd,"w",encoding="utf-8") as f:
        json.dump(data,f,ensure_ascii=False,separators=(",",":"))
        f.flush(); os.fsync(f.fileno())
    os.replace(tmp,prefs)
finally:
    if os.path.exists(tmp):
        os.unlink(tmp)
with prefs.open("r",encoding="utf-8") as f:
    chk=json.load(f)
assert chk.get("homepage")==HOME
assert chk.get("homepage_is_newtabpage") is False
assert chk.get("browser",{}).get("show_home_button") is True
print(f"Verified Home button: {HOME}; Kinded startup / new-tab remains separate")
