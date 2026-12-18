/* Modo clase, sin internet ni cuentas: todo viaja en códigos QR (o en un archivo).
   · El profe crea la clase (nombre + lista) y enseña el QR de la clase.
   · Cada alumno se une escaneándolo (o escribiendo el código) y toca su nombre.
   · Al acabar, el alumno pulsa «Entregar al profe»: sale un QR con sus estadísticas, ya calculadas aquí.
   · El profe los escanea con su móvil y ve el panel de la clase. Los datos solo están en sus dispositivos. */
(function () {
  const { h, openOverlay, closeOverlay, range, toast } = window.App;
  const A = window.ART;
  const S = window.Store;

  /* ---------- utilidades ---------- */
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const newCode = () => range(1, 6).map(() => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const classes = () => (S.data.classes = S.data.classes || []);
  const findClass = (i) => classes().find((c) => c.i === i);
  const norm = (s) => String(s || '').trim().toLocaleLowerCase('es');

  // QR en SVG (se ve nítido a cualquier tamaño).
  function qrEl(text, cls) {
    const q = window.qrcode(0, 'L');
    q.addData(text, 'Byte');
    q.make();
    const box = h('div', { class: 'qr ' + (cls || '') });
    box.innerHTML = q.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
    return box;
  }

  /* ---------- resumen del alumno (lo que viaja en su QR) ---------- */
  function snapshot(p) {
    const lv = (n, l) => p.progress[n].levels[l];
    const s = p.stats || {};
    const tm = {};
    Object.entries(s.times || {}).forEach(([k, ms]) => { const n = +k.split('x')[0]; (tm[n] = tm[n] || []).push(ms); });
    return {
      v: 2, at: Date.now(), av: p.avatar,
      is: range(1, 10).filter((n) => p.progress[n].conquered).length,
      lv: range(1, 10).reduce((a, n) => a + [1, 2, 3].filter((l) => lv(n, l).passed).length, 0),
      st: range(1, 10).reduce((a, n) => a + [1, 2, 3].reduce((b, l) => b + (lv(n, l).stars || 0), 0), 0),
      ch: (p.chaos && p.chaos.best) || 0,
      cr: (p.crystal && p.crystal.best) || 0,
      r: p.rounds || 0, a: s.answers || 0, ok: s.correct || 0, dy: (p.days || []).length,
      md: Object.keys(p.got || {}).length,
      // Aciertos y fallos por tabla, y tiempo medio (en décimas de segundo).
      t: range(1, 10).map((n) => (s.tbl && s.tbl[n]) || [0, 0]),
      tm: range(1, 10).map((n) => (tm[n] ? Math.round(tm[n].reduce((x, y) => x + y, 0) / tm[n].length / 100) : 0)),
      e: Object.entries(s.errors || {}).sort((a, b) => b[1] - a[1]).slice(0, 6),
    };
  }
  // Del formato corto al que usa el panel.
  function expand(name, d) {
    const tbl = {}, time = {};
    (d.t || []).forEach((c, i) => { if (c && c[0] + c[1]) tbl[i + 1] = c; });
    (d.tm || []).forEach((x, i) => { if (x) time[i + 1] = x * 100; });
    return { name, at: d.at, avatar: d.av, islands: d.is || 0, levels: d.lv || 0, stars: d.st || 0, chaos: d.ch || 0, crystal: d.cr || 0, rounds: d.r || 0,
      answers: d.a || 0, correct: d.ok || 0, days: d.dy || 0, medals: d.md || 0, tbl, time, errs: d.e || [],
      acc: d.a ? Math.round((100 * d.ok) / d.a) : null };
  }

  /* ---------- escáner (cámara + jsQR, que se carga solo al usarlo) ---------- */
  let jsqrLoading = null;
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve();
    if (!jsqrLoading) jsqrLoading = new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = 'js/vendor/jsqr.min.js'; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
    return jsqrLoading;
  }
  const decoder = new TextDecoder('utf-8');
  // onCode(texto) devuelve true para seguir escaneando (recoger varios) o false para cerrar.
  function scanner(title, onCode, extra, onClose) {
    const video = h('video', { class: 'scan-video', playsinline: true, muted: true });
    const status = h('div', { class: 'scan-status' }, t('scanLook'));
    const canvas = document.createElement('canvas');
    let stream = null, stopped = false, last = '', lastAt = 0;
    const stop = () => { stopped = true; if (stream) stream.getTracks().forEach((tr) => tr.stop()); };
    const close = () => { stop(); (onClose || closeOverlay)(); };
    openOverlay([
      h('div', { class: 'modal-title' }, '📷 ' + title),
      h('div', { class: 'scan-box' }, video, h('div', { class: 'scan-frame' })),
      status,
      extra || null,
      h('button', { class: 'btn primary', onclick: close }, '✔'),
    ], 'scan-modal');
    const tick = () => {
      if (stopped || !document.body.contains(video)) { stop(); return; }
      if (video.readyState >= 2 && window.jsQR) {
        const w = Math.min(720, video.videoWidth), hh = Math.round((video.videoHeight * w) / video.videoWidth);
        canvas.width = w; canvas.height = hh;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(video, 0, 0, w, hh);
        const img = ctx.getImageData(0, 0, w, hh);
        const r = window.jsQR(img.data, w, hh, { inversionAttempts: 'dontInvert' });
        if (r) {
          const text = r.binaryData ? decoder.decode(new Uint8Array(r.binaryData)) : r.data;
          if (text !== last || Date.now() - lastAt > 4000) {
            last = text; lastAt = Date.now();
            const more = onCode(text, status);
            if (!more) { stop(); return; }
          }
        }
      }
      setTimeout(() => requestAnimationFrame(tick), 120);
    };
    Promise.all([loadJsQR(), navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })])
      .then(([, st]) => { stream = st; if (stopped) { stop(); return; } video.srcObject = st; video.play().catch(() => {}); tick(); })
      .catch(() => { status.textContent = '⚠️ ' + t('scanNoCam'); status.classList.add('bad'); });
    return { stop };
  }

  /* ---------- pantalla de inicio del modo clase ---------- */
  function open() {
    window.Sound.tap();
    openOverlay([
      h('div', { class: 'modal-title' }, '🏫 ' + t('classMode')),
      h('div', { class: 'cm-roles' },
        h('button', { class: 'cm-role', onclick: () => window.Teacher.open(teacherHome) }, h('span', { class: 'cm-ico' }, '🧑‍🏫'), h('b', null, t('cmTeacher'))),
        h('button', { class: 'cm-role', onclick: studentHome }, h('span', { class: 'cm-ico' }, '🎒'), h('b', null, t('cmStudent')))),
      h('button', { class: 'btn ghost', onclick: closeOverlay }, '✖'),
    ], 'cm-modal');
  }

  /* ---------- alumno ---------- */
  function studentHome() {
    const mine = S.data.profiles.filter((p) => p.cls);
    openOverlay([
      h('div', { class: 'modal-title' }, '🎒 ' + t('cmStudent')),
      mine.length ? h('div', { class: 'cm-list' }, mine.map((p) => h('div', { class: 'cm-item' },
        h('span', { class: 'avatar' }, A.avatar(p.avatar)),
        h('span', { class: 'cm-item-txt' }, h('b', null, p.name), h('small', null, '🏫 ' + p.cls.n)),
        h('button', { class: 'btn primary small', onclick: () => deliver(p) }, '📤 ' + t('cmDeliver'))))) :
        h('p', { class: 'muted' }, t('cmNoClass')),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', onclick: open }, '⬅'),
        h('button', { class: 'btn primary', onclick: joinClass }, '➕ ' + t('cmJoin'))),
    ]);
  }
  function joinClass() {
    const inp = h('input', { class: 'name-input code-input', maxlength: 8, placeholder: 'ABC123', autocomplete: 'off', autocapitalize: 'characters' });
    const byCode = () => {
      const c = cleanCode(inp.value);
      if (c.length !== 6) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500); return; }
      pickName({ i: c, n: c, r: [] });
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') byCode(); });
    const extra = h('div', { class: 'cm-code' }, h('div', { class: 'muted' }, t('cmOrCode')), h('div', { class: 'row' }, inp, h('button', { class: 'btn primary', onclick: byCode }, '✔')));
    scanner(t('cmScanClass'), (text, status) => {
      let j = null; try { j = JSON.parse(text); } catch (e) { /* no es nuestro */ }
      if (!j || j.vt !== 'c' || !j.i) { status.textContent = '⚠️ ' + t('cmNotClassQR'); return true; }
      window.Sound.pop();
      setTimeout(() => pickName({ i: j.i, n: j.n || j.i, r: j.r || [] }), 50);
      return false;
    }, extra, studentHome);
  }
  // Elegir nombre de la lista de la clase (o escribirlo si se entró con el código).
  function pickName(c) {
    const join = (name) => {
      name = String(name || '').trim().slice(0, 20);
      if (!name) return;
      const same = S.data.profiles.find((p) => norm(p.name) === norm(name));
      if (same) { same.cls = { i: c.i, n: c.n }; S.save(); toast('🏫', t('cmJoined', { c: c.n }), same.name); S.select(same.id); closeOverlay(); window.App.showProfiles(); return; }
      pending = c;
      window.App.showNewProfile(null, name);
    };
    if (!c.r.length) {
      const inp = h('input', { class: 'name-input', maxlength: 20, placeholder: t('yourName'), autocomplete: 'off' });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') join(inp.value); });
      openOverlay([h('div', { class: 'modal-title' }, '🏫 ' + c.n), h('p', { class: 'muted' }, t('cmTypeName')), inp,
        h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: studentHome }, '✖'), h('button', { class: 'btn primary', onclick: () => join(inp.value) }, '✔'))]);
      setTimeout(() => inp.focus(), 50);
      return;
    }
    openOverlay([
      h('div', { class: 'modal-title' }, '🏫 ' + c.n),
      h('p', { class: 'muted' }, t('salaPick')),
      h('div', { class: 'sala-names' }, c.r.map((n) => h('button', { class: 'sala-name' + (S.data.profiles.some((p) => norm(p.name) === norm(n)) ? ' used' : ''), onclick: () => { window.Sound.tap(); join(n); } }, n))),
      h('button', { class: 'btn ghost', onclick: studentHome }, '✖'),
    ], 'sala-pick');
  }
  // La clase a la que se une el perfil que se está creando.
  let pending = null;
  function linkNew(p) {
    if (!pending) return;
    p.cls = { i: pending.i, n: pending.n }; pending = null; S.save();
  }
  function deliver(p) {
    const payload = JSON.stringify({ vt: 's', c: p.cls.i, n: p.name, d: snapshot(p) });
    const save = () => {
      const blob = new Blob([payload], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: 'entrega-' + p.name.replace(/[^\p{L}\p{N}]+/gu, '-') + '.json' });
      document.body.appendChild(a); a.click(); a.remove();
    };
    window.Sound.pop();
    openOverlay([
      h('div', { class: 'modal-title' }, '📤 ' + t('cmDeliver')),
      h('div', { class: 'cm-who' }, h('span', { class: 'avatar' }, A.avatar(p.avatar)), h('b', null, p.name), h('small', null, '🏫 ' + p.cls.n)),
      qrEl(payload, 'qr-big'),
      h('p', { class: 'muted' }, t('cmShowTeacher')),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', onclick: studentHome }, '⬅'),
        h('button', { class: 'btn', onclick: save }, '💾 ' + t('cmSaveFile'))),
    ], 'qr-modal');
  }

  /* ---------- profe ---------- */
  function teacherHome() {
    const list = classes();
    openOverlay([
      h('div', { class: 'modal-head' }, h('div', { class: 'modal-title' }, '🧑‍🏫 ' + t('cmMyClasses')),
        h('button', { class: 'icon-btn', onclick: () => { closeOverlay(); window.App.showProfiles(); } }, '✖')),
      list.length ? h('div', { class: 'cm-list' }, list.map((c) => {
        const got = Object.keys(c.s || {}).length;
        return h('button', { class: 'cm-item cm-class', onclick: () => classView(c) },
          h('span', { class: 'cm-ico' }, '🏫'),
          h('span', { class: 'cm-item-txt' }, h('b', null, c.n), h('small', null, t('cmCollected', { n: got, t: c.r.length || got }))),
          h('span', { class: 'cm-go' }, '›'));
      })) : h('p', { class: 'muted' }, t('cmNoClasses')),
      h('button', { class: 'btn primary', onclick: () => editClass(null) }, '➕ ' + t('cmCreate')),
    ], 'teacher cm-teacher');
  }
  function editClass(c) {
    const name = h('input', { class: 'sala-in', maxlength: 30, placeholder: t('cmClassName'), value: c ? c.n : '' });
    const roster = h('textarea', { class: 'sala-in roster', rows: 8, placeholder: t('cmRosterPh') });
    roster.value = c ? c.r.join('\n') : '';
    const save = () => {
      const n = name.value.trim();
      if (!n) { name.classList.add('shake'); setTimeout(() => name.classList.remove('shake'), 500); return; }
      const r = [...new Set(roster.value.split(/\n|,/).map((x) => x.trim().slice(0, 20)).filter(Boolean))];
      if (c) { c.n = n; c.r = r; } else { c = { i: newCode(), n, r, s: {}, created: Date.now() }; classes().push(c); }
      S.save(); classView(c);
    };
    openOverlay([
      h('div', { class: 'modal-title' }, c ? '✏️ ' + c.n : '➕ ' + t('cmCreate')),
      h('label', { class: 'cm-label' }, t('cmClassName')), name,
      h('label', { class: 'cm-label' }, t('cmRoster')), roster,
      h('p', { class: 'muted small' }, t('cmRosterHelp')),
      h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => (c ? classView(c) : teacherHome()) }, '✖'), h('button', { class: 'btn primary', onclick: save }, '✔')),
    ], 'teacher');
    setTimeout(() => name.focus(), 50);
  }
  function showClassQR(c) {
    openOverlay([
      h('div', { class: 'modal-title' }, '🔳 ' + c.n),
      qrEl(JSON.stringify({ vt: 'c', i: c.i, n: c.n, r: c.r }), 'qr-big'),
      h('div', { class: 'cm-codebig' }, h('small', null, t('cmCode')), h('b', null, c.i.slice(0, 3) + ' ' + c.i.slice(3))),
      h('p', { class: 'muted' }, t('cmClassQRHelp')),
      h('button', { class: 'btn primary', onclick: () => classView(c) }, '⬅'),
    ], 'qr-modal');
  }
  // Guarda la entrega de un alumno en su clase. Devuelve el nombre o null si no es de esta clase.
  function receive(c, j) {
    if (!j || j.vt !== 's' || !j.d || !j.n) return { err: 'cmNotStudentQR' };
    if (j.c !== c.i) return { err: 'cmOtherClass' };
    const name = c.r.find((x) => norm(x) === norm(j.n)) || String(j.n).slice(0, 20);
    if (!c.r.some((x) => norm(x) === norm(name))) c.r.push(name);
    c.s = c.s || {};
    const prev = c.s[name];
    if (!prev || (j.d.at || 0) >= (prev.at || 0)) c.s[name] = j.d;
    S.save();
    return { name };
  }
  function collect(c) {
    const got = h('div', { class: 'scan-got' });
    const paint = () => got.replaceChildren(h('b', null, t('cmCollected', { n: Object.keys(c.s || {}).length, t: c.r.length })));
    paint();
    scanner(t('cmCollect') + ' · ' + c.n, (text, status) => {
      let j = null; try { j = JSON.parse(text); } catch (e) { /* nada */ }
      const r = receive(c, j);
      if (r.err) { status.textContent = '⚠️ ' + t(r.err); status.className = 'scan-status bad'; return true; }
      window.Sound.pop();
      status.textContent = '✔ ' + r.name; status.className = 'scan-status good';
      paint();
      return true;
    }, got, () => classView(c));
  }
  function importFiles(c) {
    const file = h('input', { type: 'file', accept: '.json,application/json', multiple: true, style: { display: 'none' } });
    file.addEventListener('change', () => {
      let n = 0, pend = file.files.length;
      [...file.files].forEach((f) => { const rd = new FileReader(); rd.onload = () => {
        try { if (receive(c, JSON.parse(rd.result)).name) n++; } catch (e) { /* archivo no válido */ }
        if (--pend === 0) { toast('📥', t('imported', { n })); classView(c); }
      }; rd.readAsText(f); });
    });
    document.body.appendChild(file); file.click(); setTimeout(() => file.remove(), 60000);
  }

  /* ---------- panel de la clase ---------- */
  const pct = (ok, tot) => (tot ? Math.round((100 * ok) / tot) : null);
  function tableChart(rows) {
    const valid = rows.filter((r) => r.v !== null);
    const best = valid.length ? valid.reduce((a, b) => (b.v > a.v ? b : a)) : null;
    const worst = valid.length > 1 ? valid.reduce((a, b) => (b.v < a.v ? b : a)) : null;
    return h('div', null, h('div', { class: 'vchart', role: 'img', 'aria-label': t('dashTables') },
      rows.map((r) => h('div', { class: 'vcol' + (r === worst ? ' worst' : '') + (r === best ? ' best' : ''), tabindex: 0,
        title: '×' + r.n + ': ' + (r.v === null ? '—' : r.v + '% · ' + r.tot + ' ' + t('dashAnswers') + (r.ms ? ' · ' + (r.ms / 1000).toFixed(1) + ' s' : '')) },
        h('div', { class: 'vval' }, r.v === null ? '—' : r.v + '%'),
        h('div', { class: 'vtrack' }, h('div', { class: 'vbar', style: { height: (r.v || 0) + '%' } })),
        h('div', { class: 'vlab' }, '×' + r.n),
        h('div', { class: 'vtag' }, r === best ? '★' : r === worst ? '⚠' : '')))),
      h('div', { class: 'vlegend' }, h('span', { class: 'lg-best' }, '★ ' + t('dashBest')), h('span', { class: 'lg-worst' }, '⚠ ' + t('dashWorst'))));
  }
  function hbars(list, max, fmt, cls) {
    if (!list.length) return h('p', { class: 'muted' }, t('noData'));
    return h('div', { class: 'hchart ' + (cls || '') }, list.map((x) => h('div', { class: 'hrow', title: x.name + ': ' + fmt(x), tabindex: 0 },
      h('span', { class: 'hname' }, x.avatar ? A.avatar(x.avatar) : null, h('span', null, x.name)),
      h('span', { class: 'htrack' }, h('span', { class: 'hbar', style: { width: Math.max(2, Math.round((100 * x.val) / (max || 1))) + '%' } })),
      h('span', { class: 'hval' }, fmt(x)))));
  }
  const tile = (icon, value, label) => h('div', { class: 'dtile' }, h('div', { class: 'dt-ico' }, icon), h('div', { class: 'dt-val' }, value), h('div', { class: 'dt-lab' }, label));
  function dashboard(names, studs) {
    const played = studs.filter((x) => x.rounds > 0);
    if (!played.length) return [h('p', { class: 'muted cm-empty' }, t('cmNothingYet'))];
    const notYet = names.filter((n) => !played.some((x) => norm(x.name) === norm(n)));
    const tables = range(1, 10).map((n) => {
      let ok = 0, ko = 0, ms = 0, mc = 0;
      played.forEach((x) => { const c = x.tbl[n]; if (c) { ok += c[0]; ko += c[1]; } if (x.time[n]) { ms += x.time[n]; mc++; } });
      return { n, v: pct(ok, ok + ko), tot: ok + ko, ms: mc ? Math.round(ms / mc) : 0 };
    });
    const answered = played.filter((x) => x.answers >= 20);
    const classAcc = pct(played.reduce((a, x) => a + x.correct, 0), played.reduce((a, x) => a + x.answers, 0));
    const valid = tables.filter((r) => r.v !== null);
    const worst = valid.length ? valid.reduce((a, b) => (b.v < a.v ? b : a)) : null;
    const far = played.map((x) => ({ ...x, val: x.levels + x.chaos + x.crystal })).sort((a, b) => b.val - a.val);
    const sharp = answered.map((x) => ({ ...x, val: x.acc })).sort((a, b) => b.val - a.val);
    const weakest = (x) => { const r = range(1, 10).map((n) => ({ n, c: x.tbl[n] })).filter((r) => r.c && r.c[0] + r.c[1] >= 5);
      return r.length ? r.reduce((a, b) => (b.c[0] / (b.c[0] + b.c[1]) < a.c[0] / (a.c[0] + a.c[1]) ? b : a)).n : null; };
    const byAcc = answered.length >= 4;
    const help = (byAcc ? answered.slice().sort((a, b) => a.acc - b.acc) : played.slice().sort((a, b) => a.levels - b.levels)).slice(0, 5)
      .map((x) => ({ ...x, val: byAcc ? x.acc : x.levels }));
    const errs = {};
    played.forEach((x) => x.errs.forEach(([k, c]) => { errs[k] = (errs[k] || 0) + c; }));
    const topErr = Object.entries(errs).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const date = (ms) => (ms ? new Date(ms).toLocaleDateString(window.langInfo().locale, { day: 'numeric', month: 'short' }) : '—');
    const lvlFmt = (x) => x.levels + '/30' + (x.chaos ? ' · 🌀' + x.chaos : '') + (x.crystal ? ' · 💎' + x.crystal : '');
    return [
      h('div', { class: 'dtiles' },
        tile('👥', played.length + '/' + Math.max(names.length, played.length), t('dashPlayed')),
        tile('🎮', played.reduce((a, x) => a + x.rounds, 0), t('dashRounds')),
        tile('✖️', played.reduce((a, x) => a + x.answers, 0).toLocaleString(window.langInfo().locale), t('dashMults')),
        tile('🎯', classAcc === null ? '—' : classAcc + '%', t('dashAcc')),
        tile('⚠️', worst ? '×' + worst.n : '—', t('dashToWork'))),
      h('section', { class: 'dsec' }, h('h3', null, t('dashTables')), h('p', { class: 'dsub' }, t('dashTablesSub')), tableChart(tables)),
      h('div', { class: 'dgrid' },
        h('section', { class: 'dsec' }, h('h3', null, '🚀 ' + t('dashFar')), hbars(far.slice(0, 5), Math.max(30, ...far.map((x) => x.val)), lvlFmt)),
        h('section', { class: 'dsec' }, h('h3', null, '🎯 ' + t('dashSharp')), hbars(sharp.slice(0, 5), 100, (x) => x.acc + '%'))),
      h('section', { class: 'dsec' }, h('h3', null, '🤝 ' + t('dashHelp')), h('p', { class: 'dsub' }, t('dashHelpSub')),
        hbars(help, byAcc ? 100 : 30, (x) => (byAcc ? x.acc + '%' : x.levels + '/30') + (weakest(x) ? ' · ×' + weakest(x) : ''), 'warm')),
      topErr.length ? h('section', { class: 'dsec' }, h('h3', null, t('dashErrors')),
        h('div', { class: 'derrs' }, topErr.map(([k, c]) => h('span', { class: 'derr' }, k.replace('x', ' × '), h('b', null, c))))) : null,
      notYet.length ? h('section', { class: 'dsec' }, h('h3', null, t('dashNotYet') + ' (' + notYet.length + ')'),
        h('div', { class: 'derrs' }, notYet.map((n) => h('span', { class: 'derr ghost' }, n)))) : null,
      h('section', { class: 'dsec' }, h('h3', null, t('dashAll')),
        h('div', { class: 'table-wrap' }, h('table', { class: 'tt' },
          h('thead', null, h('tr', null, [t('dashName'), '🏝️', t('dashLevels'), '🎯', t('dashGames'), t('dashMultsCol'), t('dashWeak'), t('lastPlayed')].map((x) => h('th', null, x)))),
          h('tbody', null, played.slice().sort((a, b) => a.name.localeCompare(b.name, 'es')).map((x) => h('tr', null,
            h('td', null, x.name), h('td', null, x.islands + '/10'), h('td', null, lvlFmt(x)),
            h('td', null, x.acc === null ? '—' : x.acc + '%'), h('td', null, x.rounds), h('td', null, x.answers), h('td', null, weakest(x) ? '×' + weakest(x) : '—'),
            h('td', null, date(x.at)))))))),
    ];
  }
  function classView(c) {
    const studs = Object.entries(c.s || {}).map(([n, d]) => expand(n, d));
    const download = () => {
      const blob = new Blob([JSON.stringify({ app: 'viaje-por-las-tablas', clase: c.n, exportado: new Date().toISOString(), lista: c.r, alumnos: studs }, null, 1)], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: 'clase-' + c.n.replace(/[^\p{L}\p{N}]+/gu, '-') + '-' + new Date().toISOString().slice(0, 10) + '.json' });
      document.body.appendChild(a); a.click(); a.remove();
    };
    openOverlay([
      h('div', { class: 'modal-head' }, h('div', { class: 'modal-title' }, '🏫 ' + c.n, h('span', { class: 'chip cm-chip' }, c.i)),
        h('button', { class: 'icon-btn', onclick: teacherHome }, '✖')),
      h('div', { class: 'cm-actions' },
        h('button', { class: 'btn primary', onclick: () => collect(c) }, '📷 ' + t('cmCollect')),
        h('button', { class: 'btn', onclick: () => showClassQR(c) }, '🔳 ' + t('cmClassQR')),
        h('button', { class: 'btn ghost', onclick: () => editClass(c) }, '✏️ ' + t('cmEdit')),
        h('button', { class: 'btn ghost', onclick: () => importFiles(c) }, '📥 ' + t('importFiles')),
        studs.length ? h('button', { class: 'btn ghost', onclick: download }, '⬇️ ' + t('dashDownload')) : null,
        h('button', { class: 'btn ghost', onclick: () => { if (confirm(t('cmDelete') + ' «' + c.n + '»?')) { S.data.classes = classes().filter((x) => x !== c); S.save(); teacherHome(); } } }, '🗑️')),
      h('div', { class: 'dash-body' }, dashboard(c.r, studs)),
    ], 'teacher dash');
  }

  window.Clase = { open, linkNew, snapshot, receive, expand };
})();
