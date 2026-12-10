/* Sonidos sintetizados (sin archivos) y voz lectora del navegador. */
(function () {
  let ctx = null;
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type, vol, slideTo) {
    const a = ac();
    if (!a) return;
    const t0 = a.currentTime + start;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(a.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function enabled() {
    const p = window.Store && window.Store.current();
    return !p || p.settings.sound;
  }

  const Sound = {
    correct() {
      if (!enabled()) return;
      tone(880, 0, 0.18, 'sine', 0.22);
      tone(1318.5, 0.09, 0.3, 'sine', 0.2);
    },
    wrong() {
      if (!enabled()) return;
      tone(260, 0, 0.35, 'triangle', 0.18, 190);
    },
    tap() {
      if (!enabled()) return;
      tone(600, 0, 0.06, 'sine', 0.08);
    },
    pop() {
      if (!enabled()) return;
      tone(500, 0, 0.08, 'sine', 0.06, 900);
    },
    win() {
      if (!enabled()) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.35, 'sine', 0.2));
    },
    fanfare() {
      if (!enabled()) return;
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => tone(f, i * 0.13, i === notes.length - 1 ? 0.8 : 0.3, 'triangle', 0.2));
    },
    tick() {
      if (!enabled()) return;
      tone(1200, 0, 0.04, 'square', 0.03);
    },
    unlock() { ac(); },
  };

  let esVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    esVoice = vs.find((v) => /^es[-_]ES/i.test(v.lang)) || vs.find((v) => /^es/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }

  const Voice = {
    say(text) {
      const p = window.Store && window.Store.current();
      if (p && (!p.settings.voice || !p.settings.sound)) return;
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = esVoice ? esVoice.lang : 'es-ES';
      if (esVoice) u.voice = esVoice;
      u.rate = 0.9;
      speechSynthesis.speak(u);
    },
    stop() { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
  };

  window.Sound = Sound;
  window.Voice = Voice;
})();
