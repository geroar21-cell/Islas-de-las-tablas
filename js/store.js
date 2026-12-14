/* Almacenamiento local (localStorage). No se envía nada a internet. */
(function () {
  const KEY = 'islas-de-las-tablas.v1';

  function blank() {
    return {
      profiles: [],
      currentId: null,
      teacher: { pin: '1234', defaultTime: window.DEFAULT_FINAL_TIME },
      classData: {}, // id -> perfil importado
      deviceId: 'd' + Math.random().toString(36).slice(2, 10),
    };
  }

  function emptyProgress() {
    const p = {};
    for (let n = 1; n <= 10; n++) {
      p[n] = { levels: { 1: {}, 2: {}, 3: {} }, conquered: false, visited: false };
    }
    return p;
  }

  let data;
  try {
    data = JSON.parse(localStorage.getItem(KEY)) || blank();
  } catch (e) {
    data = blank();
  }
  if (!data.deviceId) data.deviceId = blank().deviceId;
  // El tiempo del nivel oro bajó de 90 a 60 s: si seguía el valor de antes, se actualiza (si el docente puso otro, se respeta).
  if (data.teacher && !data.teacher.time60) {
    if (data.teacher.defaultTime === 90) data.teacher.defaultTime = window.DEFAULT_FINAL_TIME;
    data.teacher.time60 = true;
  }

  const Store = {
    get data() { return data; },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* sin espacio */ }
    },
    newProfile(name, avatar) {
      const p = {
        id: data.deviceId + '-' + Date.now().toString(36),
        name: name.trim().slice(0, 20),
        avatar,
        created: Date.now(),
        lastPlayed: null,
        timeLimit: null, // null = usar el del docente
        settings: { sound: true, voice: true, dyslexia: false, calm: false, easy: false, lang: data.lang || 'es' },
        progress: emptyProgress(),
        stats: { answers: 0, correct: 0, bestStreak: 0, streak: 0, errors: {} },
        medals: {},
        cards: {},
      };
      data.profiles.push(p);
      data.currentId = p.id;
      Store.save();
      return p;
    },
    deleteProfile(id) {
      data.profiles = data.profiles.filter((p) => p.id !== id);
      if (data.currentId === id) data.currentId = null;
      Store.save();
    },
    current() {
      return data.profiles.find((p) => p.id === data.currentId) || null;
    },
    select(id) { data.currentId = id; Store.save(); },
    finalTime(p) { return p.timeLimit || data.teacher.defaultTime || window.DEFAULT_FINAL_TIME; },
    exportPayload() {
      return {
        app: 'islas-de-las-tablas',
        version: 1,
        exported: new Date().toISOString(),
        deviceId: data.deviceId,
        profiles: data.profiles.map((p) => ({
          id: p.id, name: p.name, avatar: p.avatar, created: p.created, lastPlayed: p.lastPlayed,
          timeLimit: p.timeLimit, progress: p.progress, stats: p.stats, medals: p.got || {}, perfectRounds: p.perfectRounds || 0, reviewCount: p.reviewCount || 0,
        })),
      };
    },
    importPayload(obj) {
      if (!obj || obj.app !== 'islas-de-las-tablas' || !Array.isArray(obj.profiles)) return 0;
      let n = 0;
      obj.profiles.forEach((p) => {
        const prev = data.classData[p.id];
        if (!prev || (p.lastPlayed || 0) >= (prev.lastPlayed || 0)) data.classData[p.id] = p;
        n++;
      });
      Store.save();
      return n;
    },
  };
  window.Store = Store;
})();
