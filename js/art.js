/* Dibujos propios en SVG: objetos de cada tabla, mascotas e iconos.
   En cada objeto, lo que se cuenta (cocos, cerezas, hojas, ruedas, dedos, patas,
   colores, brazos, uvas, monedas) es exactamente el número de la tabla. */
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
    10: // 10 monedas en una caja (5 + 5)
      '<rect x="4" y="24" width="92" height="54" rx="9" fill="#8b5a2b"/><rect x="4" y="24" width="92" height="50" rx="9" fill="#b7793f"/><rect x="9" y="29" width="82" height="40" rx="6" fill="#6d4320"/><circle cx="17.0" cy="40.5" r="7" fill="#c98a00"/><circle cx="17.0" cy="39" r="7" fill="#ffc928"/><circle cx="17.0" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="14.4" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="33.5" cy="40.5" r="7" fill="#c98a00"/><circle cx="33.5" cy="39" r="7" fill="#ffc928"/><circle cx="33.5" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="30.9" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="50.0" cy="40.5" r="7" fill="#c98a00"/><circle cx="50.0" cy="39" r="7" fill="#ffc928"/><circle cx="50.0" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="47.4" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="66.5" cy="40.5" r="7" fill="#c98a00"/><circle cx="66.5" cy="39" r="7" fill="#ffc928"/><circle cx="66.5" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="63.9" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="83.0" cy="40.5" r="7" fill="#c98a00"/><circle cx="83.0" cy="39" r="7" fill="#ffc928"/><circle cx="83.0" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="80.4" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="17.0" cy="59.5" r="7" fill="#c98a00"/><circle cx="17.0" cy="58" r="7" fill="#ffc928"/><circle cx="17.0" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="14.4" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="33.5" cy="59.5" r="7" fill="#c98a00"/><circle cx="33.5" cy="58" r="7" fill="#ffc928"/><circle cx="33.5" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="30.9" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="50.0" cy="59.5" r="7" fill="#c98a00"/><circle cx="50.0" cy="58" r="7" fill="#ffc928"/><circle cx="50.0" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="47.4" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="66.5" cy="59.5" r="7" fill="#c98a00"/><circle cx="66.5" cy="58" r="7" fill="#ffc928"/><circle cx="66.5" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="63.9" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="83.0" cy="59.5" r="7" fill="#c98a00"/><circle cx="83.0" cy="58" r="7" fill="#ffc928"/><circle cx="83.0" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="80.4" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/>',
  };

  function el(markup, cls) {
    const span = document.createElement('span');
    span.className = 'art ' + (cls || '');
    span.innerHTML = markup;
    return span;
  }

  /* ---------- imágenes 3D (Microsoft Fluent Emoji, licencia MIT; ver img/) ---------- */
  const THEME_IMG = { 1: 'coconut', 2: 'cherries', 3: 'shamrock', 4: 'automobile', 5: 'raised_hand',
    6: 'ant', 7: 'rainbow', 8: 'octopus', 9: 'grapes', 10: 'money_bag' };
  // Tablas en las que la imagen 3D muestra exactamente el número a contar.
  const COUNT_3D = { 1: true, 2: true, 3: true, 5: true };
  const ICON_IMG = { flag: 'triangular_flag', steps: 'footprints', map: 'world_map', clock: 'stopwatch' };
  const AVATAR_IMG = {
    '🐬': 'dolphin', '🦊': 'fox', '🐼': 'panda', '🐸': 'frog', '🦁': 'lion', '🐨': 'koala', '🐯': 'tiger_face', '🦄': 'unicorn',
    '🐧': 'penguin', '🐝': 'honeybee', '🦉': 'owl', '🐳': 'spouting_whale', '🐵': 'monkey_face', '🦒': 'giraffe', '🐞': 'lady_beetle', '🐰': 'rabbit_face',
    '🐱': 'cat_face', '🐶': 'dog_face', '🐹': 'hamster', '🐻': 'bear', '🐻‍❄️': 'polar_bear', '🐷': 'pig_face', '🐮': 'cow_face',
    '🦓': 'zebra', '🐘': 'elephant', '🦛': 'hippopotamus', '🦘': 'kangaroo', '🦥': 'sloth', '🦦': 'otter', '🦔': 'hedgehog',
    '🦩': 'flamingo', '🦚': 'peacock', '🐊': 'crocodile', '🦈': 'shark', '🦙': 'llama', '🦀': 'crab', '🐣': 'hatching_chick', '🦖': 't-rex',
  };

  function img(name, cls) {
    const span = document.createElement('span');
    span.className = 'art img3d ' + (cls || '');
    const im = document.createElement('img');
    im.src = 'img/' + name + '.webp';
    im.alt = '';
    im.draggable = false;
    span.appendChild(im);
    return span;
  }

  /* ---------- islas: base de arena + piezas 3D características ----------
     Cada pieza: [imagen, x (centro, %), base (desde abajo, %), ancho (%), clases extra] */
  const ISLANDS = {
    1: [['palm_tree', 46, 26, 62], ['coconut', 70, 24, 18], ['coconut', 82, 26, 14]],
    2: [['deciduous_tree', 50, 26, 62], ['cherries', 38, 50, 20], ['cherries', 62, 56, 18], ['cherries', 72, 26, 16]],
    3: [['herb', 26, 25, 30], ['shamrock', 50, 26, 34], ['shamrock', 74, 24, 26], ['seedling', 64, 26, 18]],
    4: [['sport_utility_vehicle', 50, 23, 72]],
    5: [['rock', 50, 24, 46, 'stone'], ['raised_hand', 50, 52, 42, 'statue']],
    6: [['mountain', 50, 25, 74], ['ant', 30, 25, 15], ['ant', 50, 47, 12, 'flipx'], ['ant', 68, 34, 13]],
    7: [['rainbow', 52, 26, 78], ['herb', 22, 25, 18]],
    8: [['rock', 32, 24, 34], ['octopus', 58, 22, 50], ['coral', 84, 24, 20]],
    9: [['wood', 50, 25, 34], ['leafy_green', 36, 56, 34], ['leafy_green', 64, 58, 32], ['grapes', 34, 40, 24], ['grapes', 66, 42, 22]],
    10: [['pirate_flag', 70, 34, 30, 'pole'], ['money_bag', 40, 25, 36], ['gem_stone', 62, 24, 20], ['coin', 22, 25, 16], ['coin', 78, 24, 13]],
  };
  const ISLAND_BASE = svg('0 0 100 100',
    '<ellipse cx="50" cy="79" rx="47" ry="15" fill="#ffffff" opacity=".35"/>' +
    '<ellipse cx="50" cy="76" rx="42" ry="13" fill="#e2bd78"/>' +
    '<ellipse cx="50" cy="73" rx="40" ry="11.5" fill="#f7e0a8"/>' +
    '<ellipse cx="40" cy="70" rx="15" ry="3.2" fill="#fff6d8" opacity=".8"/>', 'island-base');

  function island(n) {
    const wrap = document.createElement('span');
    wrap.className = 'island-art';
    wrap.innerHTML = ISLAND_BASE;
    ISLANDS[n].forEach(([name, x, b, w, extra]) => {
      const piece = img(name, 'piece ' + (extra || ''));
      piece.style.left = x + '%';
      piece.style.bottom = b + '%';
      piece.style.width = w + '%';
      piece.style.height = w + '%';
      wrap.appendChild(piece);
    });
    return wrap;
  }

  /* ---------- banderas de cada lengua (SVG sencillo, 30×20) ---------- */
  const FLAGS = {
    es: '<rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/>',
    en: '<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/>' +
        '<path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.4"/>' +
        '<path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.4"/>',
    ca: '<rect width="30" height="20" fill="#fcdd09"/>' + [1, 3, 5, 7].map((i) => '<rect y="' + (i * 20 / 9).toFixed(2) + '" width="30" height="2.23" fill="#da121a"/>').join(''),
    gl: '<rect width="30" height="20" fill="#fff"/><path d="M0 0L30 20" stroke="#0099cc" stroke-width="4.5"/>',
    eu: '<rect width="30" height="20" fill="#d52b1e"/><path d="M0 0L30 20M30 0L0 20" stroke="#009b48" stroke-width="3"/>' +
        '<path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="3"/>',
    fr: '<rect width="30" height="20" fill="#ef4135"/><rect width="20" height="20" fill="#fff"/><rect width="10" height="20" fill="#0055a4"/>',
    it: '<rect width="30" height="20" fill="#ce2b37"/><rect width="20" height="20" fill="#fff"/><rect width="10" height="20" fill="#009246"/>',
    pt: '<rect width="30" height="20" fill="#da291c"/><rect width="12" height="20" fill="#046a38"/>' +
        '<circle cx="12" cy="10" r="4.6" fill="#ffe000"/><path d="M9.8 7.6h4.4v3.6a2.2 2.2 0 0 1-4.4 0z" fill="#fff" stroke="#da291c" stroke-width=".8"/>',
  };
  function flag(code, cls) {
    const s = document.createElement('span');
    s.className = 'flag-ico ' + (cls || '');
    s.innerHTML = '<svg viewBox="0 0 30 20" aria-hidden="true" preserveAspectRatio="none">' + (FLAGS[code] || '') + '</svg>';
    return s;
  }

  /* ---------- cofre (SVG; la tapa se abre con CSS) ---------- */
  const CHEST = '<ellipse cx="50" cy="92" rx="40" ry="5" fill="rgba(0,40,70,.18)"/>' +
    '<rect x="10" y="46" width="80" height="44" rx="7" fill="#9a5a26"/><rect x="10" y="46" width="80" height="12" fill="#b46c32"/>' +
    '<rect x="16" y="46" width="8" height="44" fill="#f2c200"/><rect x="76" y="46" width="8" height="44" fill="#f2c200"/>' +
    '<rect x="41" y="52" width="18" height="20" rx="4" fill="#f2c200"/><circle cx="50" cy="60" r="3.2" fill="#6b3a14"/><rect x="48.6" y="60" width="2.8" height="7" fill="#6b3a14"/>' +
    '<g class="lid"><path d="M10 46 V36 Q10 16 50 16 Q90 16 90 36 V46 Z" fill="#b46c32"/>' +
    '<path d="M16 46 V34 Q17 21 24 19 V46 Z M84 46 V34 Q83 21 76 19 V46 Z" fill="#f2c200"/>' +
    '<path d="M18 30 Q50 18 82 30" stroke="#d98a45" stroke-width="3" fill="none" opacity=".7"/></g>';
  function chest(cls) {
    const s = document.createElement('span');
    s.className = 'art chest ' + (cls || '');
    s.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + CHEST + '</svg>';
    return s;
  }

  window.ART = {
    chest,
    flag,
    island,
    img,
    // Dibujo para contar: siempre con el número exacto de partes.
    obj: (n, cls) => (COUNT_3D[n] ? img(THEME_IMG[n], 'obj ' + (cls || '')) : el(svg('0 0 100 100', OBJ[n]), 'obj ' + (cls || ''))),
    // Imagen representativa de la tabla (mapa, cromos, cabeceras).
    theme: (n, cls) => img(THEME_IMG[n], 'theme ' + (cls || '')),
    parrot: (cls) => img('parrot', cls),
    turtle: (cls) => img('turtle', 'flip ' + (cls || '')),
    icon: (name, cls) => img(ICON_IMG[name] || name, 'icon ' + (cls || '')),
    avatar: (emoji, cls) => (AVATAR_IMG[emoji] ? img(AVATAR_IMG[emoji], 'avatar-img ' + (cls || '')) : document.createTextNode(emoji)),
  };
})();
