"""Quita el fondo liso (magenta #FF00FF o verde #00FF00) de una imagen de Gemini y la guarda como WebP cuadrado con transparencia.

Uso:  python3 tools/keyimg.py <entrada.jpg> <salida.webp> [tamaño=400]

Solo se borra el fondo conectado con el borde de la imagen, así que los colores parecidos que haya
dentro del dibujo (morados, rosas) se respetan. Deja también <salida>_d.png y <salida>_l.png
para revisar el recorte sobre fondo oscuro y claro (no hay que subirlas).
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage


def key(src, dst, size=400):
    a = np.asarray(Image.open(src).convert('RGB')).astype(float)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    bgc = np.median(np.concatenate([a[:20].reshape(-1, 3), a[-20:].reshape(-1, 3)]), 0)
    d = np.sqrt(((a - bgc) ** 2).sum(2))
    al = np.clip((d - 25) / (110 - 25), 0, 1)
    lab, _ = ndimage.label(al < 0.5)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outside = np.isin(lab, list(border))
    near = ndimage.binary_dilation(outside, iterations=6)
    magenta = bgc[1] < 80 and bgc[0] > 180
    hot = ((np.minimum(R, B) - G) > 115) if magenta else ((G - np.maximum(R, B)) > 115)
    al = np.where(near | hot, al, 1.0)
    A = np.maximum(al, 0.05)[..., None]
    F = np.clip((a - (1 - A) * bgc) / A, 0, 255)
    out = np.where(al[..., None] > 0.98, a, F)
    am = Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    im = Image.fromarray(np.dstack([out, np.asarray(am)]).astype(np.uint8), 'RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    im = im.crop(bb)
    S = max(im.size)
    c = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    c.paste(im, ((S - im.width) // 2, (S - im.height) // 2))
    c = c.resize((size, size), Image.LANCZOS)
    c.save(dst, quality=88)
    for col, suf in (((40, 40, 60), 'd'), ((255, 240, 200), 'l')):
        p = Image.new('RGBA', c.size, col + (255,))
        p.alpha_composite(c)
        p.convert('RGB').save(dst.rsplit('.', 1)[0] + '_' + suf + '.png')
    print(dst, 'fondo', bgc)


if __name__ == '__main__':
    key(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 400)
