/* Islas de las Tablas: lógica principal */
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
  document.addEventListener('keydown', (e) => { if (keyHandler) keyHandler(e); });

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
    document.body.classList.toggle('dyslexia', !!s.dyslexia);
    document.body.classList.toggle('calm', !!s.calm);
    document.body.classList.toggle('easy', !!s.easy);
  }
  const isCalm = () => document.body.classList.contains('calm');

  /* ---------- mascotas ---------- */
  function mascot(kind, text, opts) {
    const icon = kind === 'turtle' ? window.ART.turtle() : window.ART.parrot();
    const el = h('div', { class: 'mascot mascot-' + kind + (opts && opts.small ? ' small' : '') },
      h('div', { class: 'mascot-icon', 'aria-hidden': 'true' }, icon),
      text ? h('div', { class: 'bubble' }, text) : null);
    el.addEventListener('click', () => text && window.Voice.say(text));
    const p = profile();
    if (text && p && p.settings.easy && !(opts && opts.silent)) setTimeout(() => window.Voice.say(text), 250);
    return el;
  }

  /* ---------- superposiciones ---------- */
  function openOverlay(content, cls) {
    overlay.replaceChildren(h('div', { class: 'modal ' + (cls || '') }, content));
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
    for (let g = 0; g < k; g++) {
      const group = h('div', { class: 'group' + (animate ? ' hidden' : '') }, window.ART.obj(n));
      wrap.appendChild(group);
      if (animate) {
        const id = setTimeout(() => { group.classList.remove('hidden'); window.Sound.pop(); }, 150 + g * 380);
        cleanupFns.push(() => clearTimeout(id));
      }
    }
    return wrap;
  }

  // Botón recomendado: se marca y "respira" para guiar al alumno.
  const REC = ' rec';

  /* ---------- perfiles ---------- */
  function showProfiles() {
    const d = window.Store.data;
    applySettingsFor(null);
    const list = h('div', { class: 'profiles' },
      d.profiles.map((p) => h('button', { class: 'profile-btn', onclick: () => {
        window.Sound.unlock(); window.Sound.tap(); window.Store.select(p.id); showMap();
      } }, h('span', { class: 'avatar' }, A.avatar(p.avatar)), h('span', { class: 'pname' }, p.name), islandsBadge(p))),
      h('button', { class: 'profile-btn new', onclick: showNewProfile },
        h('span', { class: 'avatar plus' }, '+'), h('span', { class: 'pname' }, t('newPlayer'))));
    screen(h('div', { class: 'screen screen-profiles' },
      h('h1', { class: 'logo' }, A.img('desert_island', 'logo-icon'), t('gameName')),
      mascot('parrot', t('who')),
      list,
      langPicker(window.Store.data.lang || 'es', (code) => { window.Store.data.lang = code; window.Store.save(); showProfiles(); }, 'lang-home'),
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
    document.body.classList.toggle('dyslexia', !!(p && p.settings.dyslexia));
    document.body.classList.toggle('calm', !!(p && p.settings.calm));
    document.body.classList.toggle('easy', !!(p && p.settings.easy));
  }
  function islandsBadge(p) {
    const c = range(1, 10).filter((n) => p.progress[n].conquered).length;
    return h('span', { class: 'pbadge' }, A.img('desert_island', 'tiny'), c + '/10');
  }

  function showNewProfile() {
    let avatar = window.AVATARS[Math.floor(Math.random() * window.AVATARS.length)];
    const input = h('input', { class: 'name-input', maxlength: 20, placeholder: t('yourName'), autocomplete: 'off' });
    const grid = h('div', { class: 'avatar-grid' });
    function paint() {
      grid.replaceChildren(...window.AVATARS.map((a) => h('button', {
        class: 'avatar-opt' + (a === avatar ? ' sel' : ''), onclick: () => { avatar = a; window.Sound.tap(); paint(); },
      }, A.avatar(a))));
    }
    paint();
    const create = () => {
      const name = input.value.trim();
      if (!name) { input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 500); input.focus(); return; }
      window.Sound.unlock();
      window.Store.newProfile(name, avatar);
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
    setTimeout(() => input.focus(), 50);
  }

  /* ---------- mapa ---------- */
  function topBar(backFn) {
    const p = profile();
    return h('header', { class: 'topbar' },
      backFn ? h('button', { class: 'icon-btn', 'aria-label': t('back'), onclick: backFn }, A.img('left_arrow')) :
        h('button', { class: 'who', onclick: showProfiles, title: t('changePlayer') },
          h('span', { class: 'avatar-sm' }, A.avatar(p.avatar)), h('span', { class: 'who-name' }, p.name)),
      h('div', { class: 'spacer' }),
      h('button', { class: 'icon-btn', title: t('medals'), 'aria-label': t('medals'), onclick: showMedals }, A.img('sports_medal')),
      h('button', { class: 'icon-btn', title: t('album'), 'aria-label': t('album'), onclick: showAlbum }, A.img('flower_playing_cards')),
      h('button', { class: 'icon-btn', title: t('settings'), 'aria-label': t('settings'), onclick: showSettings }, A.img('gear')));
  }

  function showMap() {
    const p = profile();
    if (!p) return showProfiles();
    applySettings();
    const conquered = range(1, 10).filter((n) => p.progress[n].conquered).length;
    const recIsland = recommendedIsland(p);
    const islands = range(1, 10).map((n) => {
      const pr = p.progress[n];
      const th = window.THEMES[n];
      const pips = [1, 2, 3].map((l) => h('i', { class: 'pip' + (pr.levels[l].passed ? ' on' : '') }));
      return h('button', {
        class: 'island' + (pr.conquered ? ' conquered' : '') + (pr.visited ? ' visited' : '') + (n === recIsland ? REC : ''),
        style: icStyle(n),
        'aria-label': t('tableOf', { n }),
        onclick: () => { window.Sound.tap(); showIsland(n); },
      },
      h('div', { class: 'island-shape' },
        A.island(n),
        pr.conquered ? A.icon('flag', 'flag') : null),
      h('div', { class: 'island-num' }, '×' + n),
      h('div', { class: 'pips' }, pips));
    });
    screen(h('div', { class: 'screen screen-map' },
      topBar(),
      h('div', { class: 'map-progress' },
        A.img('desert_island', 'mp-icon'),
        h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: { width: conquered * 10 + '%' } })),
        h('b', null, conquered + '/10')),
      h('div', { class: 'sea' },
        A.img('sun', 'deco deco-sun'), A.img('cloud', 'deco deco-cloud1'), A.img('cloud', 'deco deco-cloud2'),
        h('div', { class: 'islands' }, islands)),
      mascot('parrot', t('parrotHello', { name: p.name }), { small: true })));
  }

  /* ---------- isla ---------- */
  function levelIcon(l, n, cls) {
    if (l === 1) return A.theme(n, cls);
    return window.ART.icon(l === 2 ? 'steps' : 'flag', cls);
  }
  function recommendedIsland(p) {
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

  function showIsland(n) {
    const p = profile();
    const pr = p.progress[n];
    const th = window.THEMES[n];
    if (!pr.visited) { pr.visited = true; window.Store.save(); showMedalToasts(checkMedals()); }
    const rec = recommendedLevel(pr);
    const cards = [1, 2, 3].map((l) => {
      const lv = pr.levels[l];
      return h('button', {
        class: 'level-card' + (lv.passed ? ' passed' : '') + (l === rec ? REC : '') + (l === 3 ? ' final' : ''),
        onclick: () => {
          window.Sound.tap();
          if (rec !== null && l > rec) warnSkip(n, l, rec); else playLevel(n, l);
        },
      },
      h('div', { class: 'level-num' }, l),
      h('div', { class: 'lvl-preview' }, levelIcon(l, n)),
      h('div', { class: 'level-name' }, t('level' + l)),
      l === 3 ? h('div', { class: 'time-chip' }, window.ART.icon('clock'), window.Store.finalTime(p) + ' s') : null,
      starsRow(lv.stars || 0),
      lv.bestTime ? h('div', { class: 'best' }, '⏱️ ' + fmtTime(lv.bestTime)) : h('div', { class: 'best' }, ' '));
    });
    screen(h('div', { class: 'screen screen-island', style: icStyle(n) },
      topBar(showMap),
      h('div', { class: 'island-head' },
        h('div', { class: 'big-icon' }, A.theme(n)),
        h('div', { class: 'island-title' }, '×' + n),
        h('div', { class: 'island-sub' }, t('th_' + n))),
      h('div', { class: 'levels' }, cards),
      mascot('parrot', pr.conquered ? t('conquered') : t('parrotIsland', { n }), { small: true })));
  }

  function warnSkip(n, l, rec) {
    openOverlay([
      mascot('parrot', t('parrotWarn')),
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
    round = {
      n, level, review, ks,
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
    const pad = h('div', { class: 'keypad' }, keys.map((k) => h('button', {
      class: 'key' + (k === '✔' ? ' ok' : k === '⌫' ? ' del' : ''),
      'aria-label': k === '⌫' ? t('erase') : k === '✔' ? t('check') : k,
      onclick: () => press(k),
    }, k)));

    round.ui = { pipsEl, timerEl, timerBar, visualSlot, opEl, answerEl, solutionEl, feedbackEl };

    screen(h('div', { class: 'screen screen-game' + (review ? ' review-mode' : ''), style: icStyle(n) },
      h('header', { class: 'game-top' },
        h('button', { class: 'icon-btn', 'aria-label': t('back'), onclick: () => { round.done = true; review ? showMap() : showIsland(n); } }, '✖'),
        pipsEl,
        h('div', { class: 'timer-wrap' }, timerEl, timerBar),
        h('button', { class: 'icon-btn', 'aria-label': t('sound'), onclick: toggleSoundBtn }, A.img(p.settings.sound ? 'speaker_high_volume' : 'muted_speaker'))),
      review ? mascot('turtle', null, { small: true }) : null,
      visualSlot,
      h('div', { class: 'question' }, opEl, h('span', { class: 'eq' }, '='), answerEl, solutionEl),
      feedbackEl,
      pad));

    keyHandler = (e) => {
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
    if (!round.locked) round.elapsed += now - round.last;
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
    const { n, ks, idx, ui } = round;
    const k = ks[idx];
    round.input = '';
    ui.answerEl.textContent = '';
    ui.answerEl.className = 'answer';
    ui.solutionEl.textContent = '';
    ui.solutionEl.className = 'solution';
    ui.feedbackEl.replaceChildren();
    ui.opEl.textContent = n + ' × ' + k;
    [...ui.pipsEl.children].forEach((pip, i) => pip.classList.toggle('current', i === idx));
    if (round.showVisual) ui.visualSlot.replaceChildren(drawVisual(n, k));
    window.Voice.say(n + ' ' + t('times') + ' ' + k);
    round.locked = false;
  }

  function press(k) {
    if (!round || round.locked || round.done) return;
    if (k === '⌫') round.input = round.input.slice(0, -1);
    else if (k === '✔') { if (round.input !== '') submit(); return; }
    else if (round.input.length < 3) round.input = (round.input === '0' ? '' : round.input) + k;
    window.Sound.tap();
    round.ui.answerEl.textContent = round.input;
  }

  function recordAnswer(k, ok) {
    const p = profile();
    const s = p.stats;
    s.answers++;
    if (ok) {
      s.correct++;
      s.streak = (s.streak || 0) + 1;
      s.bestStreak = Math.max(s.bestStreak || 0, s.streak);
    } else {
      s.streak = 0;
      const key = round.n + 'x' + k;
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
      setTimeout(next, 2200);
    }
    window.Store.save();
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

    if (r.review) {
      if (perfect) { p.reviewed = true; p.reviewCount = (p.reviewCount || 0) + 1; }
      window.Store.save();
      const medals = checkMedals();
      return showReviewResult(r, errors, medals);
    }

    let newCard = null;
    if (perfect) {
      const hadCard = p.progress[r.n].levels[r.level].passed;
      const hadGold = isGold(p, r.n);
      const [t3, t2] = window.STAR_TIMES[r.level];
      const sec = timeMs / 1000;
      stars = sec <= t3 ? 3 : sec <= t2 ? 2 : 1;
      const lv = p.progress[r.n].levels[r.level];
      improved = !lv.bestTime || timeMs < lv.bestTime;
      lv.passed = true;
      lv.stars = Math.max(lv.stars || 0, stars);
      lv.bestTime = lv.bestTime ? Math.min(lv.bestTime, timeMs) : timeMs;
      if (r.level === 3 && !p.progress[r.n].conquered) {
        p.progress[r.n].conquered = true;
        p.progress[r.n].conqueredAt = Date.now();
        newlyConquered = true;
      }
      p.perfectRounds = (p.perfectRounds || 0) + 1;
      if (!hadCard) newCard = { n: r.n, l: r.level };
      else if (r.level === 3 && !hadGold && isGold(p, r.n)) newCard = { n: r.n, l: 3, gold: true };
    }
    window.Store.save();
    const medals = checkMedals();
    showResult({ r, errors, okCount, perfect, timeMs, stars, newlyConquered, improved, timedOut, medals, newCard });
  }

  /* ---------- resultado ---------- */
  function showResult(res) {
    const { r, errors, okCount, perfect, timeMs, stars, newlyConquered, timedOut } = res;
    const th = window.THEMES[r.n];
    const actions = [];
    if (!perfect) {
      actions.push(h('button', { class: 'btn review-btn' + REC, onclick: () => showReview(r.n, r.level, errors) },
        A.turtle('bi'), h('span', null, t('reviewErrors'))));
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
      h('div', { class: 'result-line' }, h('span', { class: 'chip good' }, '✔ ' + okCount), h('span', { class: 'chip' }, A.img('stopwatch', 'chip-icon'), fmtTime(timeMs))),
      res.newCard && !newlyConquered ? h('div', { class: 'new-card' },
        cardEl(res.newCard.n, res.newCard.l, profile(), 'flip-in'),
        h('div', { class: 'new-card-txt' }, A.img('flower_playing_cards', 'tiny'), res.newCard.gold ? t('goldCard') : t('newCard'))) : null,
      mascot('parrot', r.level === 3 ? t('parrotWin') : t('parrotGreat')),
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
      h('div', { class: 'result-head' }, A.theme(r.n, 'head-obj'), h('span', null, '×' + r.n), r.level > 1 ? levelIcon(r.level, r.n, 'head-lvl') : null, h('span', { class: 'head-name lbl' }, t('level' + r.level))),
      body,
      h('div', { class: 'actions' }, actions)));

    if (perfect) {
      window.Sound.win();
      if (stars === 3) confetti();
    }
    if (newlyConquered) setTimeout(() => celebrate(r.n, res.medals), 900);
    else showMedalToasts(res.medals);
  }

  function celebrate(n, medals) {
    const th = window.THEMES[n];
    window.Sound.fanfare();
    confetti();
    openOverlay([
      h('div', { class: 'celebrate-title' }, A.img('party_popper', 'title-icon'), t('conquered')),
      cardEl(n, 3, profile(), 'big flip-in'),
      h('div', { class: 'celebrate-sub' }, A.img('flower_playing_cards', 'tiny'), isGold(profile(), n) ? t('goldCard') : t('newCard')),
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
      mascot('turtle', t('turtleReview')),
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
      mascot('turtle', done ? t('turtleReviewDone') : t('turtleCalm')),
      h('div', { class: 'actions' },
        !done ? h('button', { class: 'btn review-btn' + REC, onclick: () => showReview(r.n, r.level, errors) },
          A.turtle('bi'), h('span', null, t('reviewErrors'))) : null,
        h('button', { class: 'btn primary' + (done ? REC : ''), onclick: () => playLevel(r.n, r.level) },
          levelIcon(r.level, r.n, 'bi'), h('span', { class: 'lbl' }, t('level' + r.level))),
        h('button', { class: 'btn ghost', 'aria-label': t('map'), onclick: () => showIsland(r.n) }, window.ART.icon('map', 'bi')))));
    if (done) window.Sound.win();
    showMedalToasts(medals);
  }

  /* ---------- cromos ----------
     30 cromos: uno por nivel superado de cada isla (1 objeto, 2 loro con el objeto, 3 la isla).
     El cromo de la isla se vuelve dorado con 3 estrellas en el Reto final.
     Se calculan a partir del progreso, así que valen también para partidas antiguas. */
  const hasCard = (p, n, l) => !!p.progress[n].levels[l].passed;
  const isGold = (p, n) => p.progress[n].levels[3].stars === 3;
  const cardCount = (p) => range(1, 10).reduce((a, n) => a + [1, 2, 3].filter((l) => hasCard(p, n, l)).length, 0);
  const goldCount = (p) => range(1, 10).filter((n) => isGold(p, n)).length;

  function cardArt(n, l) {
    if (l === 1) return A.theme(n, 'cc-obj');
    if (l === 2) return h('div', { class: 'cc-duo' }, A.parrot('cc-parrot'), A.theme(n, 'cc-small'));
    return A.island(n);
  }
  function cardName(n, l) {
    return l === 1 ? t('th_' + n) : l === 2 ? t('level2') : t('tableOf', { n });
  }
  function cardEl(n, l, p, cls, onclick) {
    const got = hasCard(p, n, l);
    const gold = got && l === 3 && isGold(p, n);
    const no = String((n - 1) * 3 + l).padStart(2, '0');
    const kind = got ? (gold ? ' gold' : '') : ' locked';
    if (!got) {
      return h('div', { class: 'cc' + kind + (cls ? ' ' + cls : ''), style: icStyle(n) },
        h('div', { class: 'cc-back' }, h('span', { class: 'cc-q' }, '?'), h('span', { class: 'cc-back-num' }, '×' + n)));
    }
    return h(onclick ? 'button' : 'div', { class: 'cc' + kind + (cls ? ' ' + cls : ''), style: icStyle(n), onclick },
      h('div', { class: 'cc-top' },
        h('span', { class: 'cc-num' }, '×' + n),
        h('span', { class: 'cc-lvl' }, l === 3 ? (gold ? A.img('star', 'cc-star') : A.icon('flag')) : l === 2 ? A.icon('steps') : A.theme(n))),
      h('div', { class: 'cc-art' }, cardArt(n, l)),
      h('div', { class: 'cc-foot' },
        h('div', { class: 'cc-name' }, cardName(n, l)),
        h('div', { class: 'cc-no' }, t('cardNo') + ' ' + no)));
  }

  function showAlbum() {
    const p = profile();
    const rows = range(1, 10).map((n) => h('div', { class: 'album-row', style: icStyle(n) },
      h('div', { class: 'album-tag' }, '×' + n),
      h('div', { class: 'album-cards' }, [1, 2, 3].map((l) => cardEl(n, l, p, '', () => showCard(n, l))))));
    openOverlay([
      h('div', { class: 'modal-title' }, A.img('flower_playing_cards', 'title-icon'), t('album')),
      h('div', { class: 'album-count' },
        h('span', { class: 'chip' }, A.img('flower_playing_cards', 'chip-icon'), cardCount(p) + '/30'),
        h('span', { class: 'chip gold-chip' }, A.img('star', 'chip-icon'), goldCount(p) + '/10')),
      h('div', { class: 'album2' }, rows),
      h('button', { class: 'btn primary', onclick: closeOverlay }, '✔'),
    ], 'wide');
  }
  function showCard(n, l) {
    window.Sound.pop();
    openOverlay([
      cardEl(n, l, profile(), 'big flip-in'),
      h('button', { class: 'btn primary', 'aria-label': t('back'), onclick: showAlbum }, A.img('left_arrow', 'bi')),
    ], 'card-view');
  }

  /* ---------- logros (bronce, plata, oro) ---------- */
  const totalStars = (p) => range(1, 10).reduce((a, n) => a + [1, 2, 3].reduce((b, l) => b + (p.progress[n].levels[l].stars || 0), 0), 0);
  const ACH = [
    { id: 'islands', icon: 'desert_island', tiers: [2, 5, 10], val: (p) => conqueredCount(p) },
    { id: 'streak', icon: 'fire', tiers: [10, 20, 30], val: (p) => p.stats.bestStreak || 0 },
    { id: 'stars', icon: 'glowing_star', tiers: [10, 45, 90], val: totalStars },
    { id: 'perfect', icon: 'hundred_points', tiers: [3, 10, 30], val: (p) => p.perfectRounds || 0 },
    { id: 'fast', icon: 'rocket', tiers: [3, 10, 30], val: (p) => range(1, 10).reduce((a, n) => a + [1, 2, 3].filter((l) => p.progress[n].levels[l].stars === 3).length, 0) },
    { id: 'review', icon: 'turtle', tiers: [2, 5, 15], val: (p) => p.reviewCount || (p.reviewed ? 1 : 0) },
    { id: 'explorer', icon: 'world_map', tiers: [3, 6, 10], val: (p) => range(1, 10).filter((n) => p.progress[n].visited).length },
    { id: 'cards', icon: 'flower_playing_cards', tiers: [5, 15, 30], val: cardCount },
    { id: 'gold', icon: 'crown', tiers: [2, 5, 10], val: goldCount },
  ];
  window.MEDALS = ACH;
  function conqueredCount(p) { return range(1, 10).filter((n) => p.progress[n].conquered).length; }
  const tierOf = (a, v) => a.tiers.filter((x) => v >= x).length;
  function checkMedals() {
    const p = profile();
    const first = !p.ach;
    if (first) p.ach = {};
    const fresh = [];
    ACH.forEach((a) => {
      const tier = tierOf(a, a.val(p));
      if (tier > (p.ach[a.id] || 0)) {
        if (!first) fresh.push({ a, tier });
        p.ach[a.id] = tier;
      }
    });
    window.Store.save();
    return fresh; // la primera vez (jugadores de versiones anteriores) no se lanzan avisos atrasados
  }
  function showMedalToasts(list) {
    (list || []).forEach((m, i) => setTimeout(() => {
      toast(h('span', { class: 'medal-ring tier' + m.tier }, A.img(m.a.icon)), t('newMedal'), t('a_' + m.a.id) + ' · ' + t('tier' + m.tier));
      window.Sound.win();
    }, 600 + i * 1800));
  }
  function showMedals() {
    const p = profile();
    checkMedals();
    openOverlay([
      h('div', { class: 'modal-title' }, A.img('sports_medal', 'title-icon'), t('medals')),
      h('div', { class: 'medal-grid' }, ACH.map((a) => {
        const v = a.val(p);
        const tier = tierOf(a, v);
        const next = a.tiers[Math.min(tier, 2)];
        const prev = tier === 0 ? 0 : a.tiers[tier - 1];
        const pct = tier === 3 ? 100 : Math.round(100 * (v - prev) / (next - prev));
        return h('div', { class: 'medal tier' + tier + (tier ? ' got' : '') },
          h('div', { class: 'medal-ring tier' + tier }, A.img(a.icon)),
          h('div', { class: 'medal-name' }, t('a_' + a.id)),
          h('div', { class: 'medal-pips' }, [1, 2, 3].map((i) => h('span', { class: 'mpip t' + i + (i <= tier ? ' on' : '') }))),
          h('div', { class: 'medal-desc' }, tier === 3 ? t('maxed') : t('ad_' + a.id, { x: next })),
          h('div', { class: 'mbar' }, h('span', { style: { width: Math.max(0, Math.min(100, pct)) + '%' } })),
          h('div', { class: 'mcount' }, tier === 3 ? '✔' : Math.min(v, next) + '/' + next));
      })),
      h('button', { class: 'btn primary', onclick: closeOverlay }, '✔'),
    ], 'wide');
  }

  /* ---------- ajustes ---------- */
  function showSettings() {
    const p = profile();
    const opts = [
      ['sound', 'speaker_high_volume'], ['voice', 'speaking_head'], ['dyslexia', 'open_book'], ['calm', 'water_wave'], ['easy', 'eyes'],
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
        h('button', { class: 'btn ghost', onclick: showProfiles }, h('span', { class: 'bi avatar-bi' }, A.avatar(p.avatar)), h('span', null, t('changePlayer'))),
        h('button', { class: 'btn primary', onclick: () => { closeOverlay(); showMap(); } }, '✔')),
    ]);
  }

  /* ---------- API pública para teacher.js ---------- */
  window.App = { h, openOverlay, closeOverlay, showProfiles, fmtTime, range, toast, MEDALS };

  /* ---------- inicio ---------- */
  showProfiles();
})();
