/* Dibujos propios en SVG: objetos de cada tabla, mascotas e iconos.
   En cada objeto, lo que se cuenta (coco, ruedas, hojas, ruedas, brazos, guisantes,
   puntos, onzas, arándanos, monedas) es exactamente el número de la tabla. */
(function () {
  const svg = (vb, body, cls) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" class="' + (cls || '') + '" aria-hidden="true" focusable="false">' + body + '</svg>';

  /* ---------- objetos (viewBox 0 0 100 100) ---------- */
  const heart = 'M0 0 C-4 -6 -19 -12 -19 -23 C-19 -32 -8 -35 0 -27 C8 -35 19 -32 19 -23 C19 -12 4 -6 0 0Z';
  const pin = 'M0 -10 C3.2 -10 3.4 -6 2.2 -3.2 C5.2 -0.4 5.4 6 3.4 10 L-3.4 10 C-5.4 6 -5.2 -0.4 -2.2 -3.2 C-3.4 -6 -3.2 -10 0 -10Z';


  // Estrella de n puntas (para la estrella de mar y la corona de los arándanos).
  function starPath(cx, cy, ro, ri, n) {
    n = n || 5;
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro;
      const a = (-90 + (180 / n) * i) * Math.PI / 180;
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2);
    }
    return d + 'Z';
  }
  // Degradados compartidos por los dibujos (se añaden una vez al documento).
  const rg = (id, stops, cx, cy) => '<radialGradient id="' + id + '" cx="' + (cx || .38) + '" cy="' + (cy || .32) + '" r=".75">' +
    stops.map(([o, c]) => '<stop offset="' + o + '" stop-color="' + c + '"/>').join('') + '</radialGradient>';
  const lg = (id, stops, x2, y2) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 === undefined ? 1 : y2) + '">' +
    stops.map(([o, c]) => '<stop offset="' + o + '" stop-color="' + c + '"/>').join('') + '</linearGradient>';
  const DEFS = rg('gYel', [[0, '#fff8b0'], [.5, '#fdd835'], [1, '#e7a900']]) +
    rg('gPea', [[0, '#d4f59a'], [.5, '#5cbf4a'], [1, '#1e7d3c']]) +
    lg('gPod', [[0, '#43b766'], [.55, '#1e7d3c'], [1, '#11512a']]) +
    lg('gPodIn', [[0, '#f0fadc'], [1, '#b8df8c']]) +
    rg('gRed', [[0, '#ff8f80'], [.55, '#e53935'], [1, '#a31919']]) +
    rg('gBlk', [[0, '#73767e'], [.6, '#26282b'], [1, '#0c0d0f']]) +
    lg('gChoc', [[0, '#9a6136'], [1, '#5e3317']], 1, 1) +
    lg('gChocTop', [[0, '#b37645'], [1, '#86512a']], 1, 1) +
    rg('gBlue', [[0, '#a9c8ff'], [.5, '#3f7fe6'], [1, '#143f99']]) +
    lg('gTray', [[0, '#ffffff'], [1, '#dce9fb']]) +
    rg('gPink', [[0, '#ffb3d3'], [.55, '#ec5f9c'], [1, '#b42f6c']], .4, .3) +
    lg('gGlass', [[0, '#e6f7ff'], [1, '#9fd3ea']]) +
    lg('gTire', [[0, '#5a6069'], [1, '#1b1e23']], 1, 0);
  function addDefs() {
    const d = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    d.setAttribute('width', '0'); d.setAttribute('height', '0'); d.setAttribute('aria-hidden', 'true');
    d.style.position = 'absolute';
    d.innerHTML = '<defs>' + DEFS + '</defs>';
    document.body.appendChild(d);
  }
  if (document.body) addDefs(); else document.addEventListener('DOMContentLoaded', addDefs);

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
      '<ellipse cx="50" cy="93" rx="30" ry="4" fill="rgba(0,0,0,.12)"/>' +
      [[22, 29], [78, 29], [22, 73], [78, 73]].map(([x, y]) => '<rect x="' + (x - 8) + '" y="' + (y - 13) + '" width="16" height="26" rx="6" fill="url(#gTire)"/>' +
        '<rect x="' + (x - 3) + '" y="' + (y - 9) + '" width="6" height="18" rx="3" fill="#8d939c"/>').join('') +
      '<rect x="25" y="7" width="50" height="87" rx="20" fill="url(#gPink)"/>' +
      '<rect x="31" y="23" width="38" height="17" rx="7" fill="url(#gGlass)"/>' +
      '<rect x="32" y="43" width="36" height="23" rx="6" fill="#d0447f"/>' +
      '<rect x="33" y="69" width="34" height="11" rx="5" fill="url(#gGlass)"/>' +
      '<circle cx="34" cy="12.5" r="3.2" fill="#fff6b0"/><circle cx="66" cy="12.5" r="3.2" fill="#fff6b0"/>' +
      '<path d="M31 14 Q50 8 69 14" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    5: // estrella de mar amarilla: 5 brazos
      '<ellipse cx="50" cy="92" rx="30" ry="4" fill="rgba(0,0,0,.12)"/>' +
      '<path d="' + starPath(50, 52, 43, 17) + '" fill="url(#gYel)" stroke="#eab000" stroke-width="9" stroke-linejoin="round"/>' +
      '<path d="' + starPath(50, 52, 43, 17) + '" fill="url(#gYel)"/>' +
      [0, 1, 2, 3, 4].map((i) => [13, 22, 31].map((r, j) => {
        const a = (-90 + 72 * i) * Math.PI / 180;
        return '<circle cx="' + (50 + r * Math.cos(a)).toFixed(1) + '" cy="' + (52 + r * Math.sin(a)).toFixed(1) + '" r="' + (3.4 - j * 0.7) + '" fill="#fff7c2"/>';
      }).join('')).join('') +
      '<circle cx="45.5" cy="50" r="2.4" fill="#5a3b00"/><circle cx="54.5" cy="50" r="2.4" fill="#5a3b00"/>' +
      '<path d="M46 56 Q50 59.5 54 56" stroke="#5a3b00" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    6: // vaina abierta con 6 guisantes
      '<ellipse cx="50" cy="90" rx="38" ry="4.5" fill="rgba(0,0,0,.12)"/>' +
      '<path d="M4 58 C16 18 78 10 97 34 C92 76 34 94 4 58Z" fill="url(#gPod)"/>' +
      '<path d="M11 56 C26 28 74 22 90 36 C84 66 38 78 11 56Z" fill="url(#gPodIn)"/>' +
      [[18.5, 55], [31.5, 51], [44.5, 47.8], [57.5, 45.4], [70.5, 43.6], [83.5, 42]].map(([x, y]) =>
        '<circle cx="' + x + '" cy="' + y + '" r="6" fill="url(#gPea)" stroke="#145a2a" stroke-width="1.1"/><ellipse cx="' + (x - 2) + '" cy="' + (y - 2.4) + '" rx="2" ry="1.3" fill="#fff" opacity=".75"/>').join('') +
      '<path d="M10 64 C34 84 74 76 92 46" stroke="#7fd08c" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M4 58 C-1 48 2 38 10 33" stroke="#1b6b34" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M7 54 Q0 42 9 32 Q13 44 7 54Z" fill="#2e9a4f"/>',
    7: // mariquita de 7 puntos negros
      '<ellipse cx="50" cy="94" rx="30" ry="4" fill="rgba(0,0,0,.12)"/>' +
      '<g stroke="#26282b" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M45 16 Q40 7 33 8"/><path d="M55 16 Q60 7 67 8"/></g>' +
      '<circle cx="33" cy="8" r="2.4" fill="#26282b"/><circle cx="67" cy="8" r="2.4" fill="#26282b"/>' +
      '<circle cx="50" cy="26" r="14" fill="url(#gBlk)"/><circle cx="44.5" cy="22" r="3.6" fill="#fff"/><circle cx="55.5" cy="22" r="3.6" fill="#fff"/>' +
      '<circle cx="45" cy="22.6" r="1.6" fill="#111"/><circle cx="56" cy="22.6" r="1.6" fill="#111"/>' +
      '<circle cx="50" cy="60" r="33" fill="url(#gRed)"/>' +
      '<path d="M50 27 V93" stroke="#26282b" stroke-width="2.4"/>' +
      [[50, 41], [32, 52], [68, 52], [27, 70], [73, 70], [39, 84], [61, 84]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="6.6" fill="url(#gBlk)"/>' +
        '<circle cx="' + (x - 2.2) + '" cy="' + (y - 2.2) + '" r="1.5" fill="#fff" opacity=".55"/>').join('') +
      '<ellipse cx="36" cy="38" rx="8" ry="4" fill="#fff" opacity=".35" transform="rotate(-35 36 38)"/>',
    8: // tableta de chocolate de 8 onzas (2 × 4)
      '<ellipse cx="50" cy="86" rx="40" ry="4.5" fill="rgba(0,0,0,.12)"/>' +
      '<rect x="7" y="22" width="86" height="60" rx="7" fill="#4e2a12"/>' +
      '<rect x="7" y="20" width="86" height="58" rx="7" fill="url(#gChoc)"/>' +
      [0, 1].map((r) => [0, 1, 2, 3].map((c) => {
        const x = 12 + c * 19.5, y = 25 + r * 25.5;
        return '<rect x="' + x + '" y="' + y + '" width="17" height="22.5" rx="2.6" fill="#5c3216"/>' +
          '<rect x="' + (x + 2.2) + '" y="' + (y + 2.2) + '" width="12.6" height="18" rx="2" fill="url(#gChocTop)"/>' +
          '<path d="M' + (x + 3.4) + ' ' + (y + 4.4) + ' h9" stroke="#d6a070" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>';
      }).join('')).join(''),
    9: // bandeja con 9 arándanos (3 × 3)
      '<ellipse cx="50" cy="94" rx="40" ry="4" fill="rgba(0,0,0,.12)"/>' +
      '<rect x="6" y="6" width="88" height="86" rx="14" fill="url(#gTray)" stroke="#a9c7ee" stroke-width="2"/>' +
      [22, 50, 78].map((y) => [22, 50, 78].map((x) =>
        '<circle cx="' + x + '" cy="' + (y + 1.5) + '" r="12.5" fill="#d3e3f8"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="10.8" fill="url(#gBlue)"/>' +
        '<path d="' + starPath(x, y - 3, 3.4, 1.4) + '" fill="#163a80"/>' +
        '<ellipse cx="' + (x - 4.2) + '" cy="' + (y + 1) + '" rx="2.2" ry="3.2" fill="#fff" opacity=".45" transform="rotate(25 ' + (x - 4.2) + ' ' + (y + 1) + ')"/>').join('')).join(''),
    10: // 10 monedas en una caja (5 + 5)
      '<rect x="4" y="24" width="92" height="54" rx="9" fill="#b85400"/><rect x="4" y="24" width="92" height="50" rx="9" fill="#f57c00"/><rect x="9" y="29" width="82" height="40" rx="6" fill="#8f4300"/><circle cx="17.0" cy="40.5" r="7" fill="#c98a00"/><circle cx="17.0" cy="39" r="7" fill="#ffc928"/><circle cx="17.0" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="14.4" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="33.5" cy="40.5" r="7" fill="#c98a00"/><circle cx="33.5" cy="39" r="7" fill="#ffc928"/><circle cx="33.5" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="30.9" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="50.0" cy="40.5" r="7" fill="#c98a00"/><circle cx="50.0" cy="39" r="7" fill="#ffc928"/><circle cx="50.0" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="47.4" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="66.5" cy="40.5" r="7" fill="#c98a00"/><circle cx="66.5" cy="39" r="7" fill="#ffc928"/><circle cx="66.5" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="63.9" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="83.0" cy="40.5" r="7" fill="#c98a00"/><circle cx="83.0" cy="39" r="7" fill="#ffc928"/><circle cx="83.0" cy="39" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="80.4" cy="36" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="17.0" cy="59.5" r="7" fill="#c98a00"/><circle cx="17.0" cy="58" r="7" fill="#ffc928"/><circle cx="17.0" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="14.4" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="33.5" cy="59.5" r="7" fill="#c98a00"/><circle cx="33.5" cy="58" r="7" fill="#ffc928"/><circle cx="33.5" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="30.9" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="50.0" cy="59.5" r="7" fill="#c98a00"/><circle cx="50.0" cy="58" r="7" fill="#ffc928"/><circle cx="50.0" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="47.4" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="66.5" cy="59.5" r="7" fill="#c98a00"/><circle cx="66.5" cy="58" r="7" fill="#ffc928"/><circle cx="66.5" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="63.9" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/><circle cx="83.0" cy="59.5" r="7" fill="#c98a00"/><circle cx="83.0" cy="58" r="7" fill="#ffc928"/><circle cx="83.0" cy="58" r="4.7" fill="none" stroke="#e8a500" stroke-width="1.6"/><ellipse cx="80.4" cy="55" rx="2.4" ry="1.4" fill="#fff3b8"/>',
  };

  function el(markup, cls) {
    const span = document.createElement('span');
    span.className = 'art ' + (cls || '');
    span.innerHTML = markup;
    return span;
  }

  /* ---------- imágenes 3D (Microsoft Fluent Emoji, licencia MIT; ver img/) ---------- */
  const THEME_IMG = { 1: 'coconut', 2: 'bicycle', 3: 'shamrock', 4: 'automobile', 
    10: 'money_bag' };
  // Tono de la regleta para las imágenes 3D que no lo tienen.
  const TINT = { 4: 'tint-pink' };
  // Tablas en las que la imagen 3D muestra exactamente el número a contar.
  const COUNT_3D = { 1: true, 2: true, 3: true };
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
    1: [['sailboat', 70, 30, 38], ['coconut', 40, 22, 38], ['spiral_shell', 77, 21, 18]],
    2: [['deciduous_tree', 24, 30, 40], ['rose', 84, 25, 16], ['bicycle', 57, 22, 48], ['rose', 12, 22, 12]],
    3: [['seedling', 20, 29, 20], ['shamrock', 50, 27, 42], ['bug', 78, 22, 24]],
    4: [['vertical_traffic_light', 18, 31, 20], ['automobile', 52, 21, 50, 'tint-pink'], ['fuel_pump', 84, 27, 18, 'tint-pink']],
    5: [['umbrella_on_ground', 26, 26, 36], ['obj5', 57, 21, 36], ['bucket', 84, 24, 18, 'tint-yellow']],
    6: [['broccoli', 21, 28, 26], ['obj6', 55, 22, 50], ['cucumber', 85, 24, 18]],
    7: [['blossom', 21, 28, 22], ['obj7', 53, 20, 40], ['leafy_green', 82, 24, 24]],
    8: [['hot_beverage', 22, 28, 26], ['obj8', 56, 22, 44], ['cookie', 85, 24, 18]],
    9: [['leafy_green', 20, 28, 22], ['obj9', 52, 21, 38], ['blueberries', 82, 23, 22, 'tint-blue']],
    10: [['money_bag', 26, 28, 30], ['obj10', 57, 20, 46], ['gem_stone', 87, 25, 14]],
  };
  // Suelo de cada isla: [arriba, lado, brillo, detalle]
  const tufts = (c) => [[22, 72], [70, 68], [52, 79], [33, 66]].map(([x, y]) =>
    '<path d="M' + x + ' ' + y + ' l-2 -4 M' + x + ' ' + y + ' l0 -5 M' + x + ' ' + y + ' l2 -4" stroke="' + c + '" stroke-width="1.3" stroke-linecap="round"/>').join('');
  const GROUND = {
    1: ['#fbfaf5', '#dcd5c5', '#ffffff', ''],
    2: ['#cfe8a8', '#8fbf5a', '#e8f6d2', '<path d="M12 78 Q50 63 88 78 L85 82 Q50 68 15 82Z" fill="#e2574c"/>' +
      '<path d="M16 79.3 Q50 65.3 84 79.3" stroke="#fff" stroke-width="1.1" stroke-dasharray="3.5 3" fill="none"/>'],
    3: ['#c2e58e', '#7cb342', '#e2f5c4', tufts('#6aa33a')],
    4: ['#fbe0ec', '#e597bb', '#fff3f8', '<path d="M12 78 Q50 63 88 78 L85 82 Q50 68 15 82Z" fill="#6b6f76"/>' +
      '<path d="M16 79.3 Q50 65.3 84 79.3" stroke="#fff" stroke-width="1.1" stroke-dasharray="3.5 3" fill="none"/>'],
    5: ['#ffe680', '#ecbf2f', '#fff6c4', ''],
    6: ['#4fae6b', '#1e7d3c', '#82d29b', tufts('#1b6b34')],
    7: ['#55595f', '#26282b', '#7b8088', tufts('#6abf69')],
    8: ['#c08a5a', '#6e4220', '#dcae80', '<circle cx="28" cy="74" r="1.6" fill="#ff7aa8"/><circle cx="70" cy="70" r="1.4" fill="#7ad0ff"/><circle cx="40" cy="80" r="1.5" fill="#ffe066"/><circle cx="64" cy="79" r="1.4" fill="#ff7aa8"/>'],
    9: ['#d6eaff', '#7fb2ec', '#f2f8ff', ''],
    10: ['#ffd194', '#f08a1c', '#ffe9c9', ''],
  };
  const islandBase = (n) => {
    const [top, side, hi, extra] = GROUND[n];
    return svg('0 0 100 100',
      '<ellipse cx="50" cy="79" rx="47" ry="15" fill="#ffffff" opacity=".35"/>' +
      '<ellipse cx="50" cy="76" rx="42" ry="13" fill="' + side + '"/>' +
      '<ellipse cx="50" cy="73" rx="40" ry="11.5" fill="' + top + '"/>' +
      '<ellipse cx="40" cy="70" rx="15" ry="3.2" fill="' + hi + '" opacity=".8"/>' + extra, 'island-base');
  };


  // Islas y objetos ilustrados (imágenes propias del juego). Si una tabla aún no tiene, se usa el dibujo anterior.
  const ISLE_IMG = { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true };
  const COUNT_IMG = { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true };
  // Objetos alargados: se muestran en tarjetas más anchas para que se cuenten bien.
  const WIDE = { 4: true, 6: true, 8: true, 10: true };

  function island(n) {
    const wrap = document.createElement('span');
    wrap.className = 'island-art';
    if (ISLE_IMG[n]) { wrap.classList.add('isle'); wrap.appendChild(img('isle_' + n, 'isle-img')); return wrap; }
    wrap.innerHTML = islandBase(n);
    ISLANDS[n].forEach(([name, x, b, w, extra]) => {
      const piece = name.startsWith('obj') ? el(svg('0 0 100 100', OBJ[name.slice(3)]), 'piece ' + (extra || ''))
        : img(name, 'piece ' + (extra || ''));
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
    obj: (n, cls) => (COUNT_IMG[n] ? img('count_' + n, 'obj ' + (WIDE[n] ? 'wide ' : '') + (cls || '')) : COUNT_3D[n] ? img(THEME_IMG[n], 'obj ' + (cls || '')) : el(svg('0 0 100 100', OBJ[n]), 'obj ' + (cls || ''))),
    // Imagen representativa de la tabla (mapa, cromos, cabeceras).
    theme: (n, cls) => (COUNT_IMG[n] ? img('count_' + n, 'theme ' + (cls || '')) : THEME_IMG[n] ? img(THEME_IMG[n], 'theme ' + (TINT[n] || '') + ' ' + (cls || ''))
      : el(svg('0 0 100 100', OBJ[n]), 'theme ' + (cls || ''))),
    // Mascotas con varias posturas: talk, point, party, think (y calm la tortuga).
    parrot: (cls, pose) => img('parrot_' + (pose || 'talk'), 'mascot-img ' + (cls || '')),
    turtle: (cls, pose) => img('turtle_' + (pose || 'talk'), 'mascot-img ' + (cls || '')),
    icon: (name, cls) => img(ICON_IMG[name] || name, 'icon ' + (cls || '')),
    avatar: (emoji, cls) => (AVATAR_IMG[emoji] ? img(AVATAR_IMG[emoji], 'avatar-img ' + (cls || '')) : document.createTextNode(emoji)),
  };
})();
