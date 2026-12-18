/* Viaje por las tablas: lógica principal */
(function () {
  const app = document.getElementById('app');
  const overlay = document.getElementById('overlay');

  const A = window.ART;
  // Colores de la tabla (regletas Cuisenaire) como variables CSS.
  const icStyle = (n) => {
    const th = window.THEMES[n];
    return { '--ic': th.color, '--ic-ink': th.ink, '--ic-on': th.on };
  };

  /* ---------- utilidades ---------- */
  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'style' && typeof v === 'object') {
          for (const sk in v) {
            if (sk.startsWith('--')) el.style.setProperty(sk, v[sk]);
            else el.style[sk] = v[sk];
          }
        }
        else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    children.flat(Infinity).forEach((c) => {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(c) : c);
    });
    return el;
  }
  const shuffle = (a) => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const fmtTime = (ms) => {
    const s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };
  const profile = () => window.Store.current();

  let cleanupFns = [];
  let keyHandler = null;
  function cleanup() {
    cleanupFns.forEach((f) => f());
    cleanupFns = [];
    keyHandler = null;
    window.Voice.stop();
  }
  document.addEventListener('keydown', (e) => { if (keyHandler && !overlay.classList.contains('open')) keyHandler(e); });

  function screen(...children) {
    cleanup();
    closeOverlay();
    document.querySelectorAll('.confetti').forEach((c) => c.remove());
    app.replaceChildren(...children);
    app.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function applySettings() {
    const p = profile();
    const s = p ? p.settings : {};
    window.setLang(s.lang || window.Store.data.lang || 'es');
    document.body.classList.toggle('dyslexia', false);
    document.body.classList.toggle('calm', !!s.calm);
    document.body.classList.toggle('easy', false);
  }
  const isCalm = () => document.body.classList.contains('calm');

  /* ---------- mascotas ---------- */
  function mascot(kind, text, opts) {
    const pose = opts && opts.pose;
    const icon = kind === 'turtle' ? window.ART.turtle(null, pose) : window.ART.parrot(null, pose);
    const el = h('div', { class: 'mascot mascot-' + kind + (opts && opts.small ? ' small' : '') + (opts && opts.cls ? ' ' + opts.cls : '') },
      h('div', { class: 'mascot-icon', 'aria-hidden': 'true' }, icon),
      text ? h('div', { class: 'bubble' }, text) : null);
    el.addEventListener('click', () => text && window.Voice.say(text));
    return el;
  }

  /* ---------- superposiciones ---------- */
  function openOverlay(content, cls, style) {
    overlay.replaceChildren(h('div', { class: 'modal ' + (cls || ''), style }, content));
    overlay.classList.add('open');
  }
  function closeOverlay() {
    overlay.classList.remove('open');
    overlay.replaceChildren();
  }
  overlay.addEventListener('click', (e) => { if (e.target === overlay && !overlay.dataset.locked) closeOverlay(); });

  function toast(icon, title, sub) {
    const el = h('div', { class: 'toast' }, h('div', { class: 'toast-icon' }, icon),
      h('div', null, h('div', { class: 'toast-title' }, title), sub ? h('div', { class: 'toast-sub' }, sub) : null));
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('show'), 30);
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 500); }, 3200);
  }

  function confetti() {
    if (isCalm()) return;
    const colors = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#c77dff', '#ff9f43'];
    const box = h('div', { class: 'confetti' });
    for (let i = 0; i < 90; i++) {
      box.appendChild(h('i', { style: {
        left: Math.random() * 100 + '%',
        background: colors[i % colors.length],
        animationDelay: Math.random() * 0.8 + 's',
        animationDuration: 2 + Math.random() * 1.5 + 's',
        transform: 'rotate(' + Math.random() * 360 + 'deg)',
      } }));
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4000);
  }

  /* ---------- dibujo de apoyo ---------- */
  // n × k = k objetos; cada objeto tiene n partes que se cuentan.
  function drawVisual(n, k, opts) {
    const size = k <= 2 ? 'l' : k <= 5 ? 'm' : 's';
    const wrap = h('div', { class: 'visual size-' + size + (opts && opts.mini ? ' mini' : ''), 'aria-hidden': 'true' });
    const animate = !(opts && opts.static) && !isCalm();
    // Cuantos más grupos, más deprisa aparecen (k=1: 380 ms … k=10: 110 ms).
    const step = Math.round(Math.max(110, 380 - (k - 1) * 30));
    for (let g = 0; g < k; g++) {
      const group = h('div', { class: 'group' + (animate ? ' hidden' : '') }, window.ART.obj(n));
      wrap.appendChild(group);
      if (animate) {
        const id = setTimeout(() => { group.classList.remove('hidden'); window.Sound.pop(); }, 120 + g * step);
        cleanupFns.push(() => clearTimeout(id));
      }
    }
    return wrap;
  }

  // Si el dibujo no cabe con el teclado a la vista, se reduce lo justo (pantallas bajas).
  function fitVisual() {
    const v = document.querySelector('.visual-slot .visual');
    if (!v) return;
    v.style.zoom = ''; v.style.flexWrap = ''; v.style.maxWidth = '';
    let z = 1;
    // En pantallas anchas, con muchos grupos, mejor una sola fila (algo más pequeña) que dos filas que luego
    // hay que encoger muchísimo para que quepa el teclado.
    const slot = v.parentElement;
    if (window.innerWidth >= 760 && v.children.length > 3 && slot) {
      v.style.flexWrap = 'nowrap'; v.style.maxWidth = 'none';
      const zw = (slot.clientWidth - 8) / v.scrollWidth;
      if (zw >= 0.55) { z = Math.min(1, zw); if (z < 1) v.style.zoom = z.toFixed(3); }
      else { v.style.flexWrap = ''; v.style.maxWidth = ''; }
    }
    const scr = v.closest('.screen');
    // offsetHeight ignora transformaciones (animaciones), así no se encoge por un rebote pasajero.
    const over = (scr ? scr.offsetHeight : document.documentElement.scrollHeight) - window.innerHeight;
    if (over <= 0) return;
    const hgt = v.getBoundingClientRect().height;
    if (hgt > 0) v.style.zoom = Math.max(0.45, z * (hgt - over - 6) / hgt).toFixed(3);
  }
  window.addEventListener('resize', () => fitVisual());

  // Botón recomendado: se marca y "respira" para guiar al alumno.
  const REC = ' rec';

  /* ---------- perfiles ---------- */
  function showProfiles() {
    const d = window.Store.data;
    applySettingsFor(null);
    const list = h('div', { class: 'profiles' },
      d.profiles.map((p) => h('button', { class: 'profile-btn', onclick: () => {
        window.Sound.unlock(); window.Sound.tap(); window.Store.select(p.id); showMap();
      } }, h('span', { class: 'avatar av-medal', style: '--mc:' + medalColor(p) }, A.avatar(p.avatar)), h('span', { class: 'pname' }, p.name), islandsBadge(p))),
      h('button', { class: 'profile-btn new', onclick: showNewProfile },
        h('span', { class: 'avatar plus' }, '+'), h('span', { class: 'pname' }, t('newPlayer'))));
    screen(h('div', { class: 'screen screen-profiles' },
      h('h1', { class: 'logo', 'aria-label': t('gameName') }, A.img('logo_x', 'logo-icon'),
        // Rótulo propio: capa de contorno y sombra detrás, letras con relleno delante.
        h('span', { class: 'logo-txt lt-w', 'aria-hidden': 'true' }, h('span', { class: 'lt-bk' }, t('gameName')), h('span', { class: 'lt-fg' }, t('gameName')), h('span', { class: 'lt-hl' }, t('gameName')))),
      mascot('parrot', t('who')),
      list,
      window.Clase ? h('button', { class: 'class-mode-btn', onclick: () => window.Clase.open() }, '🏫 ', h('span', null, t('classMode'))) : null,
      langPicker(window.Store.data.lang || 'es', (code) => {
        // El idioma del menú principal manda en todo: también en los perfiles ya creados.
        window.Store.data.lang = code;
        window.Store.data.profiles.forEach((pr) => { if (pr.settings && pr.settings.lang !== code) { pr.settings.lang = code; delete pr.settings.voiceName; } });
        window.Store.save(); showProfiles();
      }, 'lang-home'),
      h('button', { class: 'teacher-btn', title: t('teacher'), 'aria-label': t('teacher'), onclick: () => window.Teacher.open() }, A.img('locked'))));
  }

  // Botón «Idioma» con bandera; al pulsarlo despliega la lista de lenguas con sus banderas.
  function langPicker(current, onPick, cls) {
    const cur = window.LANGS.find((l) => l.code === current) || window.LANGS[0];
    const list = h('div', { class: 'lang-list', role: 'listbox', hidden: true },
      window.LANGS.map((l) => h('button', { class: 'lang-btn' + (l.code === current ? ' on' : ''), lang: l.code, role: 'option',
        'aria-selected': l.code === current ? 'true' : 'false',
        onclick: () => { window.Sound.tap(); onPick(l.code); } }, A.flag(l.code), h('span', null, l.name))));
    const toggle = h('button', { class: 'lang-toggle', 'aria-expanded': 'false', onclick: () => {
      window.Sound.tap();
      list.hidden = !list.hidden;
      toggle.setAttribute('aria-expanded', String(!list.hidden));
      wrap.classList.toggle('open', !list.hidden);
    } }, A.flag(cur.code), h('span', { class: 'lang-label' }, t('language')), h('span', { class: 'caret' }, '▾'));
    const wrap = h('div', { class: 'lang-menu ' + (cls || '') }, toggle, list);
    return wrap;
  }

  function applySettingsFor(p) {
    window.setLang((p && p.settings.lang) || window.Store.data.lang || 'es');
    document.body.classList.toggle('dyslexia', false);
    document.body.classList.toggle('calm', !!(p && p.settings.calm));
    document.body.classList.toggle('easy', false);
  }
  // Aro de la medalla del avatar: color de la isla más avanzada del jugador.
  function medalColor(p) {
    let top = 0;
    range(1, 10).forEach((n) => { if ([1, 2, 3].some((l) => p.progress[n].levels[l].passed)) top = n; });
    if (!top) return '#f2b45a';
    return top === 1 ? '#c8b27a' : window.THEMES[top].color;
  }
  function islandsBadge(p) {
    const c = range(1, 10).filter((n) => p.progress[n].conquered).length;
    return h('span', { class: 'pbadge' }, A.img('desert_island', 'tiny'), c + '/10');
  }

  // fixedName: nombre ya elegido en el modo clase (de la lista del profe).
  function showNewProfile(e, fixedName) {
    const starters = window.AVATARS.slice(0, window.STARTER_AVATARS);
    let avatar = starters[Math.floor(Math.random() * starters.length)];
    const input = h('input', { class: 'name-input', maxlength: 20, placeholder: t('yourName'), autocomplete: 'off' });
    if (fixedName) { input.value = fixedName; input.readOnly = true; }
    const grid = h('div', { class: 'avatar-grid' });
    function paint() {
      grid.replaceChildren(...starters.map((a) => h('button', {
        class: 'avatar-opt' + (a === avatar ? ' sel' : ''), onclick: () => { avatar = a; window.Sound.tap(); paint(); },
      }, A.avatar(a))));
    }
    paint();
    const create = () => {
      const name = input.value.trim();
      if (!name) { input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 500); input.focus(); return; }
      window.Sound.unlock();
      const np = window.Store.newProfile(name, avatar);
      if (fixedName && window.Clase) window.Clase.linkNew(np);
      showMap();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') create(); });
    openOverlay([
      h('div', { class: 'modal-title' }, t('chooseAvatar')),
      grid, input,
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', onclick: closeOverlay }, '✖'),
        h('button', { class: 'btn primary', onclick: create }, '✔')),
    ]);
    if (!fixedName) setTimeout(() => input.focus(), 50);
  }

  /* ---------- mapa ---------- */
  function topBar(backFn) {
    const p = profile();
    return h('header', { class: 'topbar' },
      backFn ? h('button', { class: 'icon-btn', 'aria-label': t('back'), onclick: backFn }, A.img('left_arrow')) :
        // Tocar tu avatar abre tu colección de personajes (y desde ahí, cambiar de jugador).
        h('button', { class: 'who', onclick: () => { window.Sound.tap(); showAvatarPicker(); }, title: t('changeAvatar'), 'aria-label': t('changeAvatar') },
          h('span', { class: 'avatar-sm av-medal', style: '--mc:' + medalColor(p) }, A.avatar(p.avatar)),
          h('span', { class: 'who-name' }, p.name)),
      h('div', { class: 'spacer' }),
      h('button', { class: 'icon-btn', title: t('tables'), 'aria-label': t('tables'), onclick: () => { window.Sound.tap(); showTables(); } }, A.img('input_numbers')),
      h('button', { class: 'icon-btn medal-btn' + (unseenCount(p) ? ' has-new' : ''), title: t('medals'), 'aria-label': t('medals'), onclick: showMedals }, A.img('sports_medal')),
      h('button', { class: 'icon-btn album-btn' + (p.newCards ? ' has-new' : ''), title: t('album'), 'aria-label': t('album'), onclick: showAlbum }, A.img('flower_playing_cards')),
      h('button', { class: 'icon-btn', title: t('settings'), 'aria-label': t('settings'), onclick: showSettings }, A.img('gear')));
  }

  function showMap() {
    const p = profile();
    if (!p) return showProfiles();
    applySettings();
    ensureAvatars(p);
    const conquered = range(1, 10).filter((n) => p.progress[n].conquered).length;
    const recIsland = recommendedIsland(p);
    const hard = hardPairs(p);
    const islands = range(1, 10).map((n) => {
      const pr = p.progress[n];
      const th = window.THEMES[n];
      const pips = [1, 2, 3].map((l) => h('i', { class: 'pip m' + l + (pr.levels[l].passed ? ' on' : '') }));
      return h('button', {
        class: 'island' + (pr.conquered ? ' conquered' : '') + (pr.visited ? ' visited' : '') + (n === recIsland ? REC : ''),
        style: icStyle(n),
        'aria-label': t('tableOf', { n }),
        onclick: () => { window.Sound.tap(); showIsland(n, true); },
      },
      h('div', { class: 'island-shape' },
        A.island(n),
        pr.conquered ? playerFlag(p, n) : null),
      h('div', { class: 'island-num' }, '×' + n),
      h('div', { class: 'pips' }, pips));
    });
    screen(h('div', { class: 'screen screen-map' },
      topBar(),
      h('div', { class: 'map-progress' },
        A.img('desert_island', 'mp-icon'),
        h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: { width: conquered * 10 + '%' } })),
        h('b', null, conquered + '/10'),
        p.chests > 0 ? h('button', { class: 'chest-btn' + REC, 'aria-label': t('chestTitle'), onclick: () => showChest(showMap) },
          A.chest('chest-mini'), h('span', { class: 'chest-count' }, p.chests)) : null),
      h('div', { class: 'sea' },
        A.img('sun', 'deco deco-sun'), A.img('cloud', 'deco deco-cloud1'), A.img('cloud', 'deco deco-cloud2'),
        h('div', { class: 'islands' }, islands)),
      chaosMapBtn(p),
      hard.length >= 3 && turtleDue(p) ? h('button', { class: 'hard-btn', onclick: () => { window.Sound.tap(); startHard(); } },
        A.turtle('hard-turtle', 'calm'),
        h('span', { class: 'hard-txt' }, h('b', null, t('hardTitle')), h('small', { class: 'lbl' }, t('hardInfo'))),
        h('span', { class: 'hard-count' }, hard.length)) : null,
      p.task ? mascot('parrot', t('taskFrom') + ' ×' + p.task.n + ' · ' + t('level' + p.task.l), { small: true, pose: 'point', cls: 'map-parrot' })
        : mascot('parrot', t('parrotHello', { name: p.name }), { small: true, pose: 'point', cls: 'map-parrot' })));
    if (chaosOpen(p) && !chaosData(p, 'h').intro) { const id = setTimeout(showChaosIntro, 700); cleanupFns.push(() => clearTimeout(id)); }
    else if (crystalOpen(p) && !chaosData(p, 'c').intro) { const id = setTimeout(showCrystalIntro, 700); cleanupFns.push(() => clearTimeout(id)); }
    else maybeTurtle(p);
  }

  /* ---------- isla ---------- */
  function levelIcon(l, n, cls) {
    return A.img('medal3d_' + ['', 'bronze', 'silver', 'gold'][l], cls);
  }
  function recommendedIsland(p) {
    if (p.task) return p.task.n;
    const open = range(1, 10).filter((n) => !p.progress[n].conquered);
    if (!open.length) return null;
    const started = open.find((n) => [1, 2, 3].some((l) => p.progress[n].levels[l].passed));
    return started || open[0];
  }
  function playLevel(n, l) {
    if (l === 3) showFinalIntro(n); else startRound(n, l);
  }
  function starsRow(n, max) {
    return h('div', { class: 'stars' }, [1, 2, 3].map((i) => h('span', { class: 'star' + (i <= n ? ' on' : '') }, A.img('star'))));
  }
  function recommendedLevel(pr) {
    for (const l of [1, 2, 3]) if (!pr.levels[l].passed) return l;
    return null;
  }

  // Bandera de isla conquistada, con el personaje del jugador.
  // Cada isla clava su bandera con una inclinación algo distinta.
  const FLAG_TILT = [0, -7, 5, -3, 8, -5, 3, -9, 6, -2, 4];
  // Punto de tierra libre de cada isla donde se clava el palo (en % del dibujo de la isla: x, y).
  const FLAG_SPOT = [null, [83, 46], [84, 50], [82, 48], [81, 52], [83, 46], [80, 68], [87, 48], [85, 58], [83, 62], [85, 62]];
  // Alto de cada dibujo de isla (todos miden 520 de ancho).
  const ISLE_H = [0, 322, 381, 372, 317, 337, 322, 317, 345, 344, 332];
  function playerFlag(p, n) {
    // Bandera clavada en la tierra, a un lado, para no tapar la isla; en el círculo, el personaje del jugador.
    // El dibujo de la isla ocupa 128% de ancho desde -14% y se apoya abajo, en el 106% de alto ('contain', 'bottom').
    const [fx, fy] = FLAG_SPOT[n] || [80, 60];
    const ch = 128 * ISLE_H[n] / 520, y0 = 106 - ch;
    const left = -14 + fx * 1.28, top = y0 + fy * ch / 100;
    return h('span', { class: 'pflag2', 'aria-hidden': 'true',
      style: { '--tilt': (FLAG_TILT[n] || 0) + 'deg', '--fx': left.toFixed(1) + '%', '--fb': (100 - top).toFixed(1) + '%' } },
      h('span', { class: 'pflag2-in' },
        A.img('flag_' + n, 'pflag2-img'),
        h('span', { class: 'pflag2-av' }, A.avatar(p.avatar))));
  }

  // Islas con dibujo grande: dónde cae cada nivel sobre el camino (x, y en % del dibujo, de 3:4).
  const BIG_ISLE = {
    // [x, y, lado de la información] en % de la imagen: r, l, b (abajo)… para no tapar la meta ni lo importante.
    1: [[48, 70, 'r'], [60, 44, 'r'], [45, 26, 'l']],
    2: [[44, 72, 'r'], [40, 47, 'r'], [50, 27, 'r']],
    3: [[55, 73, 'r'], [40, 50, 'r'], [55, 32, 'r']],
    4: [[45, 73, 'l'], [62, 50, 'l'], [56, 31, 'r']],
    5: [[32, 72, 'b'], [55, 53, 'r'], [50, 33, 'r']],
    6: [[60, 79, 'l'], [52, 57, 'l'], [44, 38, 'r']],
    7: [[42, 78, 'r'], [56, 56, 'r'], [50, 36, 'r']],
    8: [[40, 77, 'r'], [60, 54, 'r'], [64, 31, 'r']],
    9: [[45, 76, 'r'], [32, 52, 'r'], [42, 32, 'l']],
    10: [[62, 78, 'r'], [35, 52, 'r'], [58, 33, 'r']],
  };
  function showIsland(n, fromMap) {
    const p = profile();
    const pr = p.progress[n];
    const th = window.THEMES[n];
    if (!pr.visited) { pr.visited = true; window.Store.save(); showMedalToasts(checkMedals()); }
    const rec = p.task && p.task.n === n ? p.task.l : recommendedLevel(pr);
    if (BIG_ISLE[n]) return showBigIsland(n, rec, fromMap);
    const cards = [1, 2, 3].map((l) => {
      const lv = pr.levels[l];
      return h('button', {
        class: 'level-card' + (lv.passed ? ' passed' : '') + (l === rec ? REC : '') + (l === 3 ? ' final' : '') + ' lv-' + METALS[l],
        onclick: () => {
          window.Sound.tap();
          if (rec !== null && l > rec && !(p.task && p.task.n === n)) warnSkip(n, l, rec); else playLevel(n, l);
        },
      },
      h('div', { class: 'level-num' }, l),
      h('div', { class: 'lvl-preview' }, levelIcon(l, n)),
      h('div', { class: 'level-title' },
        h('div', { class: 'level-name' }, t('level' + l)),
        h('div', { class: 'level-diff' }, t('diff' + l))),
      l === 3 ? h('div', { class: 'time-chip' }, window.ART.icon('clock'), window.Store.finalTime(p) + ' s') : null,
      starsRow(lv.stars || 0),
      lv.bestTime ? h('div', { class: 'best' }, A.img('trophy', 'best-icon'), h('span', { class: 'best-lbl' }, t('record')), h('b', null, fmtTime(lv.bestTime))) : h('div', { class: 'best' }, ' '));
    });
    screen(h('div', { class: 'screen screen-island', style: icStyle(n) },
      topBar(showMap),
      h('div', { class: 'island-head' },
        h('div', { class: 'big-icon' }, A.theme(n)),
        h('div', { class: 'island-title' }, '×' + n),
        h('div', { class: 'island-sub' }, t('th_' + n)),
        tableBtn(n)),
      h('div', { class: 'levels' }, cards),
      mascot('parrot', pr.conquered ? t('conquered') : t('parrotIsland', { n }), { small: true, pose: pr.conquered ? 'party' : 'point' })));
  }

  // La isla en grande: un camino con los tres niveles (bronce abajo, plata en medio, oro en la cima)
  // y el personaje del jugador en el que le toca; cuando avanza, camina hasta la parada nueva.
  function showBigIsland(n, rec, fromMap) {
    const p = profile();
    const pr = p.progress[n];
    const pts = BIG_ISLE[n];
    const play = (l) => {
      window.Sound.tap();
      if (rec !== null && l > rec && !(p.task && p.task.n === n)) warnSkip(n, l, rec); else playLevel(n, l);
    };
    const stops = [1, 2, 3].map((l) => {
      const lv = pr.levels[l];
      return h('button', {
        class: 'bi-stop lv-' + METALS[l] + ' at-' + (pts[l - 1][2] || 'r') + (lv.passed ? ' passed' : '') + (l === rec ? ' now' + REC : ''),
        style: { left: pts[l - 1][0] + '%', top: pts[l - 1][1] + '%' },
        'aria-label': t('level' + l) + ' · ' + t('diff' + l),
        onclick: () => play(l),
      },
      A.img('medal3d_' + ['', 'bronze', 'silver', 'gold'][l], 'bi-medal'),
      h('div', { class: 'bi-info' },
        h('span', { class: 'bi-name' }, t('level' + l)),
        starsRow(lv.stars || 0),
        l === 3 ? h('span', { class: 'bi-time' }, window.ART.icon('clock'), window.Store.finalTime(p) + ' s') : null,
        lv.bestTime ? h('span', { class: 'bi-best' }, A.img('trophy', 'best-icon'), fmtTime(lv.bestTime)) : null));
    });
    // Sin avatar en esta pantalla: tapaba las medallas y la isla. El nivel que toca ya se marca en su medalla.
    const stage = h('div', { class: 'bi-stage' + (fromMap && !isCalm() ? ' zoom-in' : '') },
      A.img('bigisle_' + n, 'bi-img'), stops);
    screen(h('div', { class: 'screen screen-island big-isle', style: icStyle(n) },
      topBar(showMap),
      h('div', { class: 'bi-wrap' },
        h('div', { class: 'bi-side' },
          h('div', { class: 'island-head' },
            h('div', { class: 'island-title' }, '×' + n),
            h('div', { class: 'island-sub' }, t('th_' + n)),
            tableBtn(n)),
          mascot('parrot', pr.conquered ? t('conquered') : t('parrotIsland', { n }), { small: true, pose: pr.conquered ? 'party' : 'point' })),
        stage)));
  }

  /* ---------- tabla de apoyo ---------- */
  function tableBtn(n, k, cls) {
    return h('button', { class: 'table-btn ' + (cls || ''), 'aria-label': t('tableBtn'),
      onclick: () => { window.Sound.tap(); showTable(n, typeof k === 'function' ? k() : k); } },
      h('span', { class: 'tb-grid', 'aria-hidden': 'true' }, '×' + n), h('span', { class: 'tb-lbl' }, t('tableBtn')));
  }
  // Todas las tablas, cada una con el color y el objeto de su isla.
  function showTables() {
    openOverlay([
      h('div', { class: 'modal-title' }, A.img('input_numbers', 'title-icon'), t('tables')),
      h('div', { class: 'tables-grid' }, range(1, 10).map((n) => h('button', {
        class: 'tt-tile', style: icStyle(n), 'aria-label': t('tableTitle', { n }),
        onclick: () => { window.Sound.tap(); showTable(n, null, showTables); },
      }, A.theme(n, 'tt-obj'), h('span', { class: 'tt-num' }, '×' + n)))),
      h('button', { class: 'btn primary', onclick: closeOverlay }, t('ok')),
    ], 'tables-modal');
  }
  // onBack: si se abrió desde la lista de tablas, la flecha vuelve a ella.
  function showTable(n, k, onBack) {
    const rows = range(1, 10).map((i) => h('div', { class: 'trow' + (i === k ? ' now' : ''),
      onclick: () => window.Voice.say(n + ' × ' + i + ' = ' + n * i) },
      h('span', { class: 'ta' }, n), h('span', { class: 'tx' }, '×'), h('span', { class: 'tb' }, i),
      h('span', { class: 'tx' }, '='), h('span', { class: 'tr' }, n * i)));
    openOverlay([
      h('div', { class: 'tm-mark', 'aria-hidden': 'true' }, '×' + n),
      h('div', { class: 'modal-title tm-title' }, A.theme(n, 'tm-obj'), t('tableTitle', { n })),
      h('div', { class: 'ttable' }, rows),
      h('div', { class: 'tm-btns' },
        onBack ? h('button', { class: 'btn', 'aria-label': t('back'), onclick: onBack }, A.img('left_arrow', 'bi')) : null,
        h('button', { class: 'btn primary', onclick: closeOverlay }, t('ok'))),
    ], 'table-modal pat-' + n, icStyle(n));
  }

  function warnSkip(n, l, rec) {
    openOverlay([
      mascot('parrot', t('parrotWarn'), { pose: 'point' }),
      h('div', { class: 'row big-choices' },
        h('button', { class: 'btn primary' + REC, onclick: () => playLevel(n, rec) },
          levelIcon(rec, n, 'bi'), h('span', null, t('level' + rec))),
        h('button', { class: 'btn ghost', onclick: () => playLevel(n, l) },
          levelIcon(l, n, 'bi'), h('span', null, t('playAnyway')))),
    ]);
  }

  /* ---------- presentación del reto final ---------- */
  function showFinalIntro(n) {
    const p = profile();
    const secs = window.Store.finalTime(p);
    screen(h('div', { class: 'screen screen-final', style: icStyle(n) },
      topBar(() => showIsland(n)),
      h('div', { class: 'final-hero' },
        window.ART.icon('flag', 'final-flag-big'),
        h('div', { class: 'final-title' }, t('level3')),
        h('div', { class: 'final-table' }, '×' + n),
        h('div', { class: 'final-info lbl' }, t('finalInfo'))),
      h('div', { class: 'watch-time' },
        window.ART.icon('clock', 'watch-clock'),
        h('div', null, h('div', { class: 'watch-title' }, t('watchTime')), h('div', { class: 'watch-secs' }, secs + ' s'))),
      h('button', { class: 'btn primary big-go' + REC, onclick: () => startRound(n, 3) }, t('go'))));
    window.Voice.say(t('level3') + '. ' + t('watchTime') + ' ' + t('secondsSpoken', { s: secs }));
  }

  /* ---------- ronda de juego ---------- */
  let round = null;

  function startRound(n, level, opts) {
    const p = profile();
    opts = opts || {};
    const review = !!opts.review;
    const ks = opts.ops || (level === 3 ? shuffle(range(1, 10)) : range(1, 10));
    const choiceMode = !!p.choices;
    round = {
      n, level, review, ks, hard: !!opts.hard, ns: opts.ns || null, choiceMode,
      idx: 0, input: '', results: [], locked: false,
      elapsed: 0, last: performance.now(),
      limit: !review && level === 3 ? window.Store.finalTime(p) * 1000 : null,
      showVisual: !review && level === 1,
      done: false,
    };
    p.lastPlayed = Date.now();
    window.Store.save();

    const pipsEl = h('div', { class: 'round-pips' }, ks.map(() => h('i')));
    const timerEl = h('div', { class: 'timer' + (round.limit ? ' countdown' : '') });
    const timerBar = round.limit ? h('div', { class: 'tbar' }, h('div', { class: 'tbar-fill' })) : null;
    const visualSlot = h('div', { class: 'visual-slot' + (round.showVisual ? '' : ' empty') });
    const opEl = h('div', { class: 'operation' });
    const answerEl = h('div', { class: 'answer', 'aria-live': 'polite' });
    const solutionEl = h('div', { class: 'solution' });
    const feedbackEl = h('div', { class: 'feedback' });

    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✔'];
    const choicesEl = h('div', { class: 'choices' });
    const pad = choiceMode ? choicesEl : h('div', { class: 'keypad' }, keys.map((k) => h('button', {
      class: 'key' + (k === '✔' ? ' ok' : k === '⌫' ? ' del' : ''),
      'aria-label': k === '⌫' ? t('erase') : k === '✔' ? t('check') : k,
      onclick: () => press(k),
    }, k)));

    round.ui = { pipsEl, timerEl, timerBar, visualSlot, opEl, answerEl, solutionEl, feedbackEl, choicesEl };

    screen(h('div', { class: 'screen screen-game' + (review ? ' review-mode' : ''), style: icStyle(n) },
      h('header', { class: 'game-top' },
        h('button', { class: 'icon-btn', 'aria-label': t('back'), onclick: () => { round.done = true; review ? showMap() : showIsland(n); } }, '✖'),
        pipsEl,
        h('div', { class: 'timer-wrap' }, timerEl, timerBar),
        !review && level === 1 ? tableBtn(n, null, 'in-game') : null,
        // En el repaso (y en «Las que más te cuestan», que mezcla tablas) también se puede consultar la tabla de la operación actual.
        review ? h('button', { class: 'table-btn in-game', 'aria-label': t('tableBtn'),
          onclick: () => { window.Sound.tap(); showTable(round.n, null); } },
          h('span', { class: 'tb-grid tb-img', 'aria-hidden': 'true' }, A.img('input_numbers'))) : null,
        h('button', { class: 'icon-btn', 'aria-label': t('sound'), onclick: toggleSoundBtn }, A.img(p.settings.sound ? 'speaker_high_volume' : 'muted_speaker'))),
      review ? mascot('turtle', null, { small: true, pose: 'think' }) : null,
      round.showVisual ? mascot('parrot', t('cw_' + n), { small: true, pose: 'point', silent: true, cls: 'count-tip' }) : null,
      visualSlot,
      h('div', { class: 'question' }, opEl, h('span', { class: 'eq' }, '='), answerEl, solutionEl),
      feedbackEl,
      pad));

    keyHandler = choiceMode ? null : (e) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === 'Enter') press('✔');
    };
    const iv = setInterval(tickTimer, 100);
    cleanupFns.push(() => clearInterval(iv));
    showQuestion();
  }

  function toggleSoundBtn(e) {
    const p = profile();
    p.settings.sound = !p.settings.sound;
    window.Store.save();
    if (!p.settings.sound) window.Voice.stop();
    e.currentTarget.replaceChildren(A.img(p.settings.sound ? 'speaker_high_volume' : 'muted_speaker'));
  }

  function tickTimer() {
    if (!round || round.done) return;
    const now = performance.now();
    if (!round.locked && !overlay.classList.contains('open')) round.elapsed += now - round.last;
    round.last = now;
    const { timerEl, timerBar } = round.ui;
    if (round.limit) {
      const left = Math.max(0, round.limit - round.elapsed);
      timerEl.textContent = '⏳ ' + Math.ceil(left / 1000);
      timerBar.firstChild.style.width = (left / round.limit) * 100 + '%';
      timerEl.classList.toggle('hurry', left < 15000);
      if (left <= 0) timeUp();
    } else {
      timerEl.textContent = '⏱️ ' + fmtTime(round.elapsed);
    }
  }

  function showQuestion() {
    if (round.ns) round.n = round.ns[round.idx];
    round.qAt = round.elapsed;
    const { n, ks, idx, ui } = round;
    const k = ks[idx];
    if (round.choiceMode) {
      ui.choicesEl.replaceChildren(...choiceOptions(n, k).map((v) => h('button', { class: 'choice', 'data-v': v, onclick: (e) => {
        if (round.locked || round.done) return;
        round.input = String(v); ui.answerEl.textContent = v;
        submit();
        [...ui.choicesEl.children].forEach((b) => {
          if (+b.dataset.v === n * k) b.classList.add('good'); else if (b === e.currentTarget) b.classList.add('bad');
        });
      } }, v)));
    }
    round.input = '';
    ui.answerEl.textContent = '';
    ui.answerEl.className = 'answer';
    ui.solutionEl.textContent = '';
    ui.solutionEl.className = 'solution';
    ui.feedbackEl.replaceChildren();
    ui.opEl.textContent = n + ' × ' + k;
    [...ui.pipsEl.children].forEach((pip, i) => pip.classList.toggle('current', i === idx));
    if (round.showVisual) { ui.visualSlot.replaceChildren(drawVisual(n, k)); requestAnimationFrame(fitVisual); setTimeout(fitVisual, 350); }
    window.Voice.say(n + ' ' + t('times') + ' ' + k);
    round.locked = false;
  }

  // 3 opciones: la correcta y dos errores típicos (tabla vecina, factor vecino…)
  function choiceOptions(n, k) {
    const c = n * k;
    const near = shuffle([n * (k + 1), n * (k - 1), (n + 1) * k, (n - 1) * k].filter((v) => v > 0 && v !== c));
    const far = shuffle([c + 10, c - 10, n + k, c + 1, c - 1].filter((v) => v > 0 && v !== c));
    const opts = [c];
    near.concat(far).forEach((v) => { if (opts.length < 3 && !opts.includes(v)) opts.push(v); });
    return shuffle(opts);
  }

  // Tras un fallo no se pasa sola: botón grande de OK (o Intro) para seguir cuando el jugador quiera.
  let okWaiting = null;
  function waitOk(feedbackEl, fn) {
    const scr = document.querySelector('.screen-game');
    const go = () => {
      if (!okWaiting) return;
      okWaiting = null;
      if (scr) scr.classList.remove('wait-ok');
      window.Voice.stop();
      window.Sound.tap();
      fn();
    };
    okWaiting = go;
    if (scr) scr.classList.add('wait-ok');
    const btn = h('button', { class: 'btn primary ok-next', onclick: go }, 'OK');
    feedbackEl.appendChild(btn);
    cleanupFns.push(() => { if (okWaiting === go) okWaiting = null; });
    setTimeout(() => btn.focus({ preventScroll: true }), 50);
  }
  function press(k) {
    if (okWaiting && k === '✔') { okWaiting(); return; }
    if (!round || round.locked || round.done) return;
    if (k === '⌫') round.input = round.input.slice(0, -1);
    else if (k === '✔') { if (round.input !== '') submit(); return; }
    else if (round.input.length < 3) round.input = (round.input === '0' ? '' : round.input) + k;
    window.Sound.tap();
    round.ui.answerEl.textContent = round.input;
  }

  // Las últimas 20 respuestas de cada tabla («1» acierto, «0» fallo): lo que le cuesta ahora, no hace meses.
  const RECENT = 20;
  function pushRecent(s, n, ok) {
    s.rec = s.rec || {};
    s.rec[n] = ((s.rec[n] || '') + (ok ? '1' : '0')).slice(-RECENT);
  }
  // La tabla que más se le resiste ahora: solo entre las que ya ha empezado a aprender (nivel 1 superado),
  // con al menos 8 respuestas recientes y menos de un 80 % de aciertos.
  function weakTable(p) {
    const rec = (p.stats && p.stats.rec) || {};
    let best = null;
    range(1, 10).forEach((n) => {
      const r = rec[n] || '';
      if (r.length < 8 || !p.progress[n].levels[1].passed) return;
      const ko = r.split('0').length - 1;
      const acc = 1 - ko / r.length;
      if (acc >= 0.8) return;
      if (!best || acc < best.acc || (acc === best.acc && ko > best.ko)) best = { n, acc, ko };
    });
    return best && best.n;
  }

  function recordAnswer(k, ok) {
    const p = profile();
    const s = p.stats;
    s.answers++;
    const key = round.n + 'x' + k;
    s.tbl = s.tbl || {}; const tb = s.tbl[round.n] = s.tbl[round.n] || [0, 0]; tb[ok ? 0 : 1]++;
    pushRecent(s, round.n, ok);
    if (ok) {
      if ((!round.review || round.hard) && s.errors[key] > 0) { flags(p).fixed = true; s.fixed = (s.fixed || 0) + 1; }
      p.okOps = p.okOps || {}; p.okOps[key] = 1;
      if (round.hard && s.errors[key] > 0) { s.errors[key]--; if (!s.errors[key]) delete s.errors[key]; }
      s.correct++;
      s.streak = (s.streak || 0) + 1;
      s.bestStreak = Math.max(s.bestStreak || 0, s.streak);
    } else {
      s.streak = 0;
      s.errors[key] = (s.errors[key] || 0) + 1;
    }
  }

  function submit() {
    const { n, ks, idx, ui } = round;
    const k = ks[idx];
    const correct = n * k;
    const value = parseInt(round.input, 10);
    const ok = value === correct;
    round.locked = true;
    round.results.push({ k, ok, given: value });
    recordAnswer(k, ok);
    if (ok && round.level !== 1) recordTime(n, k, round.elapsed - (round.qAt || 0));
    const pip = ui.pipsEl.children[idx];
    pip.classList.add(ok ? 'good' : 'bad');
    if (ok) {
      window.Sound.correct();
      ui.answerEl.classList.add('good');
      ui.feedbackEl.replaceChildren(h('span', { class: 'fb-good' }, '✔'));
      setTimeout(next, isCalm() ? 700 : 650);
    } else {
      window.Sound.wrong();
      ui.answerEl.classList.add('bad');
      ui.solutionEl.textContent = correct;
      ui.solutionEl.classList.add('show');
      setTimeout(() => window.Voice.say(n + ' ' + t('times') + ' ' + k + ', ' + correct), 350);
      // Pista conmutativa: si ya domina la otra tabla, la tortuga le recuerda que es lo mismo
      const pk = profile().progress[k];
      const comm = k !== n && pk && [1, 2, 3].some((l) => pk.levels[l].passed);
      // Si no, pista con estrategia, pero solo en las operaciones que ya había fallado antes.
      const strat = !comm && (profile().stats.errors[n + 'x' + k] || 0) >= 2 ? strategyHint(n, k) : null;
      if (comm) ui.feedbackEl.replaceChildren(h('div', { class: 'comm-hint' }, A.turtle('hint-turtle', 'point'), h('span', null, t('hintComm', { a: n, b: k }))));
      else if (strat) ui.feedbackEl.replaceChildren(hintEl(strat));
      waitOk(ui.feedbackEl, next);
    }
    window.Store.save();
  }

  // Pasa a la siguiente cuando haya pasado el tiempo mínimo y la voz haya terminado de hablar.
  function afterVoice(fn, minMs) {
    const t0 = Date.now();
    const tick = () => {
      if (!round || round.done) return;
      const busy = 'speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending);
      if (busy && Date.now() - t0 < 9000) { const id = setTimeout(tick, 150); cleanupFns.push(() => clearTimeout(id)); return; }
      const id = setTimeout(fn, busy ? 0 : 300);
      cleanupFns.push(() => clearTimeout(id));
    };
    const id = setTimeout(tick, minMs - 300);
    cleanupFns.push(() => clearTimeout(id));
  }

  function next() {
    if (!round || round.done) return;
    round.idx++;
    if (round.idx >= round.ks.length) endRound(false);
    else showQuestion();
  }

  function timeUp() {
    if (round.done) return;
    // Las operaciones que faltan cuentan como errores
    for (let i = round.results.length; i < round.ks.length; i++) {
      round.results.push({ k: round.ks[i], ok: false, given: null, timeout: true });
    }
    endRound(true);
  }

  function endRound(timedOut) {
    round.done = true;
    const r = round;
    const p = profile();
    const errors = r.results.filter((x) => !x.ok).map((x) => x.k);
    const okCount = r.results.length - errors.length;
    const perfect = errors.length === 0;
    const timeMs = Math.round(r.elapsed);
    let stars = 0;
    let newlyConquered = false;
    let improved = false;
    let record = null;
    trackRound(p, r, perfect);

    if (r.hard) {
      p.hardRounds = (p.hardRounds || 0) + 1;
      window.Store.save();
      return showHardResult(r, errors, checkMedals());
    }
    if (r.review) {
      if (perfect) { p.reviewed = true; p.reviewCount = (p.reviewCount || 0) + 1; }
      window.Store.save();
      const medals = checkMedals();
      return showReviewResult(r, errors, medals);
    }

    let newCard = null;
    let chest = false;
    let taskDone = false;
    const lvRec = p.progress[r.n].levels[r.level];
    lvRec.attempts = (lvRec.attempts || 0) + 1;
    if (!perfect) lvRec.fails = (lvRec.fails || 0) + 1;
    if (perfect) {
      const hadCard = p.progress[r.n].levels[r.level].passed;
      const f = flags(p);
      if (!hadCard && lvRec.attempts === 1) f.firstTry = true;
      if ((lvRec.fails || 0) >= 1) { f.retry = true; if (!hadCard) p.stats.retries = (p.stats.retries || 0) + 1; }
      if ((lvRec.fails || 0) >= 3) f.persist = true;
      if (timeMs < 20000) f.lightning = true;
      if (r.level === 3 && timeMs <= window.Store.finalTime(p) * 500) f.spare = true;
      const [t3, t2] = window.STAR_TIMES[r.level];
      const sec = timeMs / 1000;
      stars = sec <= t3 ? 3 : sec <= t2 ? 2 : 1;
      const lv = p.progress[r.n].levels[r.level];
      improved = !lv.bestTime || timeMs < lv.bestTime;
      // Récord: ya lo había superado antes y esta vez lo hace más rápido.
      if (lv.bestTime && timeMs < lv.bestTime) record = { prev: lv.bestTime };
      lv.passed = true;
      lv.stars = Math.max(lv.stars || 0, stars);
      lv.bestTime = lv.bestTime ? Math.min(lv.bestTime, timeMs) : timeMs;
      if (r.level === 3 && !p.progress[r.n].conquered) {
        p.progress[r.n].conquered = true;
        p.progress[r.n].conqueredAt = Date.now();
        newlyConquered = true;
      }
      p.perfectRounds = (p.perfectRounds || 0) + 1;
      if (!hadCard) { newCard = { n: r.n, l: r.level }; p.newCards = (p.newCards || 0) + 1; }
      if ((!hadCard || r.level > 1) && lockedAvatars(p).length > (p.chests || 0)) {
        // Cuentan para el cofre los niveles nuevos y los Plata/Oro repetidos (un Bronce repetido no):
        // sale cada 2–5 niveles que cuentan (al azar).
        if (!(p.chestIn > 0)) p.chestIn = 2 + Math.floor(Math.random() * 4);
        p.chestIn--;
        if (p.chestIn === 0) {
          p.chests = (p.chests || 0) + 1; chest = true;
          p.chestIn = 2 + Math.floor(Math.random() * 4);
        }
      }
      if (p.task && p.task.n === r.n && p.task.l === r.level) { delete p.task; taskDone = true; }
    }
    window.Store.save();
    const medals = checkMedals();
    showResult({ r, errors, okCount, perfect, timeMs, stars, newlyConquered, improved, timedOut, medals, newCard, chest, record });
    if (taskDone) setTimeout(() => toast(A.img('party_popper'), t('taskDone')), 400);
  }

  /* ---------- resultado ---------- */
  function showResult(res) {
    const { r, errors, okCount, perfect, timeMs, stars, newlyConquered, timedOut } = res;
    const th = window.THEMES[r.n];
    const actions = [];
    if (!perfect) {
      actions.push(h('button', { class: 'btn review-btn' + REC, onclick: () => showReview(r.n, r.level, errors) },
        A.turtle('bi', 'calm'), h('span', null, t('reviewErrors'))));
    }
    actions.push(h('button', { class: 'btn', 'aria-label': t('retry'), onclick: () => playLevel(r.n, r.level) },
      A.img('counterclockwise_arrows_button', 'bi'), h('span', { class: 'lbl' }, t('retry'))));
    if (perfect && r.level < 3) {
      actions.push(h('button', { class: 'btn primary' + REC, onclick: () => playLevel(r.n, r.level + 1) },
        levelIcon(r.level + 1, r.n, 'bi'), h('span', { class: 'lbl' }, t('level' + (r.level + 1)))));
    }
    const finalDone = perfect && r.level === 3;
    actions.push(h('button', { class: 'btn ' + (finalDone ? 'primary' + REC : 'ghost'), 'aria-label': t('map'), onclick: finalDone ? showMap : () => showIsland(r.n) },
      window.ART.icon('map', 'bi'), finalDone ? h('span', { class: 'lbl' }, t('map')) : null));

    const body = perfect ? [
      h('div', { class: 'result-stars' }, [1, 2, 3].map((i) => h('span', { class: 'rstar' + (i <= stars ? ' on' : ''), style: { animationDelay: i * 0.25 + 's' } }, A.img('star')))),
      h('div', { class: 'result-line' }, h('span', { class: 'chip good' }, '✔ ' + okCount), h('span', { class: 'chip' + (res.record ? ' rec-chip' : '') }, A.img('stopwatch', 'chip-icon'), fmtTime(timeMs))),
      res.record ? h('div', { class: 'record-banner' },
        h('span', { class: 'record-title' }, A.img('trophy', 'record-icon'), t('newRecord')),
        h('span', { class: 'record-sub' }, h('s', null, fmtTime(res.record.prev)), ' → ', h('b', null, fmtTime(timeMs)))) : null,
      res.newCard && !newlyConquered ? h('div', { class: 'new-card' },
        cardEl(res.newCard.n, res.newCard.l, profile(), 'flip-in', () => showCard(res.newCard.n, res.newCard.l, closeOverlay)),
        h('div', { class: 'new-card-txt' }, A.img('flower_playing_cards', 'tiny'), t(METAL_TXT[res.newCard.l]))) : null,
      res.chest ? h('button', { class: 'chest-btn big' + REC, 'aria-label': t('chestTitle'), onclick: () => showChest(() => {
          closeOverlay();
          if (!profile().chests) document.querySelectorAll('.screen-result .chest-btn').forEach((b) => b.remove());
        }) },
        A.chest('chest-mini'), h('span', { class: 'lbl' }, t('chestTitle'))) : null,
      mascot('parrot', res.record ? t('newRecord') : r.level === 3 ? t('parrotWin') : t('parrotGreat'), { pose: 'party' }),
    ] : [
      timedOut ? h('div', { class: 'timeup' }, '⏳ ' + t('timeUp')) : null,
      h('div', { class: 'result-line' },
        h('span', { class: 'chip good' }, '✔ ' + okCount),
        h('span', { class: 'chip bad' }, '✖ ' + errors.length),
        h('span', { class: 'chip' }, A.img('stopwatch', 'chip-icon'), fmtTime(timeMs))),
      h('div', { class: 'error-ops' }, errors.map((k) => h('span', { class: 'err-op' }, r.n + '×' + k))),
      mascot('turtle', t('turtleCalm')),
    ];

    screen(h('div', { class: 'screen screen-result', style: icStyle(r.n) },
      h('div', { class: 'result-head' }, A.theme(r.n, 'head-obj'), h('span', null, '×' + r.n), levelIcon(r.level, r.n, 'head-lvl'), h('span', { class: 'head-name lbl' }, t('level' + r.level))),
      body,
      h('div', { class: 'actions' }, actions)));

    if (perfect) {
      window.Sound.win();
      if (stars === 3) confetti();
    }
    // Aviso arriba del cromo nuevo; las medallas, si las hay, van después.
    if (res.newCard) cardToast(res.newCard.n, res.newCard.l);
    if (newlyConquered) setTimeout(() => celebrate(r.n, res.medals), 900);
    else showMedalToasts(res.medals, res.newCard ? 1 : 0);
  }

  function celebrate(n, medals) {
    const th = window.THEMES[n];
    window.Sound.fanfare();
    confetti();
    openOverlay([
      h('div', { class: 'celebrate-title' }, A.img('party_popper', 'title-icon'), t('conquered')),
      cardEl(n, 3, profile(), 'big flip-in'),
      h('div', { class: 'celebrate-sub' }, A.img('flower_playing_cards', 'tiny'), t('cardG')),
      h('button', { class: 'btn primary big-map' + REC, 'aria-label': t('map'), onclick: () => { closeOverlay(); showMap(); showMedalToasts(medals); } },
        window.ART.icon('map', 'bi'), h('span', null, t('map'))),
    ], 'celebrate');
    window.Voice.say(t('conquered'));
  }

  /* ---------- repaso de errores ---------- */
  function showReview(n, level, errors) {
    const ks = [...new Set(errors)];
    const items = ks.map((k) => h('button', { class: 'review-item', onclick: () => window.Voice.say(n + ' ' + t('times') + ' ' + k + ', ' + n * k) },
      drawVisual(n, k, { static: true, mini: true }),
      h('div', { class: 'review-op' }, n + ' × ' + k + ' = ', h('b', null, n * k))));
    screen(h('div', { class: 'screen screen-review', style: icStyle(n) },
      topBar(() => showIsland(n)),
      h('h2', { class: 'review-title' }, t('reviewErrors')),
      mascot('turtle', t('turtleReview'), { pose: 'think' }),
      h('div', { class: 'review-list' }, items),
      h('div', { class: 'actions' },
        h('button', { class: 'btn primary' + REC, onclick: () => startRound(n, level, { review: true, ops: ks }) },
          A.img('pencil', 'bi'), h('span', null, t('practice'))),
        h('button', { class: 'btn', onclick: () => playLevel(n, level) },
          A.img('counterclockwise_arrows_button', 'bi'), h('span', { class: 'lbl' }, t('retry'))))));
  }

  function showReviewResult(r, errors, medals) {
    const done = errors.length === 0;
    screen(h('div', { class: 'screen screen-result', style: icStyle(r.n) },
      h('div', { class: 'result-head' }, A.theme(r.n, 'head-obj'), h('span', null, '×' + r.n)),
      h('div', { class: 'result-line' },
        h('span', { class: 'chip good' }, '✔ ' + (r.results.length - errors.length)),
        errors.length ? h('span', { class: 'chip bad' }, '✖ ' + errors.length) : null),
      mascot('turtle', done ? t('turtleReviewDone') : t('turtleCalm'), { pose: done ? 'party' : 'talk' }),
      h('div', { class: 'actions' },
        !done ? h('button', { class: 'btn review-btn' + REC, onclick: () => showReview(r.n, r.level, errors) },
          A.turtle('bi', 'calm'), h('span', null, t('reviewErrors'))) : null,
        h('button', { class: 'btn primary' + (done ? REC : ''), onclick: () => playLevel(r.n, r.level) },
          levelIcon(r.level, r.n, 'bi'), h('span', { class: 'lbl' }, t('level' + r.level))),
        h('button', { class: 'btn ghost', 'aria-label': t('map'), onclick: () => showIsland(r.n) }, window.ART.icon('map', 'bi')))));
    if (done) window.Sound.win();
    showMedalToasts(medals);
  }

  /* ---------- cromos ----------
     30 cromos: en cada isla, uno de bronce (nivel fácil: el objeto), uno de plata
     (nivel medio: el loro con el objeto) y uno de oro (nivel difícil: la isla).
     Se calculan a partir del progreso, así que valen también para partidas antiguas. */
  const METALS = { 1: 'bronze', 2: 'silver', 3: 'gold' };
  const METAL_TXT = { 1: 'cardB', 2: 'cardS', 3: 'cardG' };
  const hasCard = (p, n, l) => !!p.progress[n].levels[l].passed;
  const metalCount = (p, l) => range(1, 10).filter((n) => hasCard(p, n, l)).length;
  const cardCount = (p) => metalCount(p, 1) + metalCount(p, 2) + metalCount(p, 3);

  // Evolución del objeto de cada isla (Bronce → Plata → Oro). Las que faltan usan un dibujo provisional.
  const EVO = { 1: [1, 3], 2: [1, 2, 3], 3: [1, 2, 3], 4: [1, 2, 3], 5: [1, 2, 3], 6: [1, 2, 3], 7: [1, 2, 3], 8: [1, 2, 3], 9: [1, 2, 3], 10: [1, 2, 3] };
  function cardArt(n, l) {
    if (EVO[n] && EVO[n].includes(l)) return A.img('evo_' + n + '_' + l, 'cc-evo ev' + l);
    if (l === 1) return A.theme(n, 'cc-obj ev1');
    if (l === 2) return A.obj(n, 'cc-obj ev2');
    return A.island(n);
  }
  function cardName(n, l) {
    return l === 3 ? t('tableOf', { n }) : t('level' + l);
  }
  function cardEl(n, l, p, cls, onclick) {
    const got = hasCard(p, n, l);
    const no = String((n - 1) * 3 + l).padStart(2, '0');
    const metal = ' ' + METALS[l];
    // Los que faltan se ven igual, pero en gris claro: así se sabe qué cromo se gana en cada sitio.
    return h(onclick ? 'button' : 'div', { class: 'cc' + (got ? '' : ' missing') + metal + (cls ? ' ' + cls : ''), style: icStyle(n), onclick },
      h('div', { class: 'cc-top' },
        h('span', { class: 'cc-num' }, '×' + n),
        h('span', { class: 'cc-gems', 'aria-hidden': 'true' }, range(1, l).map(() => h('i')))),
      h('div', { class: 'cc-art pat-' + n }, l > 1 ? h('span', { class: 'cc-glow' }) : null, cardArt(n, l)),
      h('div', { class: 'cc-foot' },
        h('div', { class: 'cc-name' }, cardName(n, l)),
        h('div', { class: 'cc-no' }, t('cardNo') + ' ' + no)));
  }

  // Cromos de la isla del caos: se ganan al superar estos niveles por primera vez.
  // Cada uno más espectacular: bronce, plata, oro, épico, legendario y diamante.
  const CHAOS_CARDS = [5, 10, 20, 30, 40, 50];
  // Antes los cromos iban en 5, 10, 15, 25, 35 y 50: quien ya los tenía los conserva (se anota una sola vez por isla).
  const CC_V2 = [5, 10, 15, 25, 35, 50];
  function ccKept(p, k) {
    p.ccKeep = p.ccKeep || {};
    if (p.ccKeep[k] == null) {
      const b = chaosData(p, k).best || 0;
      p.ccKeep[k] = Math.max(CC_V2.filter((L) => b >= L).length, k === 'h' ? ccOld(p) : 0);
    }
    return p.ccKeep[k];
  }
  const CC_TIER = ['', 'bronze', 'silver', 'gold', 'epic', 'legend', 'diamond'];
  // Antes eran 3 cromos en los niveles 3, 7 y 15: quien ya los tenía los conserva.
  function ccOld(p) {
    if (p.ccV !== 2) { const b = chaosData(p, 'h').best || 0; p.ccOld = [3, 7, 15].filter((L) => b >= L).length; p.ccV = 2; }
    return p.ccOld || 0;
  }
  // Los cromos del Huracán y los de Cristal: mismos niveles; los del Huracán respetan los antiguos.
  function hasChaosCard(p, i, isle) {
    const k = isleOf(isle);
    return (chaosData(p, k).best || 0) >= CHAOS_CARDS[i - 1] || ccKept(p, k) >= i;
  }
  function chaosCardEl(i, p, cls, onclick, isle) {
    const k = isleOf(isle);
    const got = hasChaosCard(p, i, k);
    return h(onclick ? 'button' : 'div', { class: 'cc chaos-cc ' + CC_TIER[i] + (k === 'c' ? ' crystal-cc' : '') + (got ? '' : ' missing') + (cls ? ' ' + cls : ''), onclick },
      h('div', { class: 'cc-top' },
        h('span', { class: 'cc-num' }, A.img(i === 6 || k === 'c' ? 'gem_stone' : 'cyclone', 'cc-cy')),
        h('span', { class: 'cc-gems', 'aria-hidden': 'true' }, range(1, i).map(() => h('i')))),
      h('div', { class: 'cc-art' }, h('span', { class: 'cc-glow' }), A.img((k === 'c' ? 'crystalcard_' : 'chaoscard_') + i, 'cc-chaos-img')),
      h('div', { class: 'cc-foot' },
        h('div', { class: 'cc-name' }, t((k === 'c' ? 'crName' : 'ccName') + i)),
        h('div', { class: 'cc-no' }, got ? t('cardNo') + ' ' + ((k === 'c' ? 36 : 30) + i) : t('chaosLevel', { n: CHAOS_CARDS[i - 1] }))));
  }
  function showChaosCard(i, onBack, isle) {
    window.Sound.pop();
    openOverlay([
      chaosCardEl(i, profile(), 'big flip-in', null, isle),
      h('button', { class: 'btn primary', 'aria-label': t('back'), onclick: onBack || showAlbum }, A.img('left_arrow', 'bi')),
    ], 'card-view');
  }

  // Posición del álbum al abrir un cromo, para volver al mismo sitio.
  let albumPos = null;
  function openFromAlbum(n, l) {
    const list = overlay.querySelector('.album2'), modal = overlay.querySelector('.modal');
    albumPos = { list: list ? list.scrollTop : 0, modal: modal ? modal.scrollTop : 0, win: window.scrollY };
    if (n <= 0) showChaosCard(l, () => showAlbum(true), n < 0 ? 'c' : 'h'); else showCard(n, l, () => showAlbum(true));
  }
  function showAlbum(restore) {
    const p = profile();
    const pos = restore === true ? albumPos : null;
    albumPos = null;
    if (p.newCards) { p.newCards = 0; window.Store.save(); document.querySelectorAll('.album-btn').forEach((b) => b.classList.remove('has-new')); }
    const rows = range(1, 10).map((n) => h('div', { class: 'album-row', style: icStyle(n) },
      h('div', { class: 'album-tag' }, '×' + n),
      h('div', { class: 'album-cards' }, [1, 2, 3].map((l) => cardEl(n, l, p, '', () => openFromAlbum(n, l))))));
    if (chaosOpen(p) || CHAOS_CARDS.some((L, k) => hasChaosCard(p, k + 1, 'h'))) rows.push(h('div', { class: 'album-row chaos-row' },
      h('div', { class: 'album-tag' }, A.img('cyclone', 'tiny')),
      h('div', { class: 'album-cards chaos-cards' }, range(1, 6).map((i) => chaosCardEl(i, p, '', () => openFromAlbum(0, i), 'h')))));
    if (crystalOpen(p) || CHAOS_CARDS.some((L, k) => hasChaosCard(p, k + 1, 'c'))) rows.push(h('div', { class: 'album-row chaos-row crystal-row' },
      h('div', { class: 'album-tag' }, A.img('gem_stone', 'tiny')),
      h('div', { class: 'album-cards chaos-cards' }, range(1, 6).map((i) => chaosCardEl(i, p, '', () => openFromAlbum(-1, i), 'c')))));
    openOverlay([
      h('div', { class: 'modal-title' }, A.img('flower_playing_cards', 'title-icon'), t('album')),
      h('div', { class: 'album-count' }, [1, 2, 3].map((l) =>
        h('span', { class: 'chip metal-chip ' + METALS[l] }, h('span', { class: 'metal-dot' }), metalCount(p, l) + '/10'))),
      h('div', { class: 'album2' }, rows),
      h('button', { class: 'btn primary', onclick: closeOverlay }, '✔'),
    ], 'wide');
    if (pos) {
      const list = overlay.querySelector('.album2'), modal = overlay.querySelector('.modal');
      if (list) list.scrollTop = pos.list;
      if (modal) modal.scrollTop = pos.modal;
      window.scrollTo(0, pos.win);
    }
  }
  // onBack: a dónde vuelve el botón (por defecto, al álbum). Pulsar fuera del cromo siempre cierra.
  function showCard(n, l, onBack) {
    window.Sound.pop();
    openOverlay([
      cardEl(n, l, profile(), 'big flip-in'),
      h('button', { class: 'btn primary', 'aria-label': t('back'), onclick: onBack || showAlbum }, A.img('left_arrow', 'bi')),
    ], 'card-view');
  }

  /* ---------- medallas: muchos logros distintos, siempre hay algo nuevo ---------- */
  function flags(p) { if (!p.flags) p.flags = {}; return p.flags; }
  function trackRound(p, r, perfect) {
    const f = flags(p);
    const now = new Date();
    p.rounds = (p.rounds || 0) + 1;
    const day = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
    p.days = p.days || [];
    if (!p.days.includes(day)) p.days.push(day);
    if (p.days.length > 60) p.days = p.days.slice(-60);
    // «Madrugador» solo entre las 7 y las 9; no hay medalla por jugar de noche (no se premia usar el móvil a esas horas).
    if (now.getHours() >= 7 && now.getHours() < 9) f.early = true;
    p.langs = p.langs || [];
    if (!p.langs.includes(window.LANG)) p.langs.push(window.LANG);
    if (isCalm()) f.calm = true;
    if (now.getDay() === 0 || now.getDay() === 6) f.weekend = true;
  }
  const conqueredCount = (p) => range(1, 10).filter((n) => p.progress[n].conquered).length;
  const conq = (p, list) => list.every((n) => p.progress[n].conquered);
  const totalStars = (p) => range(1, 10).reduce((a, n) => a + [1, 2, 3].reduce((b, l) => b + (p.progress[n].levels[l].stars || 0), 0), 0);
  const anyLevel = (p, fn) => range(1, 10).some((n) => [1, 2, 3].some((l) => fn(p.progress[n].levels[l])));
  const F = (k) => (p) => !!(p.flags && p.flags[k]);
  const reviews = (p) => p.reviewCount || (p.reviewed ? 1 : 0);
  const listCount = (p, list) => list.filter((n) => p.progress[n].conquered).length;
  const levelsWith = (p, fn) => range(1, 10).reduce((a, n) => a + [1, 2, 3].filter((l) => fn(p.progress[n].levels[l])).length, 0);
  /* ---------- logros ----------
     Cada logro es un hueco con hasta 3 medallas (bronce, plata, oro) que se ganan al llegar a cada objetivo.
     Los objetivos están pensados para que, de media, caiga una medalla cada 3-4 partidas. */
  const visitedCount = (p) => range(1, 10).filter((n) => p.progress[n].visited).length;
  const goldIsles = (p) => range(1, 10).filter((n) => [1, 2, 3].every((l) => p.progress[n].levels[l].stars === 3)).length;
  const st = (p, k) => (p.stats && p.stats[k]) || 0;
  const okOp = (p, k) => !!(p.okOps && p.okOps[k]);
  // Racha más larga de días seguidos jugando.
  function dayRun(p) {
    const ds = (p.days || []).map((d) => { const [y, m, dd] = d.split('-').map(Number); return Date.UTC(y, m - 1, dd) / 864e5; }).sort((a, b) => a - b);
    let best = ds.length ? 1 : 0, run = 1;
    for (let i = 1; i < ds.length; i++) { run = ds[i] - ds[i - 1] === 1 ? run + 1 : ds[i] === ds[i - 1] ? run : 1; best = Math.max(best, run); }
    return best;
  }
  const B = (b) => (p) => (b(p) ? 1 : 0);
  const ACH = [
    { id: 'levels', cat: 'islands', tiers: [3, 15, 30], val: (p) => levelsWith(p, (lv) => lv.passed) },
    { id: 'islands', cat: 'islands', tiers: [1, 5, 10], val: conqueredCount },
    { id: 'explorer', cat: 'islands', tiers: [3, 6, 10], val: visitedCount },
    { id: 'hardtables', cat: 'islands', tiers: [1, 2, 3], val: (p) => listCount(p, [6, 7, 8]) },
    { id: 'stars', cat: 'skill', tiers: [15, 45, 90], val: totalStars },
    { id: 'perfectlv', cat: 'skill', tiers: [3, 10, 30], val: (p) => levelsWith(p, (lv) => lv.stars === 3) },
    { id: 'fast', cat: 'skill', tiers: [10, 100, 500], val: (p) => st(p, 'fast') },
    { id: 'flawless', cat: 'skill', tiers: [5, 20, 50], val: (p) => p.perfectRounds || 0 },
    { id: 'goldisle', cat: 'skill', tiers: [1, 3, 10], val: goldIsles },
    { id: 'streak', cat: 'steady', tiers: [10, 30, 50], val: (p) => st(p, 'bestStreak') },
    { id: 'correct', cat: 'steady', tiers: [100, 500, 1500], val: (p) => st(p, 'correct') },
    { id: 'rounds', cat: 'steady', tiers: [10, 50, 150], val: (p) => p.rounds || 0 },
    { id: 'days', cat: 'steady', tiers: [3, 10, 30], val: (p) => (p.days || []).length },
    { id: 'consec', cat: 'steady', tiers: [2, 5, 10], val: dayRun },
    { id: 'retry', cat: 'effort', tiers: [3, 10, 30], val: (p) => st(p, 'retries') },
    { id: 'reviews', cat: 'effort', tiers: [1, 5, 20], val: reviews },
    { id: 'fixed', cat: 'effort', tiers: [3, 10, 50], val: (p) => st(p, 'fixed') },
    { id: 'persist', cat: 'effort', tiers: [1], val: B(F('persist')), name: 'm_persist', desc: 'md_persist' },
    { id: 'cards', cat: 'collection', tiers: [3, 10, 30], val: cardCount },
    { id: 'goldcards', cat: 'collection', tiers: [1, 5, 10], val: (p) => metalCount(p, 3) },
    { id: 'avatars', cat: 'collection', tiers: [10, 20, 37], val: (p) => (p.unlocked || []).length },
    { id: 'chests', cat: 'collection', tiers: [1, 5, 15], val: (p) => st(p, 'chests') },
    { id: 'chaoslv', cat: 'chaos', tiers: [5, 10, 20], val: (p) => chaosBest(p) },
    { id: 'chaosstreak', cat: 'chaos', tiers: [15, 25, 40], val: (p) => (p.chaos && p.chaos.bestStreak) || 0 },
    { id: 'chaosclean', cat: 'chaos', tiers: [1, 5, 15], val: (p) => st(p, 'chaosClean') },
    { id: 'chaoscards', cat: 'chaos', tiers: [2, 4, 6], val: (p) => CHAOS_CARDS.filter((L, k) => hasChaosCard(p, k + 1, 'h')).length },
    { id: 'crystallv', cat: 'crystal', tiers: [5, 10, 20], val: (p) => (p.crystal && p.crystal.best) || 0 },
    { id: 'crystalstreak', cat: 'crystal', tiers: [15, 25, 40], val: (p) => (p.crystal && p.crystal.bestStreak) || 0 },
    { id: 'crystalclean', cat: 'crystal', tiers: [1, 5, 15], val: (p) => st(p, 'crystalClean') },
    { id: 'crystalcards', cat: 'crystal', tiers: [2, 4, 6], val: (p) => CHAOS_CARDS.filter((L, k) => hasChaosCard(p, k + 1, 'c')).length },
    { id: 'ops', cat: 'fun', tiers: [25, 50, 100], val: (p) => Object.keys(p.okOps || {}).length },
    { id: 'hundred', cat: 'fun', tiers: [1], val: B((p) => okOp(p, '10x10')) },
    { id: 'hunter24', cat: 'fun', tiers: [1], val: B((p) => ['3x8', '8x3', '4x6', '6x4'].every((k) => okOp(p, k))) },
    { id: 'mirror', cat: 'fun', tiers: [1], val: B((p) => okOp(p, '6x8') && okOp(p, '8x6')) },
    { id: 'weekend', cat: 'fun', tiers: [1], val: B(F('weekend')) },
    { id: 'early', cat: 'secret', tiers: [1], val: B(F('early')), name: 'm_early', desc: 'md_early' },
    { id: 'newlook', cat: 'secret', tiers: [1], val: B(F('newLook')), name: 'm_newlook', desc: 'md_newlook' },
    { id: 'polyglot', cat: 'secret', tiers: [1], val: B((p) => (p.langs || []).length >= 2), name: 'm_polyglot', desc: 'md_polyglot' },
    { id: 'calm', cat: 'secret', tiers: [1], val: B(F('calm')), name: 'm_calm', desc: 'md_calm' },
  ];
  const MEDALS = ACH;
  const CATS = ['islands', 'skill', 'steady', 'effort', 'collection', 'chaos', 'crystal', 'fun', 'secret'];
  const CAT_EMB = { islands: 'ach_islands', skill: 'ach_stars', steady: 'ach_streak', effort: 'ach_retry', collection: 'ach_cards', chaos: 'ach_chaoslv', crystal: 'ach_crystallv', fun: 'ach_ops', secret: 'ach_early' };
  window.MEDALS = MEDALS;
  const TIER_METAL = ['', 'bronze', 'silver', 'gold'];
  const achName = (a) => t(a.name || 'a_' + a.id);
  // Descripción del siguiente objetivo (o del último, si ya está completo).
  const achDesc = (a, tier) => a.desc ? t(a.desc) : t('ad_' + a.id, { n: a.tiers[Math.min(tier, a.tiers.length - 1)] });
  const achTier = (p, a) => (p.ach && p.ach[a.id]) || 0;
  const achMax = (a) => a.tiers.length;
  const visibleCats = (p) => CATS.filter((c) => (c !== 'chaos' || chaosOpen(p) || chaosBest(p)) && (c !== 'crystal' || crystalOpen(p) || (p.crystal && p.crystal.best)));
  // Recuento de medallas: cada metal cuenta como una.
  const medalTotal = (p) => visibleCats(p).reduce((s, c) => s + ACH.filter((a) => a.cat === c).reduce((x, a) => x + achMax(a), 0), 0);
  const medalGot = (p) => ACH.reduce((s, a) => s + achTier(p, a), 0);

  // Calcula las medallas nuevas. La primera vez (o al pasar al sistema nuevo) se apuntan sin avisar.
  function checkMedals() {
    const p = profile();
    const first = p.achV !== 2;
    if (first) {
      // Lo que ya habían hecho con el sistema anterior cuenta como contador.
      const f = flags(p);
      p.stats.retries = Math.max(st(p, 'retries'), f.retry ? 1 : 0);
      p.stats.fixed = Math.max(st(p, 'fixed'), f.fixed ? 1 : 0);
      p.stats.chaosClean = Math.max(st(p, 'chaosClean'), f.chaosLives ? 1 : 0);
      p.stats.chests = Math.max(st(p, 'chests'), Math.max(0, (p.unlocked || []).length - window.STARTER_AVATARS));
      p.okOps = p.okOps || {};
      Object.keys(st(p, 'times') || {}).forEach((k) => { p.okOps[k] = 1; });
      p.ach = {}; p.got = {}; p.seen = {};
      p.achV = 2;
    }
    p.ach = p.ach || {}; p.got = p.got || {}; p.seen = p.seen || {};
    const fresh = [];
    ACH.forEach((a) => {
      const v = a.val(p);
      let tier = achTier(p, a);
      while (tier < achMax(a) && v >= a.tiers[tier]) {
        tier++;
        const key = a.id + '_' + tier;
        p.got[key] = Date.now();
        if (first) p.seen[key] = 1;
      }
      if (tier > achTier(p, a)) {
        p.ach[a.id] = tier;
        if (!first) fresh.push({ a, tier });
      }
    });
    refreshMedalDot();
    window.Store.save();
    return fresh.slice(0, 3); // como mucho 3 avisos seguidos; el resto se ve en Medallas
  }
  function cardToast(n, l) {
    setTimeout(() => {
      toast(h('span', { class: 'toast-card ' + METALS[l], style: icStyle(n) }, cardArt(n, l)), t('newCard'), '×' + n + ' · ' + cardName(n, l));
      window.Sound.pop();
    }, 600);
  }
  function showMedalToasts(list, skip) {
    (list || []).forEach((m, i) => setTimeout(() => {
      toast(achArt(m.a, m.tier, 'ach-toast'), t('newMedal'), achName(m.a));
      window.Sound.win();
    }, 600 + (i + (skip || 0)) * 1800));
  }
  // Medalla de metal pulido (según el nivel conseguido) con el emblema del logro en el centro.
  // Sin conseguir: la medalla en gris; si es secreta, con una interrogación.
  function achArt(a, tier, cls, hidden) {
    return h('span', { class: 'ach-art ' + (tier ? 'on t' + tier : 'off') + (cls ? ' ' + cls : '') },
      A.img('medal3d_' + (TIER_METAL[tier] || 'silver'), 'ach-disc'),
      h('span', { class: 'ach-emb' }, hidden ? h('span', { class: 'medal-q' }, '?') : A.img('ach_' + a.id)));
  }
  // Barra hacia el siguiente metal.
  function achBar(a, p, big) {
    const tier = achTier(p, a);
    if (tier >= achMax(a)) return h('div', { class: 'mprog' + (big ? ' big' : '') }, h('div', { class: 'mcount done' }, '✔'));
    const goal = a.tiers[tier], v = Math.min(a.val(p), goal);
    return h('div', { class: 'mprog' + (big ? ' big' : '') },
      h('div', { class: 'mbar' }, h('span', { style: { width: Math.round((100 * v) / goal) + '%' } })),
      h('div', { class: 'mcount' }, v + '/' + goal));
  }
  function achPips(a, tier) {
    if (achMax(a) < 2) return null;
    return h('span', { class: 'ach-pips' }, a.tiers.map((x, i) => h('i', { class: (i < tier ? TIER_METAL[i + 1] : '') })));
  }
  // La que tiene más cerca su siguiente medalla (sin contar secretos).
  function nextAch(p) {
    let best = null, br = -1;
    ACH.forEach((a) => {
      if (a.cat === 'secret' || !visibleCats(p).includes(a.cat)) return;
      const tier = achTier(p, a);
      if (tier >= achMax(a)) return;
      const r = Math.min(a.val(p), a.tiers[tier]) / a.tiers[tier];
      if (r > br) { br = r; best = a; }
    });
    return best;
  }
  let medalTab = null;
  function showMedals() {
    const p = profile();
    checkMedals();
    const cats = visibleCats(p);
    // Por defecto, la pestaña con alguna medalla nueva o la primera.
    if (!medalTab || !cats.includes(medalTab)) medalTab = cats.find((c) => ACH.some((a) => a.cat === c && hasNew(p, a))) || cats[0];
    const nx = nextAch(p);
    const grid = h('div', { class: 'ach-grid' });
    const tabs = h('div', { class: 'ach-tabs', role: 'tablist' });
    const fill = () => {
      tabs.replaceChildren(...cats.map((c) => {
        const list = ACH.filter((a) => a.cat === c);
        const got = list.reduce((s, a) => s + achTier(p, a), 0), tot = list.reduce((s, a) => s + achMax(a), 0);
        return h('button', { class: 'ach-tab' + (c === medalTab ? ' sel' : '') + (list.some((a) => hasNew(p, a)) ? ' has-new' : ''), role: 'tab',
          onclick: () => { window.Sound.tap(); medalTab = c; fill(); } },
          A.img(c === 'secret' ? 'ach_early' : CAT_EMB[c], 'ach-tab-ico'),
          h('span', { class: 'ach-tab-name' }, t('cat_' + c)), h('span', { class: 'ach-tab-n' }, got + '/' + tot));
      }));
      grid.replaceChildren(...ACH.filter((a) => a.cat === medalTab).map((a) => {
        const tier = achTier(p, a);
        const hidden = !tier && a.cat === 'secret';
        return h('button', { class: 'ach-slot' + (tier ? ' got t' + tier : '') + (hidden ? ' secret' : ''), onclick: () => showMedal(a) },
          hasNew(p, a) ? h('span', { class: 'new-tag' }, t('newTag')) : null,
          achArt(a, tier, 'ach-grid-art', hidden),
          h('div', { class: 'ach-name' }, hidden ? t('secret') : achName(a)),
          hidden ? null : achPips(a, tier),
          hidden ? null : achBar(a, p));
      }));
      const sel = tabs.querySelector('.sel');
      if (sel) sel.scrollIntoView({ block: 'nearest', inline: 'center' });
    };
    fill();
    openOverlay([
      h('div', { class: 'modal-title' }, A.img('sports_medal', 'title-icon'), t('medals'),
        h('span', { class: 'chip medal-total' }, medalGot(p) + '/' + medalTotal(p))),
      nx ? h('button', { class: 'ach-next', onclick: () => showMedal(nx) },
        achArt(nx, 0, 'ach-next-art'),
        h('div', { class: 'ach-next-txt' },
          h('div', { class: 'ach-next-title' }, t('nextMedal')),
          h('div', { class: 'ach-name' }, achName(nx)),
          h('div', { class: 'ach-desc' }, achDesc(nx, achTier(p, nx))),
          achBar(nx, p))) : null,
      tabs,
      h('div', { class: 'ach-scroll' }, grid),
      h('button', { class: 'btn primary', onclick: closeOverlay }, '✔'),
    ], 'wide ach-modal');
  }

  const hasNew = (p, a) => range(1, achTier(p, a)).some((tr) => !p.seen[a.id + '_' + tr]);
  const unseenCount = (p) => (p && p.got && p.seen ? Object.keys(p.got).filter((id) => !p.seen[id]).length : 0);
  function refreshMedalDot() {
    const n = unseenCount(profile());
    document.querySelectorAll('.medal-btn').forEach((b) => b.classList.toggle('has-new', n > 0));
  }
  // Medalla en grande, con sus tres metales debajo. Al abrirla deja de ser «nueva».
  function showMedal(a) {
    const p = profile();
    const tier = achTier(p, a);
    const hidden = !tier && a.cat === 'secret';
    if (hasNew(p, a)) { range(1, tier).forEach((tr) => { p.seen[a.id + '_' + tr] = 1; }); window.Store.save(); refreshMedalDot(); }
    if (tier) window.Sound.win(); else window.Sound.tap();
    const date = (k) => new Date(p.got[k]).toLocaleDateString(window.langInfo().locale);
    openOverlay([
      h('div', { class: 'big-medal' + (tier ? ' got' : ' off') },
        achArt(a, tier, 'ach-big', hidden),
        tier ? h('span', { class: 'big-medal-shine' }) : null),
      h('div', { class: 'big-medal-name' }, hidden ? t('secret') : achName(a)),
      hidden ? null : h('div', { class: 'big-medal-desc' }, achDesc(a, tier)),
      hidden ? null : achBar(a, p, true),
      !hidden && achMax(a) > 1 ? h('div', { class: 'ach-tiers' }, a.tiers.map((goal, i) => {
        const k = a.id + '_' + (i + 1);
        return h('div', { class: 'ach-tier' + (p.got[k] ? ' got' : '') },
          achArt(a, p.got[k] ? i + 1 : 0, 'ach-tier-art'),
          h('b', null, goal),
          h('small', null, p.got[k] ? date(k) : ''));
      })) : h('div', { class: 'big-medal-date' }, tier ? t('gotOn', { d: date(a.id + '_1') }) : t('notYet')),
      h('button', { class: 'btn primary', 'aria-label': t('back'), onclick: showMedals }, A.img('left_arrow', 'bi')),
    ], 'medal-view');
    if (tier && !isCalm()) setTimeout(() => confetti(), 500);
  }

  /* ---------- cofres de personajes ----------
     Al principio hay pocos personajes; cada nivel superado por primera vez da un cofre
     con un personaje al azar de los que faltan. Siempre toca algo y nunca se pierde nada. */
  // Los perfiles con avatares antiguos (emoji) empiezan de cero con los personajes nuevos.
  // Si se retira un personaje o cambian los iniciales, se ajusta sin perder lo que ya tenían.
  function migrateAvatars(p) {
    if (!p) return;
    const st = window.AVATARS.slice(0, window.STARTER_AVATARS);
    const known = (a) => window.AVATARS.includes(a);
    const before = JSON.stringify([p.avatar, p.unlocked]);
    if (!/^av_/.test(p.avatar || '') || (p.unlocked || []).some((a) => !/^av_/.test(a))) p.unlocked = st.slice();
    if (p.unlocked) {
      p.unlocked = p.unlocked.filter(known);
      st.forEach((a) => { if (!p.unlocked.includes(a)) p.unlocked.push(a); });
      p.chests = Math.min(p.chests || 0, lockedAvatars(p).length);
    }
    if (!known(p.avatar)) p.avatar = st[Math.floor(Math.random() * st.length)];
    if (JSON.stringify([p.avatar, p.unlocked]) !== before) window.Store.save();
  }
  window.Store.data.profiles.forEach(migrateAvatars);
  function ensureAvatars(p) {
    migrateAvatars(p);
    if (!p.unlocked) {
      p.unlocked = window.AVATARS.slice(0, window.STARTER_AVATARS);
      if (!p.unlocked.includes(p.avatar)) p.unlocked.push(p.avatar);
      // Para quien ya jugaba: cofres por los niveles que ya había superado (máx. 10)
      p.chests = Math.min(levelsWith(p, (lv) => lv.passed), 10, lockedAvatars(p).length);
      window.Store.save();
    }
    return p.unlocked;
  }
  function lockedAvatars(p) { return window.AVATARS.filter((a) => !(p.unlocked || []).includes(a)); }
  function showChest(onClose) {
    const p = profile();
    ensureAvatars(p);
    let opened = false;
    const chest = A.chest('chest-big');
    const stage = h('div', { class: 'chest-stage' }, h('div', { class: 'chest-rays' }), chest);
    const info = h('div', { class: 'chest-info' }, t('chestTap'));
    const actions = h('div', { class: 'row' });
    // El premio se elige y se carga ya, mientras mira el cofre: así sale de golpe y sin tirones al abrirlo.
    const pool0 = lockedAvatars(p);
    const prize = pool0.length ? pool0[Math.floor(Math.random() * pool0.length)] : null;
    const prizeEl = prize ? h('div', { class: 'chest-prize' }, h('span', { class: 'prize-aura', 'aria-hidden': 'true' }), A.avatar(prize)) : null;
    const prizeImg = prizeEl && prizeEl.querySelector('img');
    const ready = prizeImg && prizeImg.decode ? prizeImg.decode().catch(() => {}) : Promise.resolve();
    const open = () => {
      if (opened || !(p.chests > 0)) return;
      if (!prize || !lockedAvatars(p).includes(prize)) { if (!lockedAvatars(p).length) { p.chests = 0; window.Store.save(); } return; }
      opened = true;
      p.unlocked.push(prize);
      p.chests--;
      p.stats.chests = (p.stats.chests || 0) + 1;
      window.Store.save();
      chest.classList.add('open');
      stage.classList.add('opened');
      window.Sound.fanfare();
      const wait = new Promise((res) => setTimeout(res, 650));
      Promise.all([wait, Promise.race([ready, new Promise((res) => setTimeout(res, 900))])]).then(() => {
        // El personaje sale de dentro del cofre, sube, se amplía y se queda con un aura suave.
        stage.appendChild(prizeEl);
        // El confeti, cuando ya ha subido: si cae a la vez, en móviles modestos la subida da tirones.
        if (!isCalm()) setTimeout(() => confetti(), 1250);
        info.replaceChildren(h('b', null, t('newAvatar')));
        actions.replaceChildren(...[
          h('button', { class: 'btn primary' + REC, onclick: () => {
            p.avatar = prize; flags(p).newLook = true; window.Store.save();
            closeOverlay(); (onClose || showMap)(); showMedalToasts(checkMedals());
          } }, h('span', { class: 'bi avatar-bi' }, A.avatar(prize)), h('span', null, t('useNow'))),
          p.chests > 0 ? h('button', { class: 'btn', onclick: () => showChest(onClose) }, A.chest('bi'), h('span', { class: 'lbl' }, t('openAnother'))) : null,
          h('button', { class: 'btn ghost', onclick: () => { closeOverlay(); (onClose || showMap)(); } }, '✔')].filter(Boolean));
      });
    };
    chest.addEventListener('click', open);
    openOverlay([
      h('div', { class: 'modal-title' }, t('chestTitle')),
      stage, info, actions,
    ], 'chest-modal');
  }

  /* ---------- Mis difíciles: las operaciones que más falla, de cualquier tabla ---------- */
  // Tiempo de cada operación acertada (media que se va actualizando), para saber cuáles cuestan aunque no se fallen.
  function recordTime(n, k, ms) {
    if (!(ms > 300) || ms > 60000) return;
    const s = profile().stats;
    const key = n + 'x' + k;
    s.times = s.times || {};
    s.times[key] = s.times[key] ? Math.round(s.times[key] * 0.65 + ms * 0.35) : Math.round(ms);
    if (ms < 2000) s.fast = (s.fast || 0) + 1;
  }
  // Las difíciles: las que falla y las que le cuestan bastante más tiempo que las demás.
  function hardScores(p) {
    const err = p.stats.errors || {};
    const times = p.stats.times || {};
    const vals = Object.values(times).sort((a, b) => a - b);
    const med = vals.length >= 8 ? vals[Math.floor(vals.length / 2)] : 0;
    const best = {};
    new Set([...Object.keys(err), ...Object.keys(times)]).forEach((key) => {
      const [n, k] = key.split('x').map(Number);
      if (!(n >= 1 && n <= 10 && k >= 1 && k <= 10)) return;
      const tm = times[key] || 0;
      const slow = med && tm >= 3000 && tm >= med * 1.5 ? tm / med - 1 : 0;
      // Los fallos van siempre por delante; las lentas solo rellenan si faltan.
      const sc = (err[key] || 0) * 100 + Math.min(slow, 10);
      if (sc <= 0) return;
      const id = Math.min(n, k) + 'x' + Math.max(n, k); // 7 × 8 y 8 × 7 cuentan como la misma
      if (!best[id] || best[id].sc < sc) best[id] = { n, k, sc };
    });
    return Object.values(best).sort((a, b) => b.sc - a.sc);
  }
  // Siempre 3 como máximo; con menos de 3 no hay repaso.
  function hardPairs(p, max) {
    const all = hardScores(p);
    if (all.length < 3) return [];
    return all.slice(0, 3).map((x) => [x.n, x.k]);
  }
  // Repaso de una tabla entera, en orden, sin tiempo y con la tabla a mano por si se atasca.
  function startTableReview(n) {
    startRound(n, profile().progress[n].levels[2].passed ? 2 : 1, { review: true, ops: range(1, 10) });
  }
  function startHard(max) {
    const pairs = shuffle(hardPairs(profile(), max));
    if (!pairs.length) return showMap();
    startRound(pairs[0][0], 2, { review: true, hard: true, ops: pairs.map((x) => x[1]), ns: pairs.map((x) => x[0]) });
  }
  // La tortuga viene sola a proponer el repaso cada 3 partidas; si desde el último aviso no ha fallado
  // ninguna, espera a 5. Nunca nada más abrir el juego.
  const TURTLE_EVERY = 3, TURTLE_CLEAN = 5, TABLE_EVERY = 6, TABLE_SAME = 12;
  const errTotal = (p) => Object.values((p.stats && p.stats.errors) || {}).reduce((a, b) => a + b, 0);
  // ¿Toca ya la tortuga? El botón del repaso en el mapa también solo sale cuando toca.
  function turtleDue(p) {
    if (!p || (p.rounds || 0) < 3) return false;
    const every = p.turtleErr == null || errTotal(p) > p.turtleErr ? TURTLE_EVERY : TURTLE_CLEAN;
    return (p.rounds || 0) - (p.turtleAt || 0) >= every;
  }
  function maybeTurtle(p) {
    if (!turtleDue(p)) return false;
    const errs = errTotal(p);
    // Cada 6 partidas como mucho, si una tabla se le resiste, la tortuga propone repasarla entera.
    // Si no le hace caso, esa misma tabla no se vuelve a proponer hasta 12 partidas después.
    const rounds = p.rounds || 0;
    const wt = weakTable(p);
    const tn = p.tableNudge || { at: -99, n: 0 };
    if (wt && rounds - tn.at >= TABLE_EVERY && !(wt === tn.n && rounds - tn.at < TABLE_SAME)) {
      p.turtleAt = rounds;
      p.turtleErr = errs;
      p.tableNudge = { at: rounds, n: wt };
      window.Store.save();
      const msg = t('turtleTable', { name: p.name, n: wt });
      const id = setTimeout(() => {
        if (overlay.classList.contains('open') || !document.querySelector('.screen-map')) return;
        window.Sound.tap();
        openOverlay([
          h('div', { class: 'turtle-nudge' }, A.turtle('tn-turtle', 'calm'), h('div', { class: 'tn-bubble' }, msg)),
          h('div', { class: 'tn-ops' }, h('span', { class: 'tn-op tn-table', style: icStyle(wt) }, A.theme(wt, 'tn-theme'), '×' + wt)),
          h('div', { class: 'row' },
            h('button', { class: 'btn ghost', onclick: () => { window.Sound.tap(); closeOverlay(); } }, t('notNow')),
            h('button', { class: 'btn primary' + REC, onclick: () => { closeOverlay(); startTableReview(wt); } }, A.turtle('bi', 'calm'), h('span', null, t('go')))),
        ], 'turtle-modal');
        window.Voice.say(msg);
      }, 900);
      cleanupFns.push(() => clearTimeout(id));
      return true;
    }
    const pairs = hardPairs(p);
    if (!pairs.length) return false;
    p.turtleAt = rounds;
    p.turtleErr = errs;
    window.Store.save();
    const id = setTimeout(() => {
      if (overlay.classList.contains('open') || !document.querySelector('.screen-map')) return;
      window.Sound.tap();
      openOverlay([
        h('div', { class: 'turtle-nudge' }, A.turtle('tn-turtle', 'calm'),
          h('div', { class: 'tn-bubble' }, t('turtleNudge', { name: p.name }))),
        h('div', { class: 'tn-ops' }, pairs.map(([n, k]) => h('span', { class: 'tn-op' }, n + ' × ' + k))),
        h('div', { class: 'row' },
          h('button', { class: 'btn ghost', onclick: () => { window.Sound.tap(); closeOverlay(); } }, t('notNow')),
          h('button', { class: 'btn primary' + REC, onclick: () => { closeOverlay(); startHard(); } }, A.turtle('bi', 'calm'), h('span', null, t('go')))),
      ], 'turtle-modal');
      window.Voice.say(t('turtleNudge', { name: p.name }));
    }, 900);
    cleanupFns.push(() => clearTimeout(id));
    return true;
  }
  function showHardResult(r, errors, medals) {
    screen(h('div', { class: 'screen screen-result hard-result' },
      h('div', { class: 'result-head' }, A.turtle('head-obj', 'calm'), h('span', null, t('hardTitle'))),
      h('div', { class: 'result-line' },
        h('span', { class: 'chip good' }, '✔ ' + (r.results.length - errors.length)),
        errors.length ? h('span', { class: 'chip bad' }, '✖ ' + errors.length) : null),
      mascot('turtle', errors.length ? t('turtleCalm') : t('hardDone'), { pose: errors.length ? 'talk' : 'party' }),
      h('div', { class: 'actions' },
        // Ya se ha hecho el repaso: sin «Otra vez» y sin resaltar nada.
        h('button', { class: 'btn primary', 'aria-label': t('map'), onclick: showMap }, window.ART.icon('map', 'bi'), h('span', { class: 'lbl' }, t('map'))))));
    if (!errors.length) window.Sound.win();
    showMedalToasts(medals);
  }

  /* ---------- Isla del caos ----------
     Se abre al conquistar las 10 islas. Multiplicaciones mezcladas de todas las tablas (casi nunca ×1 ni ×10),
     3 vidas y un tiempo para conseguir X aciertos. Los niveles no se acaban: cada uno pide algo más
     y, a partir del nivel 7, aparecen preguntas con hueco (7 × _ = 56). */
  let chaos = null;
  // Nuevo mundo, dos islas: 'h' = Isla del Caos (la de siempre, datos en p.chaos) y 'c' = Cristal (del revés, en p.crystal).
  let chaosIsle = 'h';
  const isleOf = (isle) => isle || chaosIsle;
  function chaosData(p, isle) {
    const k = isleOf(isle) === 'c' ? 'crystal' : 'chaos';
    if (!p[k]) p[k] = { level: 1, best: 0, bestStreak: 0, plays: 0 };
    return p[k];
  }
  const chaosOpen = (p) => conqueredCount(p) >= 10;
  const CRYSTAL_AT = 15;
  // Quien ya la abrió (cuando se abría en el nivel 10) la conserva.
  const crystalOpen = (p) => chaosOpen(p) && (((p.chaos && p.chaos.best) || 0) >= CRYSTAL_AT || !!(p.crystal && (p.crystal.best || p.crystal.intro)));
  const isleName = (isle) => t(isleOf(isle) === 'c' ? 'isleCrystal' : 'isleHurricane');
  const isleImg = (isle) => (isleOf(isle) === 'c' ? 'isle_crystal' : 'isle_chaos');
  const isleIcon = (isle) => (isleOf(isle) === 'c' ? 'gem_stone' : 'cyclone');
  const isleCls = () => (chaosIsle === 'c' ? ' crystal' : '');
  // Mejor marca de cada nivel superado: vidas que quedaron (más es mejor) y, a igualdad, el tiempo (menos es mejor).
  const chaosScore = (cd, L) => (cd.scores && cd.scores[L]) || null;
  const betterScore = (a, b) => !b || a.lives > b.lives || (a.lives === b.lives && a.ms < b.ms);
  function scoreEl(sc, cls) {
    return h('span', { class: 'cscore ' + (cls || '') },
      h('span', { class: 'cscore-h' }, range(1, sc.max || 3).map((i) => A.img(i <= sc.lives ? 'red_heart' : 'broken_heart', 'heart'))),
      h('b', null, Math.max(1, Math.round(sc.ms / 1000)) + ' s'));
  }
  const chaosBest = (p) => (p.chaos && p.chaos.best) || 0;
  const CH_CACHE = [null];
  // Escala gradual: lo que antes era el nivel 16 llega ahora hacia el 25.
  // En Cristal hay que pensar al revés: un 25 % más de tiempo por respuesta.
  function chaosCfg(L, isle) {
    const b = chaosCfgH(L);
    if (isleOf(isle) !== 'c') return b;
    return Object.assign({}, b, { spa: b.spa * 1.25, secs: Math.floor(b.target * b.spa * 1.25) });
  }
  function chaosCfgH(L) {
    while (CH_CACHE.length <= L) {
      const n = Math.max(1, CH_CACHE.length);
      // Tiempo por respuesta: de 6,5 s baja suave a 2,5 s (nivel 25), 2,2 s (nivel 40) y 2 s (nivel 60).
      const spa = n <= 25 ? 6.5 * Math.pow(2.5 / 6.5, (n - 1) / 24)
        : n <= 40 ? 2.5 - (0.3 * (n - 25)) / 15 : Math.max(2, 2.2 - (0.2 * (n - 40)) / 20);
      // Preguntas: una más cada 5 niveles hasta el 40; luego una más cada 2, sin final.
      const target = n <= 40 ? 10 + Math.floor((n - 1) / 5) : 17 + Math.floor((n - 40) / 2);
      // Vidas: 3 hasta el 19, 2 hasta el 34, 1 desde el 35.
      const lives = n < 20 ? 3 : n < 35 ? 2 : 1;
      const secs = Math.floor(target * spa);
      const tables = n === 1 ? [2, 3, 4, 5] : n <= 4 ? range(2, 4 + n) : range(2, 9);
      const gap = n < 10 ? 0 : Math.min(0.08 + 0.015 * (n - 10), 0.5);
      CH_CACHE.push({ target, spa, lives, secs, tables, gap, gapFirst: n >= 20 });
    }
    return CH_CACHE[L];
  }
  const chaosSecs = (cfg) => (isCalm() ? Math.round(cfg.secs * 1.5) : cfg.secs);
  // Rangos: cambian cada 3 niveles superados y, tras «Leyenda del caos», siguen con II, III…
  const rankIdx = (best) => Math.floor(best / 3) + 1;
  function rankName(best) {
    const i = rankIdx(best);
    if (i <= 7) return t('rank_' + i);
    const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const n = i - 6;
    return t('rank_7') + ' ' + (n <= 10 ? R[n] : n);
  }
  function chaosArt(cls, isle) {
    return h('span', { class: 'chaos-art ' + (cls || '') }, A.img(isleImg(isle), 'ca-isle'));
  }
  function chaosMapBtn(p) {
    if (!chaosOpen(p)) {
      return h('div', { class: 'chaos-btn locked' }, A.img('locked', 'cb-lock'),
        h('span', { class: 'cb-txt' }, h('b', null, '? ? ?'), h('small', null, t('chaosLocked'))));
    }
    const cd = chaosData(p, 'h');
    const co = crystalOpen(p);
    const cc = co ? chaosData(p, 'c') : null;
    return h('button', { class: 'chaos-btn' + (co ? ' two' : '') + (cd.best && (!co || cc.intro2) ? '' : REC), onclick: () => { window.Sound.tap(); cloudWipe('l', showNewWorld); } },
      h('span', { class: 'cb-arts' }, chaosArt('cb-art', 'h'), co ? chaosArt('cb-art cb-art2', 'c') : null),
      h('span', { class: 'cb-txt' }, h('b', null, t('chaosIslands'))),
      h('span', { class: 'cb-go' }, '➜'));
  }
  // Nubes que cruzan la pantalla para viajar entre mundos: hacia la izquierda al ir al Nuevo mundo,
  // hacia la derecha al volver. A mitad de camino, cuando tapan todo, cambia la pantalla. Tocar la salta.
  function cloudWipe(dir, swap) {
    if (isCalm()) { swap(); return; }
    let done = false;
    const go = () => { if (!done) { done = true; swap(); if (w) w.style.pointerEvents = 'none'; } };
    // Banco de nubes denso: [alto (vmax), tamaño (vmax), retraso (s), sin uso]
    const CW = [[-28, 90, 0, 0], [-12, 70, .1, 30], [2, 85, .04, 10], [16, 75, .14, 40], [28, 95, .02, 0], [42, 72, .12, 25],
      [55, 88, .06, 8], [68, 74, .16, 35], [-20, 60, .2, 60], [10, 62, .22, 70], [36, 64, .18, 62], [60, 60, .24, 68],
      [-4, 55, .28, 95], [24, 58, .3, 100], [48, 56, .26, 92]];
    let w = null;
    w = h('div', { class: 'cloud-wipe to-' + dir, 'aria-hidden': 'true' },
      h('span', { class: 'cw-haze' }),
      CW.map(([y, sz, dl]) => h('span', { class: 'cw-c', style: `top:${y}vmax;width:${sz}vmax;height:${sz * 0.66}vmax;animation-delay:${dl}s` }, A.img('cloud'))));
    w.addEventListener('click', () => { go(); w.remove(); });
    document.body.appendChild(w);
    window.Sound.wind(dir);
    setTimeout(go, 700);
    setTimeout(() => w.remove(), 1750);
  }
  // Nuevo mundo: un mar al atardecer con la Isla del Caos y la de Cristal (esta con candado hasta el nivel 15 de la del Caos).
  // Destellos sobre la estela del sol (en % del escenario: x, y, retraso, tamaño).
  const NW_SPARKS = [[0, 0, 0, 1], [1, 7, 1.1, .8], [2, 15, .5, 1.1], [3, 24, 1.7, .9], [4, 33, .9, 1.2], [5, 43, 2.3, .8],
    [6, 53, .3, 1], [7, 63, 1.4, .9], [8, 74, 2.0, 1.1], [9, 86, .7, .8], [10, 96, 1.9, 1]];
  function showNewWorld() {
    const p = profile();
    const co = crystalOpen(p);
    const isle = (k) => {
      const cd = chaosData(p, k);
      const locked = k === 'c' && !co;
      const isNew = k === 'c' && co && !cd.intro2;
      return h(locked ? 'div' : 'button', { class: 'nw-isle nw-' + k + (locked ? ' locked' : '') + (isNew ? ' is-new' : ''),
        'aria-label': isleName(k),
        onclick: locked ? null : () => { window.Sound.tap(); showChaosHome(null, k); } },
        isNew ? h('span', { class: 'ip-new' }, t('isleNew')) : null,
        h('span', { class: 'nw-art' }, A.img(isleImg(k), 'nw-img'), locked ? A.img('locked', 'nw-lock') : null),
        h('span', { class: 'nw-tag' }, h('b', null, isleName(k)),
          h('small', null, locked ? t('crystalLocked') : t('chaosLevel', { n: cd.level }))));
    };
    screen(h('div', { class: 'screen screen-nw' },
      h('div', { class: 'nw-sky', 'aria-hidden': 'true' }, h('div', { class: 'nw-stage' },
        h('span', { class: 'nw-water' }), h('span', { class: 'nw-rays' }), h('span', { class: 'nw-halo' }),
        ...NW_SPARKS.map(([x, y, d, s]) => h('i', { class: 'nw-spark', style: `--x:${x}%;--y:${y}%;--d:${d}s;--s:${s}` })))),
      topBar(() => cloudWipe('r', showMap)),
      h('h2', { class: 'nw-title' }, t('chaosIslands')),
      h('div', { class: 'nw-sea' }, isle('h'), isle('c'))));
  }
  function showCrystalIntro() {
    const p = profile();
    chaosData(p, 'c').intro = true;
    window.Store.save();
    window.Sound.fanfare();
    confetti();
    openOverlay([
      h('div', { class: 'celebrate-title' }, t('crystalAppear')),
      chaosArt('chaos-art-big', 'c'),
      h('p', { class: 'chaos-intro-txt' }, t('crystalIntro')),
      h('button', { class: 'btn primary' + REC, onclick: () => { closeOverlay(); showChaosHome(null, 'c'); } },
        A.img('gem_stone', 'bi'), h('span', null, t('isleCrystal'))),
    ], 'chaos-modal crystal');
    window.Voice.say(t('crystalAppear') + ' ' + t('crystalIntro'));
  }
  function showChaosIntro() {
    const p = profile();
    chaosIsle = 'h';
    chaosData(p).intro = true;
    window.Store.save();
    window.Sound.fanfare();
    openOverlay([
      h('div', { class: 'celebrate-title' }, t('chaosAppear')),
      chaosArt('chaos-art-big'),
      h('p', { class: 'chaos-intro-txt' }, t('chaosIntro')),
      h('button', { class: 'btn primary' + REC, onclick: () => { closeOverlay(); showChaosHome(null, 'h'); } },
        A.img('cyclone', 'bi'), h('span', null, t('isleHurricane'))),
    ], 'chaos-modal');
    window.Voice.say(t('chaosAppear') + ' ' + t('chaosIntro'));
  }
  // Cielo de tormenta (nubes, remolino y destello): misterioso pero amable.
  function chaosSky(withSwirl) {
    return h('div', { class: 'chaos-sky', 'aria-hidden': 'true' },
      A.img('cloud', 'csky-cloud c1'), A.img('cloud', 'csky-cloud c2'), A.img('cloud', 'csky-cloud c3'),
      withSwirl ? h('div', { class: 'csky-swirl' }) : null,
      h('div', { class: 'csky-flash' }));
  }
  function chaosFlash() {
    const f = document.querySelector('.csky-flash');
    if (!f || isCalm()) return;
    f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  }
  // Camino en espiral que sube por el remolino: una piedra por nivel, desde el 1. Se puede deslizar para
  // ver todo el avance; al abrir, se centra en el nivel actual. Por arriba se pierde entre la niebla.
  const CP_W = 340, CP_STEP = 66, CP_BASE = 60, CP_TOP = 70;
  function chaosPath(cd, p, sel, onPick) {
    const L = cd.level;
    // El camino llega al menos hasta el próximo cromo, para que se vea el objetivo.
    const nextCard = CHAOS_CARDS.find((x, i) => !hasChaosCard(p, i + 1));
    const N = Math.max(L + 4, nextCard || 0);
    const H = CP_BASE + (N - 1) * CP_STEP + CP_TOP;
    const pts = range(1, N).map((n) => {
      const j = n - 1;
      return { n, x: CP_W / 2 + (62 + 16 * Math.sin(j * 0.45)) * Math.sin(j * 1.35 + 0.5), y: H - CP_BASE - j * CP_STEP };
    });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + CP_W + ' ' + H);
    svg.setAttribute('width', CP_W);
    svg.setAttribute('height', H);
    svg.setAttribute('class', 'cpath-line');
    const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    pl.setAttribute('points', [{ x: CP_W / 2, y: H + 10 }].concat(pts).map((q) => q.x.toFixed(1) + ',' + q.y.toFixed(1)).join(' '));
    svg.appendChild(pl);
    // El avatar va al lado de su piedra, hacia donde no están la anterior ni la siguiente: así ni tapa ni lo tapan.
    const avSide = (q) => {
      const nb = [pts[q.n - 2], pts[q.n]].filter(Boolean);
      const mid = nb.length ? nb.reduce((a, b) => a + b.x, 0) / nb.length : CP_W / 2;
      const pref = mid > q.x ? 'av-l' : 'av-r';
      // En móvil solo se ve la franja 20–320 del camino: si en ese lado no cabe el avatar, va al otro.
      const roomL = q.x - 20, roomR = 320 - q.x, need = 90;
      if (pref === 'av-l' && roomL < need) return roomR >= need || roomR > roomL ? 'av-r' : 'av-l';
      if (pref === 'av-r' && roomR < need) return roomL >= need || roomL > roomR ? 'av-l' : 'av-r';
      return pref;
    };
    const stones = pts.map((q) => {
      const st = q.n < L ? 'done' : q.n === L ? 'now' : 'next';
      const ahead = q.n - L;
      const sc = st === 'done' ? chaosScore(cd, q.n) : null;
      const can = q.n <= L;
      return h(can ? 'button' : 'div', {
        class: 'cstone ' + st + (q.n === sel ? ' sel' : ''), 'data-n': q.n,
        'aria-label': can ? t('chaosLevel', { n: q.n }) : null,
        style: { left: q.x + 'px', top: q.y + 'px', opacity: CHAOS_CARDS.includes(q.n) && q.n > L ? 1 : ahead >= 3 ? (ahead === 3 ? 0.7 : 0.4) : 1 },
        onclick: can ? () => onPick(q.n) : null },
        h('b', null, q.n),
        st === 'done' ? h('span', { class: 'cs-ok' }, '✔') : null,
        sc ? h('span', { class: 'cs-hearts' }, range(1, sc.max || 3).map((i) => h('i', { class: i <= sc.lives ? 'on' : '' }))) : null,
        st === 'now' ? h('span', { class: 'cs-av av-medal ' + avSide(q), style: '--mc:' + (chaosIsle === 'c' ? '#2f8fc9' : '#6b3fd6') }, A.avatar(p.avatar)) : null,
        // En la piedra que da un cromo, una cartita (si aún no lo tiene).
        // Cromo de ese nivel: se queda en su piedra para siempre; si ya es suyo, quieto y con su marca.
        CHAOS_CARDS.includes(q.n)
          ? h('span', { class: 'cs-cc ' + CC_TIER[CHAOS_CARDS.indexOf(q.n) + 1] + (hasChaosCard(p, CHAOS_CARDS.indexOf(q.n) + 1) ? ' got' : '') },
            A.img((chaosIsle === 'c' ? 'crystalcard_' : 'chaoscard_') + (CHAOS_CARDS.indexOf(q.n) + 1))) : null);
    });
    const inner = h('div', { class: 'cpath-in', style: { height: H + 'px' } },
      h('div', { class: 'cpath-funnel' }),
      svg, stones);
    const sc = h('div', { class: 'cpath' }, inner);
    // La isla va fija debajo del camino: siempre se ve, aunque el camino suba con los niveles.
    const wrap = h('div', { class: 'cpath-wrap' }, sc, A.img(isleImg(), 'cpath-base'));
    // Centrar en el nivel actual (algo por debajo de la mitad, para ver lo que viene).
    const cur = pts[(sel || L) - 1];
    const card = nextCard ? pts[nextCard - 1] : null;
    requestAnimationFrame(() => {
      const hgt = sc.clientHeight;
      let top = cur.y - hgt * 0.58;
      // Si el próximo cromo está cerca, se sube lo justo para verlo sin perder de vista la piedra actual.
      if (card) top = Math.max(cur.y - hgt + 90, Math.min(top, card.y - 60));
      sc.scrollTop = Math.max(0, top);
    });
    return wrap;
  }
  function showChaosHome(sel, isle) {
    if (isle) chaosIsle = isle;
    const p = profile();
    const cd = chaosData(p);
    if (chaosIsle === 'c' && !cd.intro2) { cd.intro2 = true; window.Store.save(); }
    sel = Math.min(Math.max(1, sel || cd.level), cd.level);
    const side = h('div', { class: 'chaos-side' });
    const fillSide = () => {
      const cfg = chaosCfg(sel);
      const sc = chaosScore(cd, sel);
      side.replaceChildren(
        h('div', { class: 'chaos-goal' + (sel < cd.level ? ' replay' : '') },
          h('div', { class: 'cg-level' }, t('chaosLevel', { n: sel })),
          h('div', { class: 'cg-txt' }, A.img('bullseye', 'tiny'), t('chaosGoal', { c: cfg.target, s: chaosSecs(cfg) })),
          h('div', { class: 'cg-lives' + (cfg.lives < 3 ? ' few' : ''), 'aria-label': t('lives') + ': ' + cfg.lives }, range(1, cfg.lives).map(() => A.img('red_heart', 'heart'))),
          sc ? h('div', { class: 'cg-best' }, A.img('trophy', 'tiny'), h('span', null, t('levelBest')), scoreEl(sc)) : null),
        // El botón de jugar va justo debajo del objetivo, sin tener que bajar.
        h('button', { class: 'btn primary big-go' + REC, onclick: () => startChaos(sel) }, t('go')));
    };
    // Marcas y consejo: fuera del panel de jugar (en el móvil, el panel queda fijo abajo).
    // El próximo cromo que se puede ganar, con su nivel.
    const nextCC = range(1, CHAOS_CARDS.length).find((i) => !hasChaosCard(p, i));
    const extra = h('div', { class: 'chaos-extra' },
      nextCC ? h('button', { class: 'chaos-next-card', onclick: () => { window.Sound.tap(); showChaosCard(nextCC, () => { closeOverlay(); }); } },
        chaosCardEl(nextCC, p, 'mini-next'),
        h('div', { class: 'cnc-txt' }, h('small', null, t('ccNext')), h('b', null, t('chaosLevel', { n: CHAOS_CARDS[nextCC - 1] })))) : null,
      cd.best || cd.bestStreak ? h('div', { class: 'chaos-recs' },
        h('span', { class: 'chip' }, A.img('trophy', 'chip-icon'), t('chaosBest') + ': ', h('b', null, cd.best)),
        h('span', { class: 'chip' }, A.img('fire', 'chip-icon'), t('chaosBestStreak') + ': ', h('b', null, cd.bestStreak || 0))) : null,
      cd.level > 1 ? h('div', { class: 'chaos-tip' }, t('chaosReplayTip')) : null);
    const pick = (n) => {
      window.Sound.tap();
      sel = n;
      document.querySelectorAll('.cstone.sel').forEach((e) => e.classList.remove('sel'));
      const b = document.querySelector('.cstone[data-n="' + n + '"]');
      if (b) b.classList.add('sel');
      fillSide();
      const cfg = chaosCfg(sel);
      window.Voice.say(t('chaosLevel', { n: sel }) + '. ' + t('chaosGoal', { c: cfg.target, s: chaosSecs(cfg) }));
    };
    fillSide();
    screen(h('div', { class: 'screen screen-chaos' + isleCls() },
      chaosSky(false),
      topBar(showNewWorld),
      h('div', { class: 'chaos-hero' },
        h('h2', { class: 'chaos-title' }, isleName()),
        chaosIsle === 'h' ? h('div', { class: 'chaos-rank' }, A.img('anchor', 'tiny'), h('span', null, rankName(cd.best)))
          : null),
      h('div', { class: 'chaos-main' }, chaosPath(cd, p, sel, pick), h('div', { class: 'chaos-col' }, side, extra))));
    const cfg = chaosCfg(sel);
    window.Voice.say(t('chaosLevel', { n: sel }) + '. ' + t('chaosGoal', { c: cfg.target, s: chaosSecs(cfg) }));
  }

  function chaosQuestion(cs, p) {
    const cfg = cs.cfg;
    const hard = hardPairs(p);
    for (let tries = 0; tries < 40; tries++) {
      let n, k;
      if (hard.length && Math.random() < 0.25) [n, k] = hard[Math.floor(Math.random() * Math.min(hard.length, 12))];
      else {
        n = Math.random() < 0.05 ? (Math.random() < 0.5 ? 1 : 10) : cfg.tables[Math.floor(Math.random() * cfg.tables.length)];
        k = Math.random() < 0.06 ? (Math.random() < 0.5 ? 1 : 10) : 2 + Math.floor(Math.random() * 8);
      }
      const id = Math.min(n, k) + 'x' + Math.max(n, k);
      if (cs.recent.includes(id) && tries < 39) continue;
      cs.recent.push(id);
      if (cs.recent.length > 8) cs.recent.shift();
      const swap = Math.random() < 0.5;
      const a = swap ? k : n;
      const b = swap ? n : k;
      if (chaosIsle === 'c') {
        // Cristal, del revés: primero solo multiplicaciones con hueco (7 × ? = 56; ? × 8 = 48 desde el nivel 3).
        // La división (56 ÷ 7 = ?) entra en el nivel 10 con un 15 % y sube poco a poco hasta el 85 % (nivel 35);
        // desde el 36, solo divisiones: ahí está la dificultad de la isla.
        const divP = cs.L < 10 ? 0 : cs.L >= 36 ? 1 : 0.15 + ((cs.L - 10) * 0.7) / 25;
        const g = Math.random() < divP ? 3 : cs.L >= 3 && Math.random() < 0.5 ? 1 : 2;
        return { n, k, a, b, c: n * k, gap: g, ans: g === 1 ? a : b };
      }
      let gap = 0; // 0 = falta el resultado; 1 = falta el primer número; 2 = falta el segundo; 3 = división (c ÷ a)
      if (Math.random() < cfg.gap) gap = cfg.gapFirst && Math.random() < 0.5 ? 1 : 2;
      return { n, k, a, b, c: n * k, gap, ans: gap === 0 ? n * k : gap === 1 ? a : b };
    }
  }
  function chaosChoices(q) {
    if (!q.gap) return choiceOptions(q.n, q.k);
    const opts = [q.ans];
    shuffle([q.ans + 1, q.ans - 1, q.ans + 2, q.ans - 2]).forEach((v) => { if (opts.length < 3 && v >= 1 && v <= 10) opts.push(v); });
    return shuffle(opts);
  }
  // Pista con estrategia para la tabla «más útil» de la operación (×9, ×5, ×2…).
  function strategyHint(n, k) {
    const s = [9, 5, 2, 4, 8, 6, 3, 7].find((x) => x === n || x === k);
    if (!s) return null;
    const o = s === n ? k : n;
    if (o === 1 || o === 10) return null;
    return t('hint' + s, { k: o, c: s * o, d: 2 * o, q: 4 * o, t: 10 * o, f: 5 * o });
  }
  function hintEl(text) {
    return h('div', { class: 'comm-hint' }, A.turtle('hint-turtle', 'point'), h('span', null, text));
  }

  function startChaos(lvl) {
    const p = profile();
    const cd = chaosData(p);
    const L = Math.min(Math.max(1, typeof lvl === 'number' ? lvl : cd.level), cd.level);
    const cfg = chaosCfg(L);
    chaos = {
      L, cfg, limit: chaosSecs(cfg) * 1000, ok: 0, lives: cfg.lives, wrong: [], lost: 0, streak: 0, best: 0, fails: 0,
      elapsed: 0, last: performance.now(), locked: false, done: false, input: '', recent: [], q: null, choiceMode: !!p.choices,
    };
    cd.plays = (cd.plays || 0) + 1;
    p.lastPlayed = Date.now();
    window.Store.save();

    const heartsEl = h('div', { class: 'chaos-hearts', 'aria-label': t('lives') }, range(1, cfg.lives).map(() => A.img('red_heart', 'heart')));
    const countEl = h('div', { class: 'chaos-count' });
    const countBar = h('div', { class: 'chaos-cbar' }, h('div', { class: 'chaos-cbar-fill' }));
    const streakEl = h('div', { class: 'chaos-streak' });
    const timerEl = h('div', { class: 'timer countdown' });
    const timerBar = h('div', { class: 'tbar' }, h('div', { class: 'tbar-fill' }));
    const questionEl = h('div', { class: 'question' });
    const answerEl = h('div', { class: 'answer', 'aria-live': 'polite' });
    const solutionEl = h('div', { class: 'solution' });
    const feedbackEl = h('div', { class: 'feedback' });
    const choicesEl = h('div', { class: 'choices' });
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✔'];
    const pad = chaos.choiceMode ? choicesEl : h('div', { class: 'keypad' }, keys.map((k) => h('button', {
      class: 'key' + (k === '✔' ? ' ok' : k === '⌫' ? ' del' : ''),
      'aria-label': k === '⌫' ? t('erase') : k === '✔' ? t('check') : k,
      onclick: () => chaosPress(k),
    }, k)));
    chaos.ui = { heartsEl, countEl, countBar, streakEl, timerEl, timerBar, questionEl, answerEl, solutionEl, feedbackEl, choicesEl };

    screen(h('div', { class: 'screen screen-game chaos-game' + isleCls() },
      chaosSky(true),
      h('header', { class: 'game-top' },
        h('button', { class: 'icon-btn', 'aria-label': t('back'), onclick: () => { chaos.done = true; showChaosHome(chaos.L); } }, '✖'),
        heartsEl,
        h('div', { class: 'timer-wrap' }, timerEl, timerBar),
        h('button', { class: 'icon-btn', 'aria-label': t('sound'), onclick: toggleSoundBtn }, A.img(p.settings.sound ? 'speaker_high_volume' : 'muted_speaker'))),
      h('div', { class: 'chaos-progress' }, A.img('bullseye', 'tiny'), countBar, countEl, streakEl),
      questionEl,
      feedbackEl,
      pad));

    keyHandler = chaos.choiceMode ? null : (e) => {
      if (/^[0-9]$/.test(e.key)) chaosPress(e.key);
      else if (e.key === 'Backspace') chaosPress('⌫');
      else if (e.key === 'Enter') chaosPress('✔');
    };
    const iv = setInterval(chaosTick, 100);
    cleanupFns.push(() => clearInterval(iv));
    chaosUpdateBar();
    chaosShowQuestion();
  }
  function chaosTick() {
    const cs = chaos;
    if (!cs || cs.done) return;
    const now = performance.now();
    if (!cs.locked && !overlay.classList.contains('open')) cs.elapsed += now - cs.last;
    cs.last = now;
    const left = Math.max(0, cs.limit - cs.elapsed);
    cs.ui.timerEl.textContent = '⏳ ' + Math.ceil(left / 1000);
    cs.ui.timerBar.firstChild.style.width = (left / cs.limit) * 100 + '%';
    cs.ui.timerEl.classList.toggle('hurry', left < 10000);
    if (left <= 0) chaosEnd('time');
  }
  function chaosUpdateBar() {
    const cs = chaos;
    cs.ui.countEl.textContent = cs.ok + '/' + cs.cfg.target;
    cs.ui.countBar.firstChild.style.width = Math.min(100, (100 * cs.ok) / cs.cfg.target) + '%';
    cs.ui.streakEl.replaceChildren(...(cs.streak >= 3 ? [A.img('fire', 'tiny'), h('b', null, cs.streak)] : []));
  }
  function chaosShowQuestion() {
    const cs = chaos;
    const p = profile();
    const q = cs.q = chaosQuestion(cs, p);
    q.at = cs.elapsed;
    const ui = cs.ui;
    cs.input = '';
    ui.answerEl.textContent = '';
    ui.answerEl.className = 'answer';
    ui.solutionEl.textContent = '';
    ui.solutionEl.className = 'solution';
    ui.feedbackEl.replaceChildren();
    const op = (s) => h('span', { class: 'operation' }, s);
    const eq = () => h('span', { class: 'eq' }, '=');
    if (q.gap === 0) ui.questionEl.replaceChildren(op(q.a + ' × ' + q.b), eq(), ui.answerEl, ui.solutionEl);
    else if (q.gap === 2) ui.questionEl.replaceChildren(op(q.a + ' ×'), ui.answerEl, ui.solutionEl, eq(), op(q.c));
    else if (q.gap === 3) ui.questionEl.replaceChildren(op(q.c + ' ÷ ' + q.a), eq(), ui.answerEl, ui.solutionEl);
    else ui.questionEl.replaceChildren(ui.answerEl, ui.solutionEl, op('× ' + q.b), eq(), op(q.c));
    ui.questionEl.classList.toggle('gap-q', q.gap === 1 || q.gap === 2);
    if (cs.choiceMode) {
      ui.choicesEl.replaceChildren(...chaosChoices(q).map((v) => h('button', { class: 'choice', 'data-v': v, onclick: (e) => {
        if (cs.locked || cs.done) return;
        cs.input = String(v); ui.answerEl.textContent = v;
        chaosSubmit();
        [...ui.choicesEl.children].forEach((b) => {
          if (+b.dataset.v === q.ans) b.classList.add('good'); else if (b === e.currentTarget) b.classList.add('bad');
        });
      } }, v)));
    }
    if (q.gap === 0) window.Voice.say(q.a + ' ' + t('times') + ' ' + q.b);
    else if (q.gap === 3) window.Voice.say(q.c + ' ' + t('divBy') + ' ' + q.a);
    cs.locked = false;
  }
  function chaosPress(k) {
    if (okWaiting && k === '✔') { okWaiting(); return; }
    const cs = chaos;
    if (!cs || cs.locked || cs.done) return;
    if (k === '⌫') cs.input = cs.input.slice(0, -1);
    else if (k === '✔') { if (cs.input !== '') chaosSubmit(); return; }
    else if (cs.input.length < 3) cs.input = (cs.input === '0' ? '' : cs.input) + k;
    window.Sound.tap();
    cs.ui.answerEl.textContent = cs.input;
  }
  function chaosRecord(q, ok) {
    const p = profile();
    const s = p.stats;
    s.answers++;
    const key = q.n + 'x' + q.k;
    s.tbl = s.tbl || {}; const tb = s.tbl[q.n] = s.tbl[q.n] || [0, 0]; tb[ok ? 0 : 1]++;
    pushRecent(s, q.n, ok);
    if (ok) {
      if (s.errors[key] > 0) { flags(p).fixed = true; s.fixed = (s.fixed || 0) + 1; s.errors[key]--; if (!s.errors[key]) delete s.errors[key]; }
      p.okOps = p.okOps || {}; p.okOps[key] = 1;
      s.correct++;
      s.streak = (s.streak || 0) + 1;
      s.bestStreak = Math.max(s.bestStreak || 0, s.streak);
    } else {
      s.streak = 0;
      s.errors[key] = (s.errors[key] || 0) + 1;
    }
    return s.errors[key] || 0;
  }
  function chaosAfter(fn, minMs) {
    const t0 = Date.now();
    const tick = () => {
      if (!chaos || chaos.done) return;
      const busy = 'speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending);
      if (busy && Date.now() - t0 < 9000) { const id = setTimeout(tick, 150); cleanupFns.push(() => clearTimeout(id)); return; }
      const id = setTimeout(fn, busy ? 0 : 200);
      cleanupFns.push(() => clearTimeout(id));
    };
    const id = setTimeout(tick, Math.max(0, minMs - 200));
    cleanupFns.push(() => clearTimeout(id));
  }
  function chaosSubmit() {
    const cs = chaos;
    const q = cs.q;
    const ui = cs.ui;
    const ok = parseInt(cs.input, 10) === q.ans;
    cs.locked = true;
    const errs = chaosRecord(q, ok);
    if (ok && !q.gap) recordTime(q.n, q.k, cs.elapsed - (q.at || 0));
    if (ok) {
      cs.ok++;
      cs.streak++;
      cs.best = Math.max(cs.best, cs.streak);
      window.Sound.correct();
      ui.answerEl.classList.add('good');
      if (cs.streak % 5 === 0) chaosFlash();
      chaosUpdateBar();
      const id = setTimeout(() => { if (cs.done) return; if (cs.ok >= cs.cfg.target) chaosEnd('win'); else chaosShowQuestion(); }, 450);
      cleanupFns.push(() => clearTimeout(id));
    } else {
      cs.lives--;
      cs.lost++;
      cs.wrong.push(q);
      cs.fails++;
      cs.streak = 0;
      chaosUpdateBar();
      window.Sound.wrong();
      ui.answerEl.classList.add('bad');
      ui.solutionEl.textContent = q.ans;
      ui.solutionEl.classList.add('show');
      const heart = ui.heartsEl.children[cs.lives];
      if (heart) heart.classList.add('lost');
      setTimeout(() => window.Voice.say(q.gap === 3 ? q.c + ' ' + t('divBy') + ' ' + q.a + ', ' + q.b : q.a + ' ' + t('times') + ' ' + q.b + ', ' + q.c), 300);
      // En el caos no hay explicaciones: solo la respuesta correcta, para no frenar el ritmo.
      waitOk(ui.feedbackEl, cs.lives <= 0 ? () => chaosEnd('lives') : chaosShowQuestion);
    }
    window.Store.save();
  }
  function chaosEnd(why) {
    const cs = chaos;
    if (!cs || cs.done) return;
    cs.done = true;
    const p = profile();
    const cd = chaosData(p);
    trackRound(p, null, why === 'win');
    const res = { why, L: cs.L, ok: cs.ok, target: cs.cfg.target, timeMs: Math.round(cs.elapsed), streak: cs.best, lives: Math.max(0, cs.lives), maxLives: cs.cfg.lives, wrong: cs.wrong };
    if (cs.best > (cd.bestStreak || 0)) {
      if (cd.bestStreak) res.newStreak = { prev: cd.bestStreak };
      cd.bestStreak = cs.best;
    }
    if (why === 'win') {
      const replay = cs.L < cd.level;
      const prevRank = rankIdx(cd.best);
      cd.best = Math.max(cd.best, cs.L);
      cd.level = Math.max(cd.level, cs.L + 1);
      if (chaosIsle === 'h' && rankIdx(cd.best) > prevRank) res.newRank = true;
      if (!cs.lost) { flags(p).chaosLives = true; const ck = chaosIsle === 'c' ? 'crystalClean' : 'chaosClean'; p.stats[ck] = (p.stats[ck] || 0) + 1; }
      const sc = { lives: res.lives, max: res.maxLives, ms: res.timeMs };
      const prev = chaosScore(cd, cs.L);
      if (betterScore(sc, prev)) {
        cd.scores = cd.scores || {};
        cd.scores[cs.L] = sc;
        if (prev) res.newLevelBest = prev;
      }
      res.levelBest = chaosScore(cd, cs.L);
      res.replay = replay;
      const ci = CHAOS_CARDS.indexOf(cs.L) + 1;
      if (ci && !replay && ccKept(p, chaosIsle) < ci) { res.chaosCard = ci; p.newCards = (p.newCards || 0) + 1; }
      // Los cofres solo por niveles nuevos, y como en las islas: uno cada 2-5 victorias (contador compartido).
      if (!replay && lockedAvatars(p).length > (p.chests || 0)) {
        if (!(p.chestIn > 0)) p.chestIn = 2 + Math.floor(Math.random() * 4);
        p.chestIn--;
        if (p.chestIn === 0) {
          p.chests = (p.chests || 0) + 1; res.chest = true;
          p.chestIn = 2 + Math.floor(Math.random() * 4);
        }
      }
    } else res.levelBest = chaosScore(cd, cs.L);
    window.Store.save();
    res.medals = checkMedals();
    showChaosResult(res);
  }
  function showChaosResult(res) {
    const win = res.why === 'win';
    const cd = chaosData(profile());
    const body = [
      win ? h('div', { class: 'chaos-win' }, t('chaosWin', { n: res.L }))
        : h('div', { class: 'timeup' }, res.why === 'time' ? '⏳ ' + t('timeUp') : t('chaosNoLives')),
      h('div', { class: 'result-line' },
        h('span', { class: 'chip good' }, '✔ ' + res.ok + '/' + res.target),
        h('span', { class: 'chip' }, A.img('fire', 'chip-icon'), res.streak),
        h('span', { class: 'chip' }, range(1, res.maxLives).map((i) => A.img(i <= res.lives ? 'red_heart' : 'broken_heart', 'chip-icon')))),
      res.wrong.length ? h('div', { class: 'error-ops' }, res.wrong.map((q) => h('span', { class: 'err-op' }, q.a + '×' + q.b))) : null,
      res.newLevelBest ? h('div', { class: 'record-banner' },
        h('span', { class: 'record-title' }, A.img('trophy', 'record-icon'), t('newLevelBest')),
        h('span', { class: 'record-sub' }, scoreEl(res.newLevelBest, 'old'), ' → ', scoreEl(res.levelBest))) :
      res.levelBest ? h('div', { class: 'cg-best res-best' }, A.img('trophy', 'tiny'), h('span', null, t('levelBest')), scoreEl(res.levelBest)) : null,
      res.newStreak ? h('div', { class: 'record-banner' },
        h('span', { class: 'record-title' }, A.img('fire', 'record-icon'), t('newBestStreak')),
        h('span', { class: 'record-sub' }, h('s', null, res.newStreak.prev), ' → ', h('b', null, res.streak))) : null,
      res.newRank ? h('div', { class: 'record-banner rank-banner' },
        h('span', { class: 'record-title' }, A.img('anchor', 'record-icon'), t('newRank')),
        h('span', { class: 'record-sub' }, h('b', null, rankName(cd.best)))) : null,
      res.chaosCard ? h('div', { class: 'new-card' },
        chaosCardEl(res.chaosCard, profile(), 'flip-in', () => showChaosCard(res.chaosCard, closeOverlay)),
        h('div', { class: 'new-card-txt' }, A.img('flower_playing_cards', 'tiny'), t('ccNew'))) : null,
      res.chest ? h('button', { class: 'chest-btn big' + REC, 'aria-label': t('chestTitle'), onclick: () => showChest(() => {
          closeOverlay();
          if (!profile().chests) document.querySelectorAll('.screen-result .chest-btn').forEach((b) => b.remove());
        }) },
        A.chest('chest-mini'), h('span', { class: 'lbl' }, t('chestTitle'))) : null,
      win ? mascot('parrot', res.newRank ? t('newRank') : t('parrotGreat'), { pose: 'party' }) : mascot('turtle', t('turtleCalm')),
    ];
    screen(h('div', { class: 'screen screen-result chaos-result' + isleCls() },
      chaosSky(false),
      h('div', { class: 'result-head' }, chaosArt('head-obj'), h('span', null, isleName()), h('span', { class: 'head-name lbl' }, t('chaosLevel', { n: res.L }))),
      body,
      h('div', { class: 'actions' },
        res.wrong.length ? h('button', { class: 'btn review-btn' + (win ? '' : REC), onclick: () => showChaosReview(res) },
          A.turtle('bi', 'calm'), h('span', null, t('reviewErrors'))) : null,
        h('button', { class: 'btn primary' + (win || !res.wrong.length ? REC : ''), onclick: () => startChaos(win ? res.L + 1 : res.L) },
          win ? A.img(isleIcon(), 'bi') : A.img('counterclockwise_arrows_button', 'bi'),
          h('span', { class: 'lbl' }, win ? t('chaosLevel', { n: res.L + 1 }) : t('retry'))),
        win ? h('button', { class: 'btn', 'aria-label': t('retry'), onclick: () => startChaos(res.L) }, A.img('counterclockwise_arrows_button', 'bi')) : null,
        h('button', { class: 'btn ghost', 'aria-label': isleName(), onclick: () => showChaosHome(win ? res.L + 1 : res.L) }, A.img(isleIcon(), 'bi')),
        h('button', { class: 'btn ghost', 'aria-label': t('map'), onclick: showMap }, window.ART.icon('map', 'bi')))));
    if (win) { window.Sound.win(); confetti(); }
    // Cromo nuevo: la misma celebración que al conquistar una isla.
    if (res.chaosCard) setTimeout(() => chaosCardCelebrate(res.chaosCard, res.medals), 900);
    else showMedalToasts(res.medals);
  }
  function chaosCardCelebrate(i, medals) {
    window.Sound.fanfare();
    confetti();
    // Los últimos cromos, con más fiesta: el de diamante, tres oleadas de confeti.
    if (i >= 4) setTimeout(confetti, 700);
    if (i >= 6) { setTimeout(confetti, 1400); setTimeout(() => window.Sound.fanfare(), 1200); }
    openOverlay([
      h('div', { class: 'celebrate-title' }, A.img('party_popper', 'title-icon'), t('ccNew')),
      chaosCardEl(i, profile(), 'big flip-in'),
      h('div', { class: 'celebrate-sub' }, A.img('flower_playing_cards', 'tiny'), t((chaosIsle === 'c' ? 'crName' : 'ccName') + i)),
      h('button', { class: 'btn primary' + REC, 'aria-label': t('back'), onclick: () => { closeOverlay(); showMedalToasts(medals); } }, '✔'),
    ], 'celebrate');
    window.Voice.say(t('ccNew'));
  }

  // Repaso de los fallos de una partida del caos: cada operación con su dibujo y la solución.
  function showChaosReview(res) {
    const seen = new Set();
    const qs = res.wrong.filter((q) => { const id = q.a + 'x' + q.b; if (seen.has(id)) return false; seen.add(id); return true; });
    const items = qs.map((q) => h('button', { class: 'review-item', onclick: () => window.Voice.say(q.a + ' ' + t('times') + ' ' + q.b + ', ' + q.c) },
      drawVisual(q.n, q.k, { static: true, mini: true }),
      h('div', { class: 'review-op' }, q.a + ' × ' + q.b + ' = ', h('b', null, q.c))));
    screen(h('div', { class: 'screen screen-review chaos-review' + isleCls() },
      chaosSky(false),
      topBar(() => showChaosHome(res.L)),
      h('h2', { class: 'review-title' }, t('reviewErrors')),
      mascot('turtle', t('turtleReview'), { pose: 'think' }),
      h('div', { class: 'review-list' }, items),
      h('div', { class: 'actions' },
        h('button', { class: 'btn primary' + REC, onclick: () => startChaos(res.L) },
          A.img('counterclockwise_arrows_button', 'bi'), h('span', { class: 'lbl' }, t('chaosLevel', { n: res.L }))),
        h('button', { class: 'btn ghost', 'aria-label': isleName(), onclick: () => showChaosHome(res.L) }, A.img(isleIcon(), 'bi')))));
  }

  /* ---------- cambiar personaje ---------- */
  function showAvatarBig(a) {
    const p = profile();
    const mine = a === p.avatar;
    openOverlay([
      h('div', { class: 'av-big-stage' }, h('span', { class: 'prize-aura', 'aria-hidden': 'true' }), A.avatar(a)),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', 'aria-label': t('back'), onclick: () => { window.Sound.tap(); showAvatarPicker(); } }, A.img('left_arrow', 'bi')),
        mine ? h('button', { class: 'btn primary', onclick: () => { closeOverlay(); } }, '✔')
          : h('button', { class: 'btn primary' + REC, onclick: () => {
            window.Sound.tap();
            p.avatar = a; flags(p).newLook = true; window.Store.save();
            closeOverlay(); showMap(); showMedalToasts(checkMedals());
          } }, h('span', { class: 'bi avatar-bi' }, A.avatar(a)), h('span', null, t('useNow')))),
    ], 'av-big-modal');
  }
  function showAvatarPicker() {
    const p = profile();
    openOverlay([
      h('div', { class: 'modal-title' }, A.img('artist_palette', 'title-icon'), t('changeAvatar')),
      h('div', { class: 'avatar-count' }, A.chest('chest-tiny'), ensureAvatars(p).length + '/' + window.AVATARS.length),
      h('div', { class: 'avatar-grid' }, window.AVATARS.map((a) => !p.unlocked.includes(a)
        ? h('button', { class: 'avatar-opt locked', 'aria-label': t('lockedAvatar'), onclick: (e) => {
          window.Sound.tap(); const b = e.currentTarget; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500);
          toast(A.chest('chest-mini'), t('lockedAvatar'));
        } }, A.avatar(a), h('span', { class: 'lock-badge' }, A.img('locked')))
        : h('button', {
        // Al tocarlo se ve en grande, con la opción de usarlo.
        class: 'avatar-opt' + (a === p.avatar ? ' sel' : ''), onclick: () => { window.Sound.tap(); showAvatarBig(a); },
      }, A.avatar(a)))),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', onclick: showProfiles }, A.img('busts_in_silhouette', 'bi'), h('span', null, t('changePlayer'))),
        h('button', { class: 'btn primary', 'aria-label': t('back'), onclick: () => { closeOverlay(); } }, '✔')),
    ]);
  }

  /* ---------- ajustes ---------- */
  function showSettings() {
    const p = profile();
    const opts = [
      ['sound', 'speaker_high_volume'], ['voice', 'speaking_head'], ['calm', 'water_wave'],
    ];
    const list = h('div', { class: 'settings' }, opts.map(([key, icon]) => {
      const btn = h('button', { class: 'toggle' + (p.settings[key] ? ' on' : ''), onclick: () => {
        p.settings[key] = !p.settings[key];
        window.Store.save();
        btn.classList.toggle('on', p.settings[key]);
        applySettings();
        window.Sound.tap();
      } }, h('span', { class: 'ticon' }, A.img(icon)), h('span', { class: 'tname' }, t(key)), h('span', { class: 'switch' }));
      return btn;
    }));
    // Selector de voz: solo voces en español de este dispositivo.
    const vs = window.Voice.list();
    const cur = window.Voice.current();
    const voiceRow = vs.length > 0 ? h('div', { class: 'voice-pick' },
      h('span', { class: 'ticon' }, A.img('speaking_head')),
      (() => {
        const sel = h('select', { class: 'voice-select', 'aria-label': t('voiceChoose'), onchange: () => {
          p.settings.voiceName = sel.value; window.Store.save();
          window.Voice.say(t('voiceSample'), true);
        } }, vs.map((v) => {
          const o = h('option', { value: v.name }, v.name.replace(/^Microsoft\s+/, '').replace(/\s*-\s*(Spanish|English|Catalan|Galician|Basque).*$/i, '') + ' · ' + v.lang);
          if (cur && v.name === cur.name) o.selected = true;
          return o;
        }));
        return sel;
      })(),
      h('button', { class: 'btn ghost small', 'aria-label': t('voiceTry'), onclick: () => window.Voice.say(t('voiceSample'), true) }, '▶')) : null;
    const langRow = langPicker(window.LANG, (code) => {
      p.settings.lang = code; window.Store.data.lang = code; delete p.settings.voiceName;
      window.Store.save(); applySettings(); showMap(); showSettings();
    }, 'lang-settings');
    const noVoice = vs.length === 0 && 'speechSynthesis' in window ? h('div', { class: 'no-voice' }, t('noVoice')) : null;
    openOverlay([
      h('div', { class: 'modal-title' }, A.img('gear', 'title-icon'), t('settings')),
      langRow,
      list,
      voiceRow,
      noVoice,
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', onclick: showProfiles }, A.img('busts_in_silhouette', 'bi'), h('span', null, t('changePlayer'))),
        h('button', { class: 'btn primary', onclick: () => { closeOverlay(); showMap(); } }, '✔')),
    ]);
  }

  /* ---------- API pública para teacher.js ---------- */
  window.App = { h, openOverlay, closeOverlay, showProfiles, showNewProfile, fmtTime, range, toast, MEDALS, ensureAvatars };

  /* ---------- inicio ---------- */
  // Después de cargar todos los scripts (la sala de clase se lee en sala.js).
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showProfiles); else showProfiles();
})();
