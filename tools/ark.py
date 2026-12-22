# Kontaktark av skärmbilder: python tools/ark.py ut.png bild1 bild2 … (halv storlek, sida vid sida)
import sys
from PIL import Image
ut, namn = sys.argv[1], sys.argv[2:]
ims = [Image.open(n) for n in namn]
w, h = ims[0].size
o = Image.new('RGB', (w // 2 * len(ims), h // 2))
for i, im in enumerate(ims): o.paste(im.resize((w // 2, h // 2)), (i * w // 2, 0))
o.save(ut)
