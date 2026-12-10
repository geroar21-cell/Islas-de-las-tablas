/* Dibujos propios en SVG: objetos de cada tabla, mascotas e iconos.
   En cada objeto, lo que se cuenta (cocos, cerezas, hojas, ruedas, dedos, patas,
   colores, brazos, uvas, bolos) es exactamente el número de la tabla. */
(function () {
  const svg = (vb, body, cls) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" class="' + (cls || '') + '" aria-hidden="true" focusable="false">' + body + '</svg>';

  /* ---------- objetos (viewBox 0 0 100 100) ---------- */
  const heart = 'M0 0 C-4 -6 -19 -12 -19 -23 C-19 -32 -8 -35 0 -27 C8 -35 19 -32 19 -23 C19 -12 4 -6 0 0Z';
  const pin = 'M0 -10 C3.2 -10 3.4 -6 2.2 -3.2 C5.2 -0.4 5.4 6 3.4 10 L-3.4 10 C-5.4 6 -5.2 -0.4 -2.2 -3.2 C-3.4 -6 -3.2 -10 0 -10Z';
  const rainbow = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#3949ab', '#8e24aa'];

  const OBJ = {
    1: // coco
      '<circle cx="50" cy="54" r="33" fill="#7a4a24"/>' +
      '<path d="M24 46 C30 30 44 22 58 23" stroke="#9c6536" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 70 l6 4 M58 66 l5 -5 M66 50 l6 2 M34 56 l-5 3" stroke="#5c3416" stroke-width="2.6" stroke-linecap="round"/>' +
      '<ellipse cx="36" cy="36" rx="6" ry="3.5" fill="#c99566" transform="rotate(-35 36 36)"/>',
    2: // cerezas
      '<path d="M32 60 Q36 30 54 14 M68 60 Q62 34 54 14" stroke="#5d8a2d" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M54 14 Q70 2 86 11 Q70 22 54 14Z" fill="#6cbf4a"/>' +
      '<circle cx="31" cy="70" r="17" fill="#c81d3a"/><circle cx="69" cy="70" r="17" fill="#e23a52"/>' +
      '<ellipse cx="25" cy="63" rx="5" ry="3.2" fill="#fff" opacity=".75" transform="rotate(-30 25 63)"/>' +
      '<ellipse cx="63" cy="63" rx="5" ry="3.2" fill="#fff" opacity=".75" transform="rotate(-30 63 63)"/>',
    3: // trébol de tres hojas
      '<path d="M50 52 Q54 76 44 96" stroke="#3e8e41" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      [0, 120, 240].map((a) => '<g transform="translate(50 50) rotate(' + a + ')"><path d="' + heart + '" fill="#4caf50" stroke="#2f7d32" stroke-width="2"/>' +
        '<path d="M0 -3 L0 -21" stroke="#a5d6a7" stroke-width="2" stroke-linecap="round"/></g>').join('') +
      '<circle cx="50" cy="50" r="3" fill="#2f7d32"/>',
    4: // coche visto desde arriba: 4 ruedas
      '<rect x="15" y="17" width="14" height="24" rx="5" fill="#2f3640"/><rect x="71" y="17" width="14" height="24" rx="5" fill="#2f3640"/>' +
      '<rect x="15" y="61" width="14" height="24" rx="5" fill="#2f3640"/><rect x="71" y="61" width="14" height="24" rx="5" fill="#2f3640"/>' +
      '<rect x="25" y="8" width="50" height="86" rx="18" fill="#ff7043"/>' +
      '<rect x="32" y="25" width="36" height="15" rx="6" fill="#bfe8f5"/>' +
      '<rect x="33" y="43" width="34" height="22" rx="5" fill="#f4511e"/>' +
      '<rect x="33" y="68" width="34" height="11" rx="5" fill="#bfe8f5"/>',
    5: // mano: 5 dedos separados
      '<g fill="#f6c49a" stroke="#c97c4e" stroke-width="2.4">' +
      '<rect x="15" y="48" width="12" height="34" rx="6" transform="rotate(-25 27 80)"/>' +
      '<rect x="25" y="14" width="11" height="48" rx="5.5"/><rect x="40" y="5" width="11" height="56" rx="5.5"/>' +
      '<rect x="55" y="9" width="11" height="52" rx="5.5"/><rect x="70" y="21" width="10" height="42" rx="5"/>' +
      '<rect x="23" y="52" width="59" height="42" rx="18"/></g>' +
      '<g fill="#fde2cc"><rect x="27.5" y="17" width="6" height="7" rx="3"/><rect x="42.5" y="8" width="6" height="7" rx="3"/>' +
      '<rect x="57.5" y="12" width="6" height="7" rx="3"/><rect x="72" y="24" width="6" height="7" rx="3"/></g>',
    6: // hormiga: 6 patas
      '<g stroke="#4a2c17" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M46 40 L32 30 L24 17"/><path d="M54 40 L68 30 L76 17"/>' +
      '<path d="M45 45 L28 47 L14 44"/><path d="M55 45 L72 47 L86 44"/>' +
      '<path d="M46 50 L32 62 L24 77"/><path d="M54 50 L68 62 L76 77"/></g>' +
      '<g stroke="#4a2c17" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M47 14 Q43 6 37 7"/><path d="M53 14 Q57 6 63 7"/></g>' +
      '<circle cx="50" cy="20" r="8" fill="#5b3a1e"/><ellipse cx="50" cy="44" rx="7" ry="9" fill="#5b3a1e"/>' +
      '<ellipse cx="50" cy="72" rx="12" ry="16" fill="#5b3a1e"/><ellipse cx="46" cy="66" rx="3" ry="5" fill="#8a5a33"/>',
    7: // arcoíris: 7 colores
      rainbow.map((c, i) => {
        const r = 44 - i * 5.4;
        return '<path d="M' + (50 - r) + ' 80 A' + r + ' ' + r + ' 0 0 1 ' + (50 + r) + ' 80" stroke="' + c + '" stroke-width="4.6" fill="none"/>';
      }).join(''),
    8: // pulpo: 8 brazos
      '<g stroke="#c2549d" stroke-width="6.5" fill="none" stroke-linecap="round">' +
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const x0 = 27 + i * 6.6;
        const x1 = 7 + i * 12.3;
        const cx = (x0 + x1) / 2 + (i % 2 ? 6 : -6);
        return '<path d="M' + x0 + ' 50 Q' + cx + ' 74 ' + x1 + ' 90"/>';
      }).join('') + '</g>' +
      '<ellipse cx="50" cy="34" rx="27" ry="25" fill="#d65db1"/>' +
      '<ellipse cx="40" cy="22" rx="7" ry="4" fill="#e895cf" transform="rotate(-25 40 22)"/>' +
      '<circle cx="41" cy="36" r="6" fill="#fff"/><circle cx="59" cy="36" r="6" fill="#fff"/>' +
      '<circle cx="42" cy="37" r="3" fill="#2d1b2e"/><circle cx="60" cy="37" r="3" fill="#2d1b2e"/>',
    9: // racimo de 9 uvas
      '<path d="M50 28 L53 8" stroke="#6d4c2f" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M53 13 Q70 2 84 12 Q68 22 53 13Z" fill="#6cbf4a"/>' +
      [[23, 36], [41, 36], [59, 36], [77, 36], [32, 54], [50, 54], [68, 54], [41, 72], [59, 72]].map(([x, y]) =>
        '<circle cx="' + x + '" cy="' + y + '" r="8.6" fill="#7b3fa0"/><circle cx="' + (x - 3) + '" cy="' + (y - 3) + '" r="2.4" fill="#c4a0de"/>').join(''),
    10: // 10 bolos
      [[17, 18], [39, 18], [61, 18], [83, 18], [28, 41], [50, 41], [72, 41], [39, 64], [61, 64], [50, 87]].map(([x, y]) =>
        '<g transform="translate(' + x + ' ' + y + ') scale(1.2)"><path d="' + pin + '" fill="#fff" stroke="#8796a3" stroke-width="1"/>' +
        '<rect x="-2.6" y="-4.6" width="5.2" height="1.8" fill="#e53935"/></g>').join(''),
  };

  /* ---------- mascotas ---------- */
  const PARROT = svg('0 0 120 130',
    '<path d="M48 92 L34 128 L46 123 L52 129 L60 96Z" fill="#2d7dd2"/>' +
    '<path d="M52 108 q-5 6 2 9 M66 108 q-5 6 2 9" stroke="#f4a259" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="58" cy="78" rx="27" ry="33" fill="#2fbf71"/>' +
    '<ellipse cx="65" cy="86" rx="15" ry="21" fill="#b6ec7a"/>' +
    '<path d="M38 60 C26 80 33 104 50 108 C55 92 53 72 38 60Z" fill="#1f9d5a"/>' +
    '<path d="M40 95 C42 103 46 108 50 108 C50 101 46 97 40 95Z" fill="#2d7dd2"/>' +
    '<path d="M56 21 C49 8 55 1 62 3 C60 10 62 16 60 21Z" fill="#ff5a5f"/>' +
    '<path d="M62 19 C62 6 71 2 75 7 C70 10 68 16 66 21Z" fill="#ff7b54"/>' +
    '<circle cx="64" cy="40" r="24" fill="#2fbf71"/>' +
    '<ellipse cx="72" cy="42" rx="13" ry="12" fill="#e9fbe1"/>' +
    '<circle cx="72" cy="38" r="6.5" fill="#1d2b3a"/><circle cx="74.2" cy="35.8" r="2.3" fill="#fff"/>' +
    '<ellipse cx="66" cy="49" rx="4" ry="2.5" fill="#ff9aa2" opacity=".8"/>' +
    '<path d="M82 37 C95 35 101 46 96 59 C93 52 88 48 82 50Z" fill="#ffb627"/>' +
    '<path d="M82 50 C88 50 91 54 90 58 C86 58 83 55 82 50Z" fill="#e8901a"/>', 'mascot-svg');

  const TURTLE = svg('0 0 140 100',
    '<rect x="44" y="66" width="15" height="22" rx="7.5" fill="#74bd63"/><rect x="98" y="66" width="15" height="22" rx="7.5" fill="#74bd63"/>' +
    '<path d="M22 68 L8 72 L24 77Z" fill="#8bd17c"/>' +
    '<path d="M98 58 C104 50 108 50 112 54 L112 72 L98 72Z" fill="#8bd17c"/>' +
    '<circle cx="115" cy="50" r="17" fill="#8bd17c"/>' +
    '<circle cx="120" cy="45" r="5" fill="#1d2b3a"/><circle cx="121.6" cy="43.4" r="1.8" fill="#fff"/>' +
    '<path d="M112 56 Q119 62 127 55" stroke="#1d2b3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="125" cy="54" rx="3.5" ry="2" fill="#ff9aa2"/>' +
    '<path d="M18 70 C18 32 48 16 66 16 C88 16 116 32 116 70Z" fill="#4f9d3a"/>' +
    '<g fill="#73c25a"><path d="M58 34 L74 34 L82 46 L74 58 L58 58 L50 46Z"/>' +
    '<path d="M30 52 L44 48 L48 64 L28 66Z"/><path d="M84 48 L100 52 L104 66 L86 64Z"/>' +
    '<path d="M52 22 L64 19 L60 30 L48 31Z"/><path d="M70 19 L82 22 L86 31 L74 30Z"/></g>' +
    '<path d="M30 40 C38 28 50 22 60 21" stroke="#a6dd8f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<rect x="14" y="66" width="106" height="10" rx="5" fill="#3d7d2c"/>' +
    '<rect x="30" y="72" width="15" height="20" rx="7.5" fill="#8bd17c"/><rect x="86" y="72" width="15" height="20" rx="7.5" fill="#8bd17c"/>',
    'mascot-svg');

  /* ---------- iconos ---------- */
  const ICONS = {
    flag: svg('0 0 48 48', '<rect x="10" y="5" width="4.5" height="39" rx="2.2" fill="#7a5a43"/>' +
      '<path d="M14.5 7 C22 3 28 11 39 7 L39 26 C28 30 22 22 14.5 26Z" fill="#e63946"/>' +
      '<path d="M14.5 7 C22 3 28 11 39 7 L39 12 C28 16 22 8 14.5 12Z" fill="#ff6b6b"/>'),
    steps: svg('0 0 48 48', '<rect x="4" y="30" width="13" height="14" rx="3" fill="#ffb347"/>' +
      '<rect x="18" y="20" width="13" height="24" rx="3" fill="#ff8c61"/>' +
      '<rect x="32" y="8" width="13" height="36" rx="3" fill="#e9714a"/>' +
      '<g fill="#fff" font-family="Nunito, sans-serif" font-weight="900" font-size="10" text-anchor="middle">' +
      '<text x="10.5" y="41">1</text><text x="24.5" y="41">2</text><text x="38.5" y="41">3</text></g>'),
    map: svg('0 0 48 48', '<path d="M4 10 L16 6 L32 11 L44 7 L44 38 L32 42 L16 37 L4 41Z" fill="#ffe3a3" stroke="#c98d2b" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M16 6 L16 37 M32 11 L32 42" stroke="#c98d2b" stroke-width="2"/>' +
      '<path d="M16 6 L32 11 L32 42 L16 37Z" fill="#ffd27a"/>' +
      '<path d="M9 31 C14 24 20 30 25 23 S33 18 36 17" stroke="#e63946" stroke-width="2.4" fill="none" stroke-dasharray="3 3" stroke-linecap="round"/>' +
      '<path d="M35 13 l5 5 M40 13 l-5 5" stroke="#e63946" stroke-width="2.6" stroke-linecap="round"/>'),
    clock: svg('0 0 48 48', '<rect x="20" y="3" width="8" height="5" rx="2" fill="#e63946"/>' +
      '<circle cx="24" cy="27" r="17" fill="#fff" stroke="#e63946" stroke-width="4"/>' +
      '<path d="M24 27 L24 16 M24 27 L31 31" stroke="#23395b" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="27" r="2.4" fill="#23395b"/>'),
  };

  function el(markup, cls) {
    const span = document.createElement('span');
    span.className = 'art ' + (cls || '');
    span.innerHTML = markup;
    return span;
  }

  window.ART = {
    obj: (n, cls) => el(svg('0 0 100 100', OBJ[n]), 'obj ' + (cls || '')),
    parrot: (cls) => el(PARROT, cls),
    turtle: (cls) => el(TURTLE, cls),
    icon: (name, cls) => el(ICONS[name], 'icon ' + (cls || '')),
  };
})();
