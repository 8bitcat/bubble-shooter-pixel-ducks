# Kontaktark: python tools/omrit-ark.py ut.png kolumner bredd fil1 fil2 …
import sys
from PIL import Image
ut, k, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
B = [Image.open(f).convert('RGB') for f in sys.argv[4:]]
B = [i.resize((b, round(i.height * b / i.width)), Image.LANCZOS) for i in B]
h = max(i.height for i in B); r = -(-len(B) // k)
A = Image.new('RGB', (k * (b + 6), r * (h + 6)), (40, 30, 60))
for n, i in enumerate(B): A.paste(i, (n % k * (b + 6), n // k * (h + 6)))
A.save(ut)
