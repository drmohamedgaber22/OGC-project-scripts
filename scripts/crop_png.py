import sys
from PIL import Image

# usage: crop_png.py input output x0 y0 x1 y1 [scale]
inp, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = map(int, sys.argv[3:7])
scale = float(sys.argv[7]) if len(sys.argv) > 7 else 2.0
im = Image.open(inp).convert('RGB')
w, h = im.size
x0 = max(0, x0); y0 = max(0, y0); x1 = min(w, x1); y1 = min(h, y1)
c = im.crop((x0, y0, x1, y1))
if scale != 1:
    c = c.resize((int(c.width*scale), int(c.height*scale)), Image.LANCZOS)
c.save(out)
print(out, im.size, c.size)
