"""Recorte para fondo blanco con dibujos muy claros (cristal, hielo): solo se borra el blanco casi puro conectado al
borde; el interior del dibujo queda opaco aunque sea muy claro. Uso: keywhite.py in out size"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src, dst, size = sys.argv[1], sys.argv[2], int(sys.argv[3])
a = np.asarray(Image.open(src).convert('RGB')).astype(float)
d = np.sqrt(((a - 255) ** 2).sum(2))
bg0 = d < 16
lab, _ = ndimage.label(bg0)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
# franja de transición: 5 px alrededor del fondo, con alfa según distancia al blanco
band = ndimage.binary_dilation(bg, iterations=5) & ~bg
al = np.ones(d.shape)
al[bg] = 0
al[band] = np.clip((d[band] - 10) / 60, 0, 1)
A = np.maximum(al, 0.05)[..., None]
F = np.clip((a - (1 - A) * 255) / A, 0, 255)
out = np.where(al[..., None] > 0.98, a, F)
am = Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
im = Image.fromarray(np.dstack([out, np.asarray(am)]).astype(np.uint8), 'RGBA')
bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
im = im.crop(bb)
if size > 0:
    S = max(im.size); c = Image.new('RGBA', (S, S), (0, 0, 0, 0)); c.paste(im, ((S - im.width) // 2, (S - im.height) // 2))
    im = c.resize((size, size), Image.LANCZOS)
im.save(dst, quality=88)
