"""Recorta una lámina de Gemini de 4 columnas x 3 filas (12 emblemas sobre fondo liso) en 12 WebP de 200 px.

Uso:  python3 tools/sheet.py <lámina.jpg> <prefijo> <nombre1,nombre2,...,nombre12> [carpeta=img]
Ej.:  python3 tools/sheet.py lamina1.jpg ach_ steps,flag,spyglass,...   ->  img/ach_steps.webp, ...
Un nombre vacío (dos comas seguidas) salta esa celda.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

src, prefix, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
outdir = sys.argv[4] if len(sys.argv) > 4 else 'img'
a = np.asarray(Image.open(src).convert('RGB')).astype(float)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
bgc = np.median(np.concatenate([a[:10].reshape(-1, 3), a[-10:].reshape(-1, 3)]), 0)
d = np.sqrt(((a - bgc) ** 2).sum(2))
al = np.clip((d - 30) / (120 - 30), 0, 1)
lab, _ = ndimage.label(al < 0.5)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
outside = np.isin(lab, list(border))
near = ndimage.binary_dilation(outside, iterations=5)
hot = (np.minimum(R, B) - G) > 140
al = np.where(near | hot, al, 1.0)
A = np.maximum(al, 0.05)[..., None]
F = np.clip((a - (1 - A) * bgc) / A, 0, 255)
out = np.where(al[..., None] > 0.98, a, F)
am = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.8)))
im = Image.fromarray(np.dstack([out, am]).astype(np.uint8), 'RGBA')
H, W = am.shape
cw, ch = W / 4, H / 3
for k, nm in enumerate(names):
    if not nm:
        continue
    c, r = k % 4, k // 4
    cell = im.crop((int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch)))
    bb = cell.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    cell = cell.crop(bb)
    S = int(max(cell.size) * 1.08)
    sq = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    sq.paste(cell, ((S - cell.width) // 2, (S - cell.height) // 2))
    sq.resize((200, 200), Image.LANCZOS).save(f'{outdir}/{prefix}{nm}.webp', quality=90)
print('ok')
