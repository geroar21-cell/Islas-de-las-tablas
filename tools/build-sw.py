#!/usr/bin/env python3
"""Regenera sw.js con la lista de archivos del juego y una versión nueva.
Ejecutar desde la carpeta del proyecto cada vez que cambie algún archivo:  python3 tools/build-sw.py"""
import hashlib, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = ['./', 'index.html', 'manifest.webmanifest']
for d in ('css', 'js', 'js/vendor', 'img', 'fonts'):
    for name in sorted(os.listdir(os.path.join(root, d))):
        if name.endswith(('.css', '.js', '.webp', '.png', '.woff2')):
            files.append(d + '/' + name)
h = hashlib.sha1()
for f in files[1:]:
    with open(os.path.join(root, f), 'rb') as fh:
        h.update(fh.read())
version = h.hexdigest()[:10]
tpl = open(os.path.join(root, 'tools', 'sw-template.js'), encoding='utf-8').read()
out = tpl.replace('__VERSION__', version).replace('__FILES__', ',\n  '.join("'" + f + "'" for f in files))
open(os.path.join(root, 'sw.js'), 'w', encoding='utf-8').write(out)
print('sw.js', version, len(files), 'archivos')
