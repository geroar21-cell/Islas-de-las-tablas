/* Zona de adultos: PIN, tiempos, exportar e importar el progreso. */
(function () {
  const { h, openOverlay, closeOverlay, range, toast } = window.App;
  const A = window.ART;
  const S = window.Store;

  function open(direct) {
    if (direct === true) { panel('sala'); return; }
    let code = '';
    const dots = h('div', { class: 'pin-dots' });
    const msg = h('div', { class: 'pin-msg' }, t('pinHelp'));
    function paint() {
      dots.replaceChildren(...[0, 1, 2, 3].map((i) => h('i', { class: i < code.length ? 'on' : '' })));
    }
    function press(k) {
      if (k === '⌫') code = code.slice(0, -1);
      else if (code.length < 4) code += k;
      paint();
      if (code.length === 4) {
        if (code === S.data.teacher.pin) { panel('device'); }
        else { msg.textContent = t('wrongPin'); dots.classList.add('shake'); setTimeout(() => { dots.classList.remove('shake'); code = ''; paint(); }, 500); }
      }
    }
    paint();
    openOverlay([
      h('div', { class: 'modal-title' }, '🔒 ' + t('teacher')),
      dots, msg,
      h('div', { class: 'keypad small' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '✖', '0', '⌫'].map((k) =>
        h('button', { class: 'key', onclick: () => (k === '✖' ? closeOverlay() : press(k)) }, k))),
    ]);
  }

  /* ---- resúmenes ---- */
  function summary(p) {
    const conquered = range(1, 10).filter((n) => p.progress[n].conquered).length;
    const acc = p.stats.answers ? Math.round((p.stats.correct / p.stats.answers) * 100) : null;
    const topErrors = Object.entries(p.stats.errors || {}).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return { conquered, acc, topErrors };
  }
  function cellFor(p, n) {
    const pr = p.progress[n];
    if (pr.conquered) return h('td', { class: 'c-done', title: t('conqueredShort') }, '🏝️');
    const passed = [1, 2, 3].filter((l) => pr.levels[l].passed).length;
    return h('td', { class: passed ? 'c-some' : 'c-none', title: passed + '/3' }, passed ? passed + '/3' : '·');
  }
  const errLabel = ([k, c]) => k.replace('x', '×') + ' (' + c + ')';
  const dateStr = (ms) => (ms ? new Date(ms).toLocaleDateString(window.langInfo().locale) : '—');

  function progressTable(list, withTime) {
    if (!list.length) return h('p', { class: 'muted' }, t('noData'));
    return h('div', { class: 'table-wrap' }, h('table', { class: 'tt' },
      h('thead', null, h('tr', null,
        h('th', null, t('student')),
        range(1, 10).map((n) => h('th', null, '×' + n)),
        h('th', null, '🏝️'), h('th', null, t('accuracy')), h('th', null, t('frequentErrors')),
        h('th', null, t('lastPlayed')),
        withTime ? h('th', null, '⏳ ' + t('timeLimit')) : null,
        withTime ? h('th', null, '📌 ' + t('taskLabel')) : null,
        withTime ? h('th', null, t('choicesMode')) : null,
        withTime ? h('th', null, '') : null)),
      h('tbody', null, list.map((p) => {
        const s = summary(p);
        return h('tr', null,
          h('td', { class: 'sname' }, h('span', { class: 'tav' }, A.avatar(p.avatar)), p.name,
            h('button', { class: 'mini-btn', title: t('report'), onclick: () => studentReport(p, withTime) }, '🖨️')),
          range(1, 10).map((n) => cellFor(p, n)),
          h('td', null, s.conquered + '/10'),
          h('td', null, s.acc === null ? '—' : s.acc + '%'),
          h('td', { class: 'errs' }, s.topErrors.map(errLabel).join(', ') || '—'),
          h('td', null, dateStr(p.lastPlayed)),
          withTime ? h('td', null, timeInput(p)) : null,
          withTime ? h('td', null, taskInput(p)) : null,
          withTime ? h('td', null, choicesInput(p)) : null,
          withTime ? h('td', null, h('button', { class: 'mini-btn danger', title: t('deletePlayer'), onclick: () => {
            if (confirm(t('confirmDelete', { name: p.name }))) { S.deleteProfile(p.id); panel('device'); }
          } }, '🗑️')) : null);
      }))));
  }
  function timeInput(p) {
    const inp = h('input', { type: 'number', min: 20, max: 600, step: 5, class: 'num', value: p.timeLimit || '', placeholder: String(S.data.teacher.defaultTime) });
    inp.addEventListener('change', () => {
      const v = parseInt(inp.value, 10);
      p.timeLimit = v >= 20 ? Math.min(v, 600) : null;
      S.save();
    });
    return h('span', null, inp, ' s');
  }

  // Tarea recomendada: isla + nivel. El loro se la indica al alumno al entrar.
  function taskInput(p) {
    const isl = h('select', { class: 'sel' }, h('option', { value: '' }, t('noTask')),
      range(1, 10).map((n) => h('option', { value: n }, '×' + n)));
    const lvl = h('select', { class: 'sel' }, [1, 2, 3].map((l) => h('option', { value: l }, t('level' + l) + ' · ' + t('diff' + l))));
    if (p.task) { isl.value = p.task.n; lvl.value = p.task.l; }
    const save = () => {
      p.task = isl.value ? { n: +isl.value, l: +lvl.value } : undefined;
      if (!p.task) delete p.task;
      lvl.disabled = !isl.value;
      S.save();
    };
    lvl.disabled = !isl.value;
    isl.addEventListener('change', save);
    lvl.addEventListener('change', save);
    return h('span', { class: 'task-in' }, isl, lvl);
  }
  // Respuesta con opciones (3 botones en lugar del teclado), para alumnado con NEE.
  function choicesInput(p) {
    const cb = h('input', { type: 'checkbox', class: 'chk' });
    cb.checked = !!p.choices;
    cb.addEventListener('change', () => { p.choices = cb.checked; S.save(); });
    return h('label', { class: 'chk-wrap' }, cb);
  }

  /* ---- informes imprimibles ---- */
  const medalsOf = (p) => Object.keys(p.got || p.medals || {}).length;
  const starsOf = (p) => range(1, 10).reduce((a, n) => a + [1, 2, 3].reduce((b, l) => b + (p.progress[n].levels[l].stars || 0), 0), 0);
  const cardsOf = (p) => range(1, 10).reduce((a, n) => a + [1, 2, 3].filter((l) => p.progress[n].levels[l].passed).length, 0);
  const fmt = window.App.fmtTime;
  function reportShell(title, body, back) {
    openOverlay([
      h('div', { class: 'modal-head no-print' },
        h('button', { class: 'btn ghost', onclick: back }, '⬅'),
        h('button', { class: 'btn primary', onclick: () => window.print() }, '🖨️ ' + t('printBtn'))),
      h('div', { class: 'print-area' },
        h('div', { class: 'rep-head' }, h('h2', null, title),
          h('div', { class: 'muted' }, t('gameName') + ' · ' + t('generated', { d: new Date().toLocaleDateString(window.langInfo().locale) }))),
        body),
    ], 'teacher report');
  }
  function studentReport(p, fromDevice) {
    const s = summary(p);
    const allErr = Object.entries(p.stats.errors || {}).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const levelCell = (lv) => (lv.passed ? '★'.repeat(lv.stars || 0) + '☆'.repeat(3 - (lv.stars || 0)) + (lv.bestTime ? '  ' + fmt(lv.bestTime) : '') : '—');
    reportShell(p.name, [
      h('div', { class: 'rep-stats' },
        h('span', { class: 'rep-av' }, A.avatar(p.avatar)),
        h('div', null, h('b', null, s.conquered + '/10'), h('small', null, t('islands'))),
        h('div', null, h('b', null, s.acc === null ? '—' : s.acc + '%'), h('small', null, t('accuracy'))),
        h('div', null, h('b', null, starsOf(p) + '/90'), h('small', null, t('starsLabel'))),
        h('div', null, h('b', null, cardsOf(p) + '/30'), h('small', null, t('album'))),
        h('div', null, h('b', null, medalsOf(p)), h('small', null, t('medals'))),
        h('div', null, h('b', null, dateStr(p.lastPlayed)), h('small', null, t('lastPlayed')))),
      h('table', { class: 'tt rep-table' },
        h('thead', null, h('tr', null, h('th', null, ''), [1, 2, 3].map((l) => h('th', null, t('level' + l))), h('th', null, '🏝️'))),
        h('tbody', null, range(1, 10).map((n) => h('tr', null,
          h('td', null, h('b', null, '×' + n)),
          [1, 2, 3].map((l) => h('td', null, levelCell(p.progress[n].levels[l]))),
          h('td', null, p.progress[n].conquered ? '✔' : ''))))),
      h('p', null, h('b', null, t('frequentErrors') + ': '), allErr.map(errLabel).join(' · ') || '—'),
    ], () => panel(fromDevice ? 'device' : 'class'));
  }
  function classReport(list, fromDevice) {
    reportShell(t('classReport'), [
      h('table', { class: 'tt rep-table' },
        h('thead', null, h('tr', null, h('th', null, t('student')), h('th', null, '🏝️'), h('th', null, t('accuracy')),
          h('th', null, t('starsLabel')), h('th', null, t('album')), h('th', null, t('medals')), h('th', null, t('frequentErrors')), h('th', null, t('lastPlayed')))),
        h('tbody', null, list.map((p) => {
          const s = summary(p);
          return h('tr', null, h('td', null, p.name), h('td', null, s.conquered + '/10'), h('td', null, s.acc === null ? '—' : s.acc + '%'),
            h('td', null, starsOf(p)), h('td', null, cardsOf(p) + '/30'), h('td', null, medalsOf(p)),
            h('td', null, s.topErrors.map(errLabel).join(', ') || '—'), h('td', null, dateStr(p.lastPlayed)));
        }))),
      classErrors(list),
    ], () => panel(fromDevice ? 'device' : 'class'));
  }

  function classErrors(list) {
    const all = {};
    list.forEach((p) => Object.entries(p.stats.errors || {}).forEach(([k, c]) => { all[k] = (all[k] || 0) + c; }));
    const top = Object.entries(all).sort((a, b) => b[1] - a[1]).slice(0, 10);
    if (!top.length) return null;
    return h('div', { class: 'class-errors' }, h('b', null, t('frequentErrors') + ': '), top.map(errLabel).join(' · '));
  }

  /* ---- exportar / importar ---- */
  // El archivo exportado es una página que se lee bien al abrirla (resumen de cada jugador)
  // y que lleva dentro los datos para importarlos en otro dispositivo.
  const esc = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function exportHtml(payload) {
    const loc = window.langInfo().locale;
    const stars = (lv) => (lv.passed ? '★'.repeat(lv.stars || 0) + '☆'.repeat(3 - (lv.stars || 0)) : '');
    const players = payload.profiles.map((p) => {
      const s = summary(p);
      const allErr = Object.entries(p.stats.errors || {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
      const rows = range(1, 10).map((n) => {
        const pr = p.progress[n];
        const cells = [1, 2, 3].map((l) => {
          const lv = pr.levels[l];
          return '<td>' + (lv.passed ? '<span class="st">' + stars(lv) + '</span>' + (lv.bestTime ? '<small>' + fmt(lv.bestTime) + '</small>' : '') : '<span class="no">—</span>') + '</td>';
        }).join('');
        return '<tr' + (pr.conquered ? ' class="done"' : '') + '><th>×' + n + '</th>' + cells + '<td class="fl">' + (pr.conquered ? '🚩' : '') + '</td></tr>';
      }).join('');
      return '<section class="card"><header><span class="av">' + esc((window.AVATAR_EMOJI && window.AVATAR_EMOJI[p.avatar]) || p.avatar) + '</span><h2>' + esc(p.name) + '</h2></header>' +
        '<div class="kpis">' +
        '<div><b>' + s.conquered + '/10</b><small>' + esc(t('islands')) + '</small></div>' +
        '<div><b>' + (s.acc === null ? '—' : s.acc + '%') + '</b><small>' + esc(t('accuracy')) + '</small></div>' +
        '<div><b>' + starsOf(p) + '/90</b><small>' + esc(t('starsLabel')) + '</small></div>' +
        '<div><b>' + medalsOf(p) + '</b><small>' + esc(t('medals')) + '</small></div>' +
        '<div><b>' + esc(dateStr(p.lastPlayed)) + '</b><small>' + esc(t('lastPlayed')) + '</small></div></div>' +
        '<table><thead><tr><th></th><th>' + esc(t('level1')) + '</th><th>' + esc(t('level2')) + '</th><th>' + esc(t('level3')) + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p class="err"><b>' + esc(t('frequentErrors')) + ':</b> ' + esc(allErr.map(errLabel).join(' · ') || '—') + '</p></section>';
    }).join('');
    const data = JSON.stringify(payload).replace(/</g, '\\u003c');
    return '<!DOCTYPE html><html lang="' + esc(window.langInfo().code || 'es') + '"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(t('gameName')) + ' · ' + esc(t('progressTitle')) + '</title><style>' +
      'body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#eaf7fb;color:#1f3554}' +
      '.top{background:linear-gradient(180deg,#7fd8ee,#3fb6d3);color:#fff;padding:22px 18px 26px;text-align:center}' +
      '.top h1{margin:0;font-size:26px}.top p{margin:6px 0 0;opacity:.9}' +
      'main{max-width:760px;margin:-14px auto 0;padding:0 12px 30px}' +
      '.card{background:#fff;border-radius:20px;box-shadow:0 6px 20px rgba(0,60,90,.12);padding:16px;margin:14px 0}' +
      '.card header{display:flex;align-items:center;gap:10px}.av{font-size:38px}.card h2{margin:0;font-size:24px}' +
      '.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin:12px 0}' +
      '.kpis div{background:#f1f8fb;border-radius:14px;padding:8px;text-align:center}.kpis b{display:block;font-size:20px}.kpis small{color:#5b6f86}' +
      'table{width:100%;border-collapse:collapse;font-size:15px}th,td{padding:6px 4px;text-align:center;border-bottom:1px solid #e6eef2}' +
      'tbody th{text-align:left;font-size:17px}tr.done{background:#fff8dc}.st{color:#e8a400;letter-spacing:1px}td small{display:block;color:#5b6f86}.no{color:#b8c4cc}' +
      '.err{margin:12px 0 0;color:#5b6f86}.note{font-size:14px;color:#5b6f86;text-align:center;margin-top:20px}' +
      '@media print{body{background:#fff}.card{box-shadow:none;border:1px solid #ddd;break-inside:avoid}}' +
      '</style></head><body><div class="top"><h1>' + esc(t('gameName')) + '</h1><p>' + esc(t('progressTitle')) + ' · ' +
      esc(new Date(payload.exported).toLocaleString(loc)) + '</p></div><main>' + players +
      '<p class="note">' + esc(t('exportNote')) + '</p></main>' +
      '<script type="application/json" id="vxt-data">' + data + '</script></body></html>';
  }
  async function exportFile() {
    const payload = S.exportPayload();
    const names = payload.profiles.map((p) => p.name).join('-').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '').slice(0, 40);
    const name = 'viaje-por-las-tablas-' + (names ? names + '-' : '') + new Date().toISOString().slice(0, 10) + '.html';
    const blob = new Blob([exportHtml(payload)], { type: 'text/html' });
    // En el móvil se abre el menú de compartir (WhatsApp, correo, Drive…); si no se puede, se descarga.
    try {
      const file = new File([blob], name, { type: 'text/html' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
        await navigator.share({ files: [file], title: t('gameName') });
        return;
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  // Acepta el archivo nuevo (.html con los datos dentro) y el antiguo (.json).
  function parseExport(text) {
    const m = text.match(/<script type="application\/json" id="vxt-data">([\s\S]*?)<\/script>/);
    return JSON.parse(m ? m[1] : text);
  }
  function importFiles(files, done) {
    let total = 0;
    let pending = files.length;
    if (!pending) return;
    [...files].forEach((f) => {
      const r = new FileReader();
      r.onload = () => {
        try { total += S.importPayload(parseExport(r.result)); } catch (e) { /* archivo no válido */ }
        if (--pending === 0) { toast('📥', t('imported', { n: total })); done(); }
      };
      r.readAsText(f);
    });
  }

  /* ---- panel ---- */
  function panel(tab) {
    const d = S.data;
    const tabs = h('div', { class: 'tabs' },
      h('button', { class: 'tab' + (tab === 'device' ? ' on' : ''), onclick: () => panel('device') }, '📱 ' + t('thisDevice')),
      h('button', { class: 'tab' + (tab === 'class' ? ' on' : ''), onclick: () => panel('class') }, '👥 ' + t('classView')),
      window.Sala ? h('button', { class: 'tab' + (tab === 'sala' ? ' on' : ''), onclick: () => panel('sala') }, '🏫 ' + t('salaTab')) : null);
    let body;
    if (tab === 'device') {
      const defInp = h('input', { type: 'number', min: 20, max: 600, step: 5, class: 'num', value: d.teacher.defaultTime });
      defInp.addEventListener('change', () => {
        const v = parseInt(defInp.value, 10);
        if (v >= 20) { d.teacher.defaultTime = Math.min(v, 600); S.save(); panel('device'); }
      });
      const pinInp = h('input', { type: 'text', inputmode: 'numeric', maxlength: 4, class: 'num', placeholder: '····' });
      body = [
        progressTable(d.profiles, true),
        h('p', { class: 'muted' }, t('legend')),
        h('div', { class: 'teacher-row' },
          h('label', null, '⏳ ' + t('defaultTime') + ' ', defInp, ' s'),
          h('label', null, '🔑 ' + t('newPin') + ' ', pinInp,
            h('button', { class: 'mini-btn', onclick: () => {
              if (/^\d{4}$/.test(pinInp.value)) { d.teacher.pin = pinInp.value; S.save(); toast('🔑', t('changePin'), '✔'); pinInp.value = ''; }
            } }, '✔'))),
        h('div', { class: 'teacher-row' },
          h('button', { class: 'btn primary', onclick: exportFile }, '📤 ' + t('exportFile')),
          d.profiles.length ? h('button', { class: 'btn', onclick: () => classReport(d.profiles, true) }, '🖨️ ' + t('classReport')) : null,
          h('span', { class: 'muted' }, t('exportHelp'))),
      ];
    } else if (tab === 'sala') {
      body = window.Sala.setupView(() => panel('sala'));
    } else {
      const local = d.profiles;
      const merged = Object.values(d.classData).filter((p) => !local.some((l) => l.id === p.id)).concat(local);
      merged.sort((a, b) => a.name.localeCompare(b.name, 'es'));
      const file = h('input', { type: 'file', accept: '.html,.htm,.json,text/html,application/json', multiple: true, style: { display: 'none' } });
      file.addEventListener('change', () => importFiles(file.files, () => panel('class')));
      body = [
        h('div', { class: 'teacher-row' },
          h('button', { class: 'btn primary', onclick: () => file.click() }, '📥 ' + t('importFiles')), file,
          h('button', { class: 'btn ghost', onclick: () => { if (confirm(t('clearClass') + '?')) { d.classData = {}; S.save(); panel('class'); } } }, '🧹 ' + t('clearClass')),
          merged.length ? h('button', { class: 'btn', onclick: () => classReport(merged, false) }, '🖨️ ' + t('classReport')) : null),
        progressTable(merged, false),
        h('p', { class: 'muted' }, t('legend')),
        classErrors(merged),
      ];
    }
    openOverlay([
      h('div', { class: 'modal-head' }, h('div', { class: 'modal-title' }, '🔑 ' + t('teacherPanel')),
        h('button', { class: 'icon-btn', onclick: () => { closeOverlay(); window.App.showProfiles(); } }, '✖')),
      tabs, body,
    ], 'teacher');
  }

  window.Teacher = { open };
})();
