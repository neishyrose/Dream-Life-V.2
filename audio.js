/* Sound and music for My Dream Life.
   Swap a sound by replacing the file in assets/audio and keeping the same name,
   or point the entry in SFX / MUSIC at a new file. MP3 plays in iOS Safari and Chrome. */
(function () {
  const STORAGE_KEY = 'dreamlife-audio';
  const DEFAULTS = { soundEnabled: true, soundEffects: 70, musicEnabled: true, music: 30 };
  const SFX = {
    click: 'assets/audio/sfx/click.mp3',
    error: 'assets/audio/sfx/error.mp3',
    confirm: 'assets/audio/sfx/confirm.mp3',
    cancel: 'assets/audio/sfx/cancel.mp3',
    tick: 'assets/audio/sfx/tick.mp3',
    notify: 'assets/audio/sfx/notify.mp3',
    coins: 'assets/audio/sfx/coins.mp3',
    'shop-coins': 'assets/audio/sfx/shop-coins.mp3',
    xp: 'assets/audio/sfx/xp.mp3',
    energy: 'assets/audio/sfx/energy.mp3',
    multiplier: 'assets/audio/sfx/multiplier.mp3',
    levelup: 'assets/audio/sfx/levelup.mp3',
    plan: 'assets/audio/sfx/plan.mp3',
    surprise: 'assets/audio/sfx/surprise.mp3',
    combo: 'assets/audio/sfx/combo.mp3',
    card: 'assets/audio/sfx/card.mp3',
    streak: 'assets/audio/sfx/streak.mp3',
    rest: 'assets/audio/sfx/rest.mp3',
    'mood-rise': 'assets/audio/sfx/mood-rise.mp3',
    'mood-full': 'assets/audio/sfx/mood-full.mp3',
    chest: 'assets/audio/sfx/chest.mp3',
    'gift-jingle': 'assets/audio/sfx/gift-jingle.mp3',
    cloth: 'assets/audio/sfx/cloth.mp3',
    'furniture-place': 'assets/audio/sfx/furniture-place.mp3',
    'furniture-rotate': 'assets/audio/sfx/furniture-rotate.mp3',
    'furniture-remove': 'assets/audio/sfx/furniture-remove.mp3',
    'furniture-select': 'assets/audio/sfx/furniture-select.mp3',
    footstep: ['assets/audio/sfx/footstep-1.mp3', 'assets/audio/sfx/footstep-2.mp3', 'assets/audio/sfx/footstep-3.mp3'],
    chat: 'assets/audio/sfx/chat.mp3',
    'focus-finish': 'assets/audio/sfx/focus-finish.mp3',
    wakeup: 'assets/audio/sfx/wakeup.mp3',
    chop: 'assets/audio/sfx/chop.mp3',
    knife: 'assets/audio/sfx/knife.mp3',
    water: ['assets/audio/sfx/water.mp3', 'assets/audio/sfx/water-drip.mp3'],
    eat: 'assets/audio/sfx/eat.mp3',
    sleep: 'assets/audio/sfx/sleep.mp3',
    yoga: 'assets/audio/sfx/yoga.mp3',
    sweep: 'assets/audio/sfx/sweep.mp3',
    pet: 'assets/audio/sfx/pet.mp3',
  };
  const MUSIC = {
    home: 'assets/audio/music/my-street.mp3',
    morning: 'assets/audio/music/good-morning.mp3',
    shop: 'assets/audio/music/shop-town.mp3',
    night: 'assets/audio/music/my-street-lullaby.mp3',
  };
  const CREDITS = [
    {
      title: 'Kenney Interface Sounds',
      author: 'Kenney (www.kenney.nl)',
      url: 'https://kenney.nl/assets/interface-sounds',
      license: 'CC0 1.0',
      attribution: 'Not required',
      files: ['click.mp3 (click_001)', 'error.mp3 (error_003)', 'confirm.mp3 (confirmation_002)', 'cancel.mp3 (back_001)', 'tick.mp3 (tick_001)'],
    },
    {
      title: 'Kenney RPG Audio',
      author: 'Kenney Vleugels (www.kenney.nl)',
      url: 'https://kenney.nl/assets/rpg-audio/',
      license: 'CC0 1.0',
      attribution: 'Not required',
      files: ['coins.mp3 (handleCoins)', 'shop-coins.mp3 (handleCoins2)', 'cloth.mp3 (cloth1)', 'furniture-place.mp3 (bookPlace1)', 'furniture-rotate.mp3 (creak1)', 'furniture-remove.mp3 (dropLeather)', 'furniture-select.mp3 (metalClick)', 'footstep-1/2/3.mp3', 'chop.mp3', 'knife.mp3 (knifeSlice)'],
    },
    {
      title: 'Kenney Digital Audio',
      author: 'Kenney Vleugels (www.kenney.nl)',
      url: 'https://kenney.nl/assets/digital-audio',
      license: 'CC0 1.0',
      attribution: 'Not required',
      files: ['xp.mp3 (powerUp5)', 'energy.mp3 (powerUp2)', 'multiplier.mp3 (powerUp11)', 'mood-full.mp3 (highUp)'],
    },
    {
      title: 'Kenney Music Jingles',
      author: 'Kenney Vleugels (www.kenney.nl)',
      url: 'https://kenney.nl/assets/music-jingles',
      license: 'CC0 1.0',
      attribution: 'Not required',
      files: ['levelup, plan, surprise, combo, card, streak, rest, gift-jingle, wakeup, focus-finish (NES jingles)'],
    },
    {
      title: 'blip8 sounds',
      author: 'Sandra Ramirez Puente (sindriax)',
      url: 'https://sindriax.itch.io/blip8-sounds',
      license: 'CC0 1.0',
      attribution: 'Not required',
      files: ['notify.mp3 (notify_1)', 'chat.mp3 (blip_mid_short)', 'water.mp3 (bubble_1)', 'water-drip.mp3 (drip_1)'],
    },
    {
      title: 'My Street',
      author: 'congusbongus',
      url: 'https://opengameart.org/content/my-street',
      license: 'CC0 1.0',
      attribution: 'Not required',
      files: ['my-street.mp3 (home and the default track)', 'my-street-lullaby.mp3 (night edit: slower, lower, and softened)'],
    },
    {
      title: 'Good Morning',
      author: 'Cakeflaps / You\'re Perfect Studio',
      url: 'https://opengameart.org/content/good-morning',
      license: 'CC0 1.0 (as offered on the page)',
      attribution: 'Not required',
      files: ['good-morning.mp3 (morning)'],
    },
    {
      title: '33 Free Chiptune Loops',
      author: 'hyperpixel',
      url: 'https://hyperpixel.itch.io/33-free-chiptune-loops',
      license: 'CC0 1.0',
      attribution: 'Not required',
      files: ['shop-town.mp3 (08 Knight day town)'],
    },
    {
      title: 'Original chiptune effects',
      author: 'Made for My Dream Life',
      url: '',
      license: 'CC0 1.0',
      attribution: 'Not required',
      files: ['mood-rise.mp3', 'chest.mp3', 'eat.mp3', 'sleep.mp3', 'yoga.mp3', 'sweep.mp3', 'pet.mp3'],
    },
  ];

  const settings = loadSettings();
  const raw = {};
  const buffers = {};
  let ctx = null;
  let sfxBus = null;
  let musicBus = null;
  let unlocked = false;
  let booted = false;
  let inGame = false;
  let decoded = false;
  let screen = 'room';
  let desiredTrack = 'home';
  let currentTrack = '';
  let active = null;
  let lastErrorAt = 0;
  const recentPlays = [];

  function clamp(value, fallback) {
    const volume = Number(value);
    return Number.isFinite(volume) ? Math.max(0, Math.min(100, Math.round(volume))) : fallback;
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        soundEnabled: typeof saved.soundEnabled === 'boolean' ? saved.soundEnabled : DEFAULTS.soundEnabled,
        soundEffects: clamp(saved.soundEffects, DEFAULTS.soundEffects),
        musicEnabled: typeof saved.musicEnabled === 'boolean' ? saved.musicEnabled : DEFAULTS.musicEnabled,
        music: clamp(saved.music, DEFAULTS.music),
      };
    } catch (error) {
      return { ...DEFAULTS };
    }
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (error) {}
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return null;
    ctx = new AudioContextType();
    sfxBus = ctx.createGain();
    musicBus = ctx.createGain();
    sfxBus.connect(ctx.destination);
    musicBus.connect(ctx.destination);
    applyGains();
    return ctx;
  }

  function applyGains() {
    if (!ctx || !sfxBus || !musicBus) return;
    const sfx = settings.soundEnabled ? settings.soundEffects / 100 : 0;
    const music = settings.musicEnabled ? settings.music / 100 : 0;
    const now = ctx.currentTime;
    sfxBus.gain.setTargetAtTime(sfx, now, 0.03);
    musicBus.gain.setTargetAtTime(music, now, 0.08);
  }

  function listOf(file) {
    return Array.isArray(file) ? file : [file];
  }

  async function fetchBuffer(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Could not load ' + url);
    return response.arrayBuffer();
  }

  async function preload() {
    const jobs = [];
    Object.keys(SFX).forEach((name) => {
      jobs.push(Promise.all(listOf(SFX[name]).map((url) => fetchBuffer(url).catch(() => null))).then((items) => {
        raw[name] = items.filter(Boolean);
      }));
    });
    Object.keys(MUSIC).forEach((name) => {
      jobs.push(fetchBuffer(MUSIC[name]).then((item) => { raw['music:' + name] = [item]; }).catch(() => {}));
    });
    await Promise.all(jobs);
    if (ctx) await decodeAll();
  }

  function decodeAll() {
    if (!ctx || decoded) return Promise.resolve();
    const jobs = Object.keys(raw).map((name) => Promise.all(raw[name].map((item) => ctx.decodeAudioData(item.slice(0)))).then((decodedBuffers) => {
      buffers[name] = decodedBuffers;
    }).catch(() => {}));
    return Promise.all(jobs).then(() => {
      decoded = true;
      followScene();
    });
  }

  function unlock() {
    const context = ensureContext();
    if (!context) return;
    if (context.state === 'suspended') context.resume().catch(() => {});
    try {
      const silence = context.createBuffer(1, 1, 22050);
      const source = context.createBufferSource();
      source.buffer = silence;
      source.connect(context.destination);
      source.start(0);
    } catch (error) {}
    unlocked = true;
    decodeAll();
    followScene();
  }

  function play(name, options) {
    if (!booted || !unlocked || !settings.soundEnabled) return;
    recentPlays.push(name);
    if (recentPlays.length > 30) recentPlays.shift();
    const context = ensureContext();
    const set = buffers[name];
    if (!context || !set || !set.length) return;
    const opts = options || {};
    if (name === 'error') {
      const nowMs = performance.now();
      if (nowMs - lastErrorAt < 280) return;
      lastErrorAt = nowMs;
    }
    const buffer = set[Math.floor(Math.random() * set.length)];
    const pitchSpread = opts.pitchVariance != null ? opts.pitchVariance : (opts.musical ? 0.012 : 0.04);
    const volumeSpread = opts.volumeVariance != null ? opts.volumeVariance : 0.07;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = (opts.pitch || 1) * (1 + (Math.random() * 2 - 1) * pitchSpread);
    const gain = context.createGain();
    const volume = Math.max(0, (opts.volume == null ? 1 : opts.volume) * (1 + (Math.random() * 2 - 1) * volumeSpread));
    const start = context.currentTime + Math.max(0, Number(opts.delay) || 0) / 1000;
    gain.gain.setValueAtTime(volume, start);
    source.connect(gain);
    gain.connect(sfxBus);
    source.start(start);
  }

  function matchAction(text) {
    const value = String(text || '').toLowerCase();
    if (/sweep|broom|vacuum|\bmop\b|\bdust\b/.test(value)) return 'sweep';
    if (/shower|\bwash\b|sink|\bdrink\b|\bwater\b/.test(value)) return 'water';
    if (/cook|stove|oven|\bchop\b|knife/.test(value)) return 'cook';
    if (/snack|\beat\b|\bmeal\b|fridge|\bfood\b/.test(value)) return 'eat';
    if (/\bnap\b|\bsleep\b/.test(value)) return 'sleep';
    if (/yoga|stretch|workout|fitness|treadmill|dumbbell|breath/.test(value)) return 'yoga';
    if (/\bpet\b|\bdog\b|\bcat\b|puppy|kitten/.test(value)) return 'pet';
    return '';
  }

  function playAction(text, fallback) {
    const name = matchAction(text);
    if (name === 'cook') {
      play('chop');
      play('knife', { delay: 150 });
      return true;
    }
    if (name) {
      play(name);
      return true;
    }
    if (fallback) {
      play(fallback);
      return true;
    }
    return false;
  }

  function playToast(message) {
    const msg = String(message || '');
    if (/not enough|you need \d|more coins|already own|wishlist is full|has ended|complete all subtasks|occupied|no free|unlocks at|could not|cannot|can't |turned off|not available|do not have|already been used|sharing is not|there is not enough|choose a focus|to save your avatar/i.test(msg)) {
      play('error');
    }
  }

  function isMorning(date) {
    const now = date || new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    let wake = 6 * 60;
    if (typeof wakeMinutes === 'function') {
      const value = Number(wakeMinutes());
      if (Number.isFinite(value)) wake = ((Math.floor(value) % 1440) + 1440) % 1440;
    }
    const end = (wake + 4 * 60) % 1440;
    if (wake === end) return false;
    if (wake < end) return mins >= wake && mins < end;
    return mins >= wake || mins < end;
  }

  function isNight(date) {
    const hour = (date || new Date()).getHours();
    return hour >= 21 || hour < 5;
  }

  function sceneTrack(which, date) {
    if (which === 'shop') return 'shop';
    if (isMorning(date)) return 'morning';
    if (isNight(date)) return 'night';
    return 'home';
  }

  function resolveTrack(id) {
    if (buffers['music:' + id] && buffers['music:' + id].length) return id;
    if (id !== 'home' && buffers['music:home'] && buffers['music:home'].length) return 'home';
    return '';
  }

  function stopSources() {
    if (!active) return;
    try { active.source.stop(); } catch (error) {}
    active = null;
    currentTrack = '';
  }

  function startTrack(id) {
    const context = ensureContext();
    const set = buffers['music:' + id];
    if (!context || !set || !set.length) return;
    const now = context.currentTime;
    const fade = 1.15;
    const nextGain = context.createGain();
    nextGain.gain.setValueAtTime(0, now);
    nextGain.gain.linearRampToValueAtTime(1, now + fade);
    nextGain.connect(musicBus);
    const source = context.createBufferSource();
    source.buffer = set[0];
    source.loop = true;
    source.connect(nextGain);
    source.start(now);
    if (active) {
      const previous = active;
      const current = previous.gain.gain.value;
      previous.gain.gain.cancelScheduledValues(now);
      previous.gain.gain.setValueAtTime(current, now);
      previous.gain.gain.linearRampToValueAtTime(0, now + fade);
      const oldSource = previous.source;
      setTimeout(() => { try { oldSource.stop(); } catch (error) {} }, fade * 1000 + 40);
    }
    active = { source, gain: nextGain };
    currentTrack = id;
  }

  function followScene() {
    desiredTrack = resolveTrack(sceneTrack(screen)) || 'home';
    if (!booted || !unlocked || !inGame || !settings.musicEnabled || document.hidden) return;
    if (!decoded || !desiredTrack) return;
    if (currentTrack === desiredTrack && active) return;
    startTrack(desiredTrack);
  }

  function creditsHtml() {
    return CREDITS.map((group) => {
      const link = group.url ? '<a href="' + group.url + '" target="_blank" rel="noopener">' + group.title + '</a>' : group.title;
      return '<p><strong>' + link + '</strong><br>' + group.author + ' · ' + group.license + ' · attribution ' + group.attribution.toLowerCase() + '.<br>' + group.files.join(', ') + '</p>';
    }).join('') + '<p>Cozy Retro SFX, Not Jam, HydroGene, Freesound, and Pixabay were not included. Starlight City is not used. The full list is in CREDITS.md.</p>';
  }

  document.addEventListener('pointerdown', unlock, { capture: true });
  document.addEventListener('touchend', unlock, { capture: true });
  document.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSources();
      return;
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    followScene();
  });

  preload();

  window.GameAudio = {
    unlock,
    play,
    playAction,
    playTask(title) { playAction(title, 'confirm'); },
    playToast,
    playGift() {
      play('chest', { pitchVariance: 0.02 });
      play('gift-jingle', { delay: 380, musical: true });
    },
    playChat() {
      play('chat', { pitchVariance: 0.09 });
      play('chat', { delay: 90, pitchVariance: 0.09 });
      play('chat', { delay: 170, pitchVariance: 0.09 });
    },
    endBoot() { booted = true; },
    setActive(activeGame) {
      inGame = !!activeGame;
      if (!inGame) stopSources();
      else followScene();
    },
    setScene(next) {
      screen = next || 'room';
      followScene();
    },
    applySettings(next) {
      if (!next || typeof next !== 'object') return;
      if (typeof next.soundEnabled === 'boolean') settings.soundEnabled = next.soundEnabled;
      if (typeof next.musicEnabled === 'boolean') settings.musicEnabled = next.musicEnabled;
      if (Number.isFinite(Number(next.soundEffects))) settings.soundEffects = clamp(next.soundEffects, DEFAULTS.soundEffects);
      if (Number.isFinite(Number(next.music))) settings.music = clamp(next.music, DEFAULTS.music);
      persist();
      applyGains();
      if (!settings.musicEnabled) stopSources();
      else followScene();
    },
    readSettings() {
      return {
        soundEnabled: settings.soundEnabled,
        soundEffects: settings.soundEffects,
        musicEnabled: settings.musicEnabled,
        music: settings.music,
      };
    },
    setSoundEnabled(on) {
      settings.soundEnabled = !!on;
      persist();
      applyGains();
    },
    setMusicEnabled(on) {
      settings.musicEnabled = !!on;
      persist();
      applyGains();
      if (!settings.musicEnabled) stopSources();
      else followScene();
    },
    setSoundVolume(value) {
      settings.soundEffects = clamp(value, DEFAULTS.soundEffects);
      persist();
      applyGains();
    },
    setMusicVolume(value) {
      settings.music = clamp(value, DEFAULTS.music);
      persist();
      applyGains();
    },
    creditsHtml,
    snapshot() {
      return {
        unlocked, booted, inGame, decoded,
        track: currentTrack,
        desired: desiredTrack,
        screen,
        soundEnabled: settings.soundEnabled,
        musicEnabled: settings.musicEnabled,
        soundEffects: settings.soundEffects,
        music: settings.music,
        recent: recentPlays.slice(),
      };
    },
    trackFor(nextScreen, date) {
      return sceneTrack(nextScreen || screen, date ? new Date(date) : new Date());
    },
  };
})();
