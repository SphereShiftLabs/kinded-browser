from pathlib import Path
from PIL import Image
root=Path(r"D:\1.Bedz\LATEST\Kinder\browser\chromium")
img=Image.open(root/"assets"/"Kinded-Image-2.png").convert("RGBA")
ext=root/"kinded-core"
for sz in (16,48,128):
    img.resize((sz,sz),Image.Resampling.LANCZOS).save(ext/f"icon{sz}.png",optimize=True)
assert all((ext/f"icon{sz}.png").is_file() for sz in (16,48,128))
print("Updated Kinded core icons at 16, 48 and 128 pixels from image 2")
