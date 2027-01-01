from pathlib import Path
from PIL import Image
import base64,io,hashlib
root=Path(r"D:\1.Bedz\LATEST\Kinder\browser\chromium-preview")
encoded=(root/"kinded-image2-icon.b64").read_text(encoding="utf-8").strip()
data=base64.b64decode(encoded,validate=True)
expected="1bf0f7b47160ac8269518f8e3f58cb46c996e4368b2e01969bbe2d424c617ba6"
assert hashlib.sha256(data).hexdigest()==expected,"Image transfer hash mismatch"
image=Image.open(io.BytesIO(data)).convert("RGBA")
assert image.size==(128,128)
assets=root/"assets";assets.mkdir(parents=True,exist_ok=True)
image.save(assets/"Kinded-Image-2.png",optimize=True)
image.resize((256,256),Image.Resampling.LANCZOS).save(assets/"Kinded-Image-2.ico",format="ICO",sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
ico=Image.open(assets/"Kinded-Image-2.ico")
print("Installed Kinded image 2 icon:",assets/"Kinded-Image-2.ico","available sizes:",ico.info.get("sizes"),"source sha256:",hashlib.sha256(data).hexdigest())
