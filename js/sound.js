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

  /* ---------- voz ----------
     La calidad depende del dispositivo. Elegimos automáticamente la voz española
     más natural disponible (voces "Natural", "Online", "Google", "Premium"...)
     y el usuario puede elegir otra en Ajustes. */
  let allVoices = [];
  // Voces del idioma actual, de más natural a menos.
  function langVoices() {
    return allVoices.filter((v) => voiceScore(v) >= 0).sort((a, b) => voiceScore(b) - voiceScore(a));
  }
  function voiceScore(v) {
    const n = v.name.toLowerCase();
    let s = 0;
    const info = window.langInfo ? window.langInfo() : { voice: 'es', locale: 'es-ES' };
    const lang = v.lang.replace('_', '-').toLowerCase();
    if (lang === info.locale.toLowerCase()) s += 30;
    else if (lang.split('-')[0] === info.voice) s += 20;
    else return -1;
    if (/natural|neural|online/.test(n)) s += 50;
    if (/premium|enhanced|mejorad/.test(n)) s += 45;
    if (/google/.test(n)) s += 35;
    if (/(elvira|alvaro|ximena|dalia|jorge|monica|mónica|paulina|marisol|siri)/.test(n)) s += 15;
    if (/espeak|robot|compact/.test(n)) s -= 40;
    if (!v.localService) s += 5;
    return s;
  }
  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    allVoices = speechSynthesis.getVoices();
  }
  if ('speechSynthesis' in window) {
    loadVoices();
    speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', loadVoices)
      : (speechSynthesis.onvoiceschanged = loadVoices);
  }
  function chosenVoice() {
    const p = window.Store && window.Store.current();
    const want = p && p.settings.voiceName;
    const voices = langVoices();
    return (want && voices.find((v) => v.name === want)) || voices[0] || null;
  }

  const Voice = {
    list: () => langVoices(),
    current: chosenVoice,
    say(text, force) {
      const p = window.Store && window.Store.current();
      if (!force && p && (!p.settings.voice || !p.settings.sound)) return;
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = chosenVoice();
      // Sin voz en este idioma: mejor callar que leerlo con la pronunciación de otro.
      if (!v && allVoices.length) return;
      u.lang = v ? v.lang : (window.langInfo ? window.langInfo().locale : 'es-ES');
      if (v) { try { u.voice = v; } catch (e) { /* voz no válida */ } }
      u.rate = 0.95;
      u.pitch = 1.05;
      speechSynthesis.speak(u);
    },
    stop() { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
  };

  window.Sound = Sound;
  window.Voice = Voice;
})();
