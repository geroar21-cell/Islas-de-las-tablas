/* Sala de clase: cada alumno elige su nombre de la lista del profe y, al terminar cada partida,
   el juego manda un resumen a la hoja de Google del profe (su propio Apps Script).
   El profe ve el panel de la clase con su clave. No se manda nada más que ese resumen. */
(function () {
  const { h, openOverlay, closeOverlay, range, toast } = window.App;
  const A = window.ART;
  const S = window.Store;

  const ID_RE = /^[A-Za-z0-9_-]{20,}$/;
  const urlOf = (id) => (/^https?:\/\//.test(id) ? id : 'https://script.google.com/macros/s/' + id + '/exec');
  // Acepta la dirección completa del Apps Script o solo su identificador.
  function parseId(s) {
    s = String(s || '').trim();
    const m = s.match(/\/macros\/s\/([A-Za-z0-9_-]+)\//);
    if (m) return m[1];
    if (ID_RE.test(s)) return s;
    // Para las pruebas en local.
    if (/^http:\/\/localhost(:\d+)?\//.test(s)) return s;
    return null;
  }

  // Enlace de sala (?sala=...): este ordenador queda unido a esa sala.
  (function readLink() {
    const q = new URLSearchParams(location.search);
    const id = parseId(q.get('sala'));
    if (!id) return;
    if (!S.data.room || S.data.room.id !== id) { S.data.room = { id }; S.save(); }
    q.delete('sala');
    const rest = q.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  })();

  const room = () => S.data.room || null;

  async function getJson(url) {
    const r = await fetch(url, { cache: 'no-store' });
    return r.json();
  }
  async function roster() {
    const rm = room();
    const j = await getJson(urlOf(rm.id) + '?a=lista');
    if (!j || !j.ok) throw new Error('lista');
    rm.roster = j.nombres || []; S.save();
    return rm.roster;
  }

  /* ---- resumen que se manda ---- */
  function snapshot(p) {
    const lv = (n, l) => p.progress[n].levels[l];
    const s = p.stats || {};
    const time = {};
    Object.entries(s.times || {}).forEach(([k, ms]) => { const n = +k.split('x')[0]; (time[n] = time[n] || []).push(ms); });
    Object.keys(time).forEach((n) => { const a = time[n]; time[n] = Math.round(a.reduce((x, y) => x + y, 0) / a.length); });
    return {
      v: 1, at: Date.now(), avatar: p.avatar,
      islands: range(1, 10).filter((n) => p.progress[n].conquered).length,
      levels: range(1, 10).reduce((a, n) => a + [1, 2, 3].filter((l) => lv(n, l).passed).length, 0),
      stars: range(1, 10).reduce((a, n) => a + [1, 2, 3].reduce((b, l) => b + (lv(n, l).stars || 0), 0), 0),
      chaos: (p.chaos && p.chaos.best) || 0,
      rounds: p.rounds || 0, answers: s.answers || 0, correct: s.correct || 0, bestStreak: s.bestStreak || 0,
      days: (p.days || []).length,
      medals: Object.keys(p.got || {}).length,
      tbl: s.tbl || {}, time,
      errs: Object.entries(s.errors || {}).sort((a, b) => b[1] - a[1]).slice(0, 8),
    };
  }
  // Se manda un poco después de cada partida (y se reintenta al volver a abrir si no había internet).
  let timer = null;
  function changed(p) {
    if (!p || !p.roomName || !room()) return;
    p.roomDirty = true; S.save();
    clearTimeout(timer);
    timer = setTimeout(() => send(p), 1200);
  }
  async function send(p) {
    const rm = room();
    if (!rm || !p.roomName) return;
    try {
      // text/plain y sin cors: el Apps Script lo recibe sin pedir permisos extra al navegador.
      await fetch(urlOf(rm.id), { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ nombre: p.roomName, datos: snapshot(p) }) });
      p.roomDirty = false; p.roomSent = Date.now(); S.save();
    } catch (e) { /* sin internet: se reintenta luego */ }
  }
  function flush() { S.data.profiles.forEach((p) => { if (p.roomDirty) send(p); }); }
  window.addEventListener('online', flush);
  setTimeout(flush, 3000);

  /* ---- alta del alumno: elige su nombre de la lista ---- */
  function pickName(done) {
    const box = h('div', { class: 'sala-names' }, h('div', { class: 'muted' }, '…'));
    const used = new Set(S.data.profiles.map((p) => p.roomName).filter(Boolean));
    const paint = (names) => {
      if (!names.length) { box.replaceChildren(h('p', { class: 'muted' }, t('salaEmpty'))); return; }
      box.replaceChildren(...names.map((n) => h('button', { class: 'sala-name' + (used.has(n) ? ' used' : ''), onclick: () => {
        window.Sound.tap();
        const mine = S.data.profiles.find((p) => p.roomName === n);
        if (mine) { closeOverlay(); S.select(mine.id); window.App.showProfiles(); return; }
        done(n);
      } }, n)));
    };
    const fail = () => box.replaceChildren(
      h('p', { class: 'muted' }, t('salaOffline')),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => pickName(done) }, '↻'),
        h('button', { class: 'btn ghost', onclick: () => done(null) }, t('salaWithout'))));
    openOverlay([
      h('div', { class: 'modal-title' }, '🏫 ' + t('salaPick')),
      box,
      h('button', { class: 'btn ghost', onclick: closeOverlay }, '✖'),
    ], 'sala-pick');
    const cached = (room().roster || []);
    if (cached.length) paint(cached);
    roster().then(paint).catch(() => { if (!cached.length) fail(); });
  }

  /* ---- panel del profe ---- */
  const T = () => S.data.teacher.sala || null;
  const studentLink = (id) => location.origin + location.pathname.replace(/index\.html$/, '') + '?sala=' + encodeURIComponent(id);

  function setupView(rerender) {
    const cfg = T();
    if (cfg) {
      const link = studentLink(cfg.id);
      return [
        h('div', { class: 'sala-box ok' },
          h('div', { class: 'sala-h' }, '✅ ' + t('salaReady')),
          h('div', { class: 'muted' }, t('salaShare')),
          h('div', { class: 'sala-link' }, h('code', null, link),
            h('button', { class: 'mini-btn', onclick: () => copy(link) }, '📋 ' + t('copy')))),
        h('div', { class: 'teacher-row' },
          h('button', { class: 'btn primary', onclick: () => dashboard() }, '📊 ' + t('salaOpen')),
          h('button', { class: 'btn ghost', onclick: () => { if (confirm(t('salaChange') + '?')) { delete S.data.teacher.sala; S.save(); rerender(); } } }, t('salaChange'))),
      ];
    }
    const urlInp = h('input', { class: 'sala-in', placeholder: 'https://script.google.com/macros/s/…/exec', autocomplete: 'off' });
    const keyInp = h('input', { class: 'sala-in short', placeholder: t('salaKey'), autocomplete: 'off' });
    const msg = h('div', { class: 'muted' });
    const save = async () => {
      const id = parseId(urlInp.value);
      if (!id) { msg.textContent = '⚠️ ' + t('salaBadUrl'); return; }
      msg.textContent = '…';
      try {
        const j = await getJson(urlOf(id) + '?a=datos&clave=' + encodeURIComponent(keyInp.value.trim()));
        if (!j.ok) { msg.textContent = '⚠️ ' + t('salaBadKey'); return; }
        S.data.teacher.sala = { id, key: keyInp.value.trim() }; S.save();
        toast('🏫', t('salaReady')); rerender();
      } catch (e) { msg.textContent = '⚠️ ' + t('salaNoConnect'); }
    };
    return [
      h('ol', { class: 'sala-steps' },
        h('li', null, t('salaStep1')),
        h('li', null, t('salaStep2'), ' ', h('button', { class: 'mini-btn', onclick: copyScript }, '📋 ' + t('salaCopyCode'))),
        h('li', null, t('salaStep3')),
        h('li', null, t('salaStep4')),
        h('li', null, t('salaStep5'))),
      h('div', { class: 'teacher-row' }, urlInp, keyInp, h('button', { class: 'btn primary', onclick: save }, '✔')),
      msg,
    ];
  }
  async function copyScript() {
    try { const r = await fetch('tools/sala.gs', { cache: 'no-store' }); copy(await r.text()); }
    catch (e) { toast('⚠️', t('salaNoConnect')); }
  }
  function copy(text) {
    const ok = () => toast('📋', t('copied'));
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, () => fallbackCopy(text, ok));
    else fallbackCopy(text, ok);
  }
  function fallbackCopy(text, ok) {
    const ta = h('textarea', { style: { position: 'fixed', opacity: 0 } }); ta.value = text;
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); ok(); } catch (e) { /* nada */ }
    ta.remove();
  }

  /* ---- gráficas ---- */
  const pct = (ok, tot) => (tot ? Math.round((100 * ok) / tot) : null);
  // Barras verticales (una por tabla), con el valor encima y etiquetas «mejor» / «a reforzar».
  function tableChart(rows) {
    const valid = rows.filter((r) => r.v !== null);
    const best = valid.length ? valid.reduce((a, b) => (b.v > a.v ? b : a)) : null;
    const worst = valid.length > 1 ? valid.reduce((a, b) => (b.v < a.v ? b : a)) : null;
    return h('div', null, h('div', { class: 'vchart', role: 'img', 'aria-label': t('dashTables') },
      rows.map((r) => h('div', { class: 'vcol' + (r === worst ? ' worst' : '') + (r === best ? ' best' : ''),
        title: '×' + r.n + ': ' + (r.v === null ? '—' : r.v + '% · ' + r.tot + ' ' + t('dashAnswers') + (r.ms ? ' · ' + (r.ms / 1000).toFixed(1) + ' s' : '')), tabindex: 0 },
        h('div', { class: 'vval' }, r.v === null ? '—' : r.v + '%'),
        h('div', { class: 'vtrack' }, h('div', { class: 'vbar', style: { height: (r.v || 0) + '%' } })),
        h('div', { class: 'vlab' }, '×' + r.n),
        h('div', { class: 'vtag' }, r === best ? '★' : r === worst ? '⚠' : '')))),
      h('div', { class: 'vlegend' }, h('span', { class: 'lg-best' }, '★ ' + t('dashBest')), h('span', { class: 'lg-worst' }, '⚠ ' + t('dashWorst'))));
  }
  // Barras horizontales con nombre, barra y valor.
  function hbars(list, max, fmt, cls) {
    if (!list.length) return h('p', { class: 'muted' }, t('noData'));
    return h('div', { class: 'hchart ' + (cls || '') }, list.map((x) => h('div', { class: 'hrow', title: x.name + ': ' + fmt(x), tabindex: 0 },
      h('span', { class: 'hname' }, A.avatar(x.avatar), h('span', null, x.name)),
      h('span', { class: 'htrack' }, h('span', { class: 'hbar', style: { width: Math.max(2, Math.round((100 * x.val) / (max || 1))) + '%' } })),
      h('span', { class: 'hval' }, fmt(x)))));
  }
  function tile(icon, value, label) {
    return h('div', { class: 'dtile' }, h('div', { class: 'dt-ico' }, icon), h('div', { class: 'dt-val' }, value), h('div', { class: 'dt-lab' }, label));
  }

  async function dashboard() {
    const cfg = T();
    const body = h('div', { class: 'dash-body' }, h('p', { class: 'muted' }, '…'));
    openOverlay([
      h('div', { class: 'modal-head' }, h('div', { class: 'modal-title' }, '📊 ' + t('dashTitle')),
        h('button', { class: 'icon-btn', onclick: () => window.Teacher.open(true) }, '✖')),
      body,
    ], 'teacher dash');
    let j;
    try { j = await getJson(urlOf(cfg.id) + '?a=datos&clave=' + encodeURIComponent(cfg.key)); }
    catch (e) { body.replaceChildren(h('p', { class: 'muted' }, '⚠️ ' + t('salaNoConnect')), h('button', { class: 'btn', onclick: dashboard }, '↻')); return; }
    if (!j.ok) { body.replaceChildren(h('p', { class: 'muted' }, '⚠️ ' + t('salaBadKey'))); return; }
    const names = j.nombres || [];
    const studs = (j.alumnos || []).filter((x) => x && x.nombre).map((x) => ({ ...x, name: x.nombre, acc: pct(x.correct, x.answers) }));
    const played = studs.filter((x) => x.rounds > 0);
    const notYet = names.filter((n) => !played.some((x) => x.name === n));
    // Por tablas: aciertos y fallos de toda la clase.
    const tables = range(1, 10).map((n) => {
      let ok = 0, ko = 0, ms = 0, mc = 0;
      played.forEach((x) => { const c = x.tbl && x.tbl[n]; if (c) { ok += c[0]; ko += c[1]; } if (x.time && x.time[n]) { ms += x.time[n]; mc++; } });
      return { n, v: pct(ok, ok + ko), tot: ok + ko, ms: mc ? Math.round(ms / mc) : 0 };
    });
    const answered = played.filter((x) => x.answers >= 20);
    const classAcc = pct(played.reduce((a, x) => a + x.correct, 0), played.reduce((a, x) => a + x.answers, 0));
    const valid = tables.filter((r) => r.v !== null);
    const worst = valid.length ? valid.reduce((a, b) => (b.v < a.v ? b : a)) : null;
    const far = played.map((x) => ({ ...x, val: x.levels + x.chaos })).sort((a, b) => b.val - a.val);
    const sharp = answered.map((x) => ({ ...x, val: x.acc })).sort((a, b) => b.val - a.val);
    const weakest = (x) => { const r = range(1, 10).map((n) => ({ n, c: x.tbl && x.tbl[n] })).filter((r) => r.c && r.c[0] + r.c[1] >= 5);
      if (!r.length) return null; return r.reduce((a, b) => (b.c[0] / (b.c[0] + b.c[1]) < a.c[0] / (a.c[0] + a.c[1]) ? b : a)).n; };
    // Necesitan un empujón: los de menos acierto (con suficientes respuestas) y, si no, los que menos han avanzado.
    const help = (answered.length >= 4 ? answered.slice().sort((a, b) => a.acc - b.acc) : played.slice().sort((a, b) => a.levels - b.levels)).slice(0, 5)
      .map((x) => ({ ...x, val: answered.length >= 4 ? x.acc : x.levels }));
    const errs = {};
    played.forEach((x) => (x.errs || []).forEach(([k, c]) => { errs[k] = (errs[k] || 0) + c; }));
    const topErr = Object.entries(errs).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const date = (ms) => (ms ? new Date(ms).toLocaleDateString(window.langInfo().locale, { day: 'numeric', month: 'short' }) : '—');
    const lvlFmt = (x) => x.levels + '/30' + (x.chaos ? ' · 🌀' + x.chaos : '');
    body.replaceChildren(
      h('div', { class: 'dtiles' },
        tile('👥', played.length + '/' + (names.length || played.length), t('dashPlayed')),
        tile('🎮', played.reduce((a, x) => a + x.rounds, 0), t('dashRounds')),
        tile('🎯', classAcc === null ? '—' : classAcc + '%', t('dashAcc')),
        tile('⚠️', worst ? '×' + worst.n : '—', t('dashToWork'))),
      h('section', { class: 'dsec' }, h('h3', null, t('dashTables')), h('p', { class: 'dsub' }, t('dashTablesSub')), tableChart(tables)),
      h('div', { class: 'dgrid' },
        h('section', { class: 'dsec' }, h('h3', null, '🚀 ' + t('dashFar')), hbars(far.slice(0, 5), 30 + Math.max(0, ...far.map((x) => x.chaos)), lvlFmt)),
        h('section', { class: 'dsec' }, h('h3', null, '🎯 ' + t('dashSharp')), hbars(sharp.slice(0, 5), 100, (x) => x.acc + '%'))),
      h('section', { class: 'dsec help' }, h('h3', null, '🤝 ' + t('dashHelp')), h('p', { class: 'dsub' }, t('dashHelpSub')),
        hbars(help, answered.length >= 4 ? 100 : 30, (x) => (answered.length >= 4 ? x.acc + '%' : x.levels + '/30') + (weakest(x) ? ' · ×' + weakest(x) : ''), 'warm')),
      topErr.length ? h('section', { class: 'dsec' }, h('h3', null, t('dashErrors')),
        h('div', { class: 'derrs' }, topErr.map(([k, c]) => h('span', { class: 'derr' }, k.replace('x', ' × '), h('b', null, c))))) : null,
      notYet.length ? h('section', { class: 'dsec' }, h('h3', null, t('dashNotYet') + ' (' + notYet.length + ')'),
        h('div', { class: 'derrs' }, notYet.map((n) => h('span', { class: 'derr ghost' }, n)))) : null,
      h('section', { class: 'dsec' }, h('h3', null, t('dashAll')),
        h('div', { class: 'table-wrap' }, h('table', { class: 'tt' },
          h('thead', null, h('tr', null, [t('dashName'), '🏝️', t('dashLevels'), '🎯', '🎮', t('dashWeak'), t('lastPlayed')].map((c) => h('th', null, c)))),
          h('tbody', null, studs.slice().sort((a, b) => a.name.localeCompare(b.name, 'es')).map((x) => h('tr', null,
            h('td', null, x.name), h('td', null, x.islands + '/10'), h('td', null, lvlFmt(x)),
            h('td', null, x.acc === null ? '—' : x.acc + '%'), h('td', null, x.rounds), h('td', null, weakest(x) ? '×' + weakest(x) : '—'),
            h('td', null, date(x.at)))))))),
      h('div', { class: 'teacher-row' },
        h('button', { class: 'btn', onclick: dashboard }, '↻ ' + t('dashRefresh')),
        h('button', { class: 'btn ghost', onclick: () => download(j) }, '⬇️ ' + t('dashDownload'))));
  }
  function download(j) {
    const blob = new Blob([JSON.stringify(j, null, 1)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'clase-viaje-por-las-tablas-' + new Date().toISOString().slice(0, 10) + '.json' });
    document.body.appendChild(a); a.click(); a.remove();
  }

  window.Sala = { room, changed, pickName, setupView, dashboard, snapshot };
})();
