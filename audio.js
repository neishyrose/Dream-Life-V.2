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
  let unlocked = false;
  let booted = false;
  let inGame = false;
  let decoded = true;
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

  // No Web Audio at all: an AudioContext created inside a WKWebView can take
  // over the app's audio session and leave plain <audio> elements silent, so the
  // game never creates one. Everything below is elements only.
  function applyGains() {
    if (active && active.element) active.element.volume = musicVolume();
  }

  function listOf(file) {
    return Array.isArray(file) ? file : [file];
  }

  // Nothing is downloaded or decoded up front any more: an <audio> element
  // fetches its own file the first time it plays, which keeps startup light and
  // removes the whole "files not ready yet" failure mode.
  function preload() {
    decoded = true;
  }

  // Every sound plays through a plain <audio> element. Web Audio decodes happily
  // inside a WKWebView and can still come out silent — a suspended or
  // interrupted context, a rate the audio session will not carry — and when that
  // happens there is nothing to hear and nothing to catch. An element either
  // plays or its promise rejects, so it is the one path worth relying on.
  function elementAudio(url) {
    const node = new Audio(url);
    node.preload = 'auto';
    return node;
  }

  function startElement(node) {
    try {
      const playing = node.play();
      if (playing && playing.catch) playing.catch(() => {});
    } catch (error) {}
  }

  function sfxVolume() {
    return settings.soundEnabled ? settings.soundEffects / 100 : 0;
  }

  function musicVolume() {
    return settings.musicEnabled ? settings.music / 100 : 0;
  }

  function unlock() {
    const firstUnlock = !unlocked;
    unlocked = true;
    if (firstUnlock) {
      // A silent element played inside the gesture satisfies iOS's autoplay rule
      // for every element that follows.
      try {
        const primer = elementAudio(SFX.click);
        primer.volume = 0;
        startElement(primer);
      } catch (error) {}
    }
    followScene();
  }

  // A test that ignores every setting and every gate: full volume, no volume
  // slider, no "booted" check. It reports what actually happened so a failure
  // can be told apart from a silent device.
  function testSound() {
    unlocked = true;
    const url = SFX.coins;
    const bridge = nativeAudio();
    if (bridge) return nativeTestSound(bridge, url);
    return new Promise((resolve) => {
      let node;
      try {
        node = new Audio(url);
        node.preload = 'auto';
        node.volume = 1;
      } catch (error) {
        resolve('Could not create an audio element: ' + error.name);
        return;
      }
      let settled = false;
      const finish = (message) => {
        if (settled) return;
        settled = true;
        resolve(message);
      };
      node.addEventListener('error', () => {
        const code = node.error ? node.error.code : 0;
        const meaning = { 1: 'loading was aborted', 2: 'a network error', 3: 'the file could not be decoded', 4: 'the file is not supported' }[code] || 'an unknown error';
        finish('The audio file failed: ' + meaning + ' (code ' + code + ').');
      });
      node.addEventListener('playing', () => finish('Playing at full volume. If you hear nothing, the device is muted.'));
      try {
        const started = node.play();
        if (started && started.catch) {
          started.catch((error) => {
            const name = error && error.name ? error.name : 'Error';
            const meaning = name === 'NotAllowedError'
              ? 'iOS blocked playback until the screen is tapped.'
              : name === 'NotSupportedError'
                ? 'the audio format was refused.'
                : name === 'NotFoundError'
                  ? 'the file could not be found.'
                  : (error && error.message) || 'unknown.';
            finish('Playback was refused: ' + meaning);
          });
        }
      } catch (error) {
        finish('Could not start playback: ' + error.name);
      }
      // Nothing reported either way after a moment: the element loaded but the
      // app produced no sound.
      setTimeout(() => finish('The file loaded, but nothing was reported as playing.'), 2500);
    });
  }

  // Inside the app the test goes through the same native player the game uses,
  // and the app answers with what it actually did. No <audio> element is asked
  // here: in the app an element can report "playing" and still be silent, which
  // is exactly what the test exists to tell apart.
  function nativeTestSound(bridge, url) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (message) => {
        if (settled) return;
        settled = true;
        window.__dreamLifeAudioReport = null;
        resolve(message);
      };
      window.__dreamLifeAudioReport = (payload) => {
        finish(String((payload && payload.message) || 'The app reported nothing.'));
      };
      try {
        bridge.postMessage({ kind: 'test', path: url, volume: 1 });
      } catch (error) {
        finish('The app could not be reached: ' + (error && error.name ? error.name : 'unknown error') + '.');
        return;
      }
      setTimeout(() => finish('The app did not answer, so its native player may not be running.'), 5000);
    });
  }

  // Inside the iOS app the sound is played natively, by AVAudioPlayer, because a
  // WKWebView can report every element as playing and still make no sound. The
  // bridge is installed by the app before this script runs; in a browser it is
  // absent and the elements below do the work.
  function nativeAudio() {
    return window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.dreamLifeAudio
      ? window.webkit.messageHandlers.dreamLifeAudio
      : null;
  }

  function playNatively(name, url, volume, rate) {
    const bridge = nativeAudio();
    if (!bridge) return false;
    try {
      bridge.postMessage({ kind: 'effect', path: url, volume: volume, rate: rate });
      return true;
    } catch (error) {
      return false;
    }
  }

  function playMusicNatively(url, volume) {
    const bridge = nativeAudio();
    if (!bridge) return false;
    try {
      bridge.postMessage({ kind: 'music', path: url, volume: volume });
      return true;
    } catch (error) {
      return false;
    }
  }

  function stopMusicNatively() {
    const bridge = nativeAudio();
    if (!bridge) return false;
    try {
      bridge.postMessage({ kind: 'stopMusic' });
      return true;
    } catch (error) {
      return false;
    }
  }

  function play(name, options) {
    if (!unlocked) return;
    const file = SFX[name];
    if (!file) return;
    const opts = options || {};
    if (name === 'error') {
      const nowMs = performance.now();
      if (nowMs - lastErrorAt < 280) return;
      lastErrorAt = nowMs;
    }
    const volume = Math.max(0, Math.min(1, (opts.volume == null ? 1 : opts.volume) * sfxVolume()));
    if (volume <= 0) return;
    recentPlays.push(name);
    if (recentPlays.length > 30) recentPlays.shift();
    const urls = listOf(file);
    const url = urls[Math.floor(Math.random() * urls.length)];
    const start = () => {
      const pitchSpread = opts.pitchVariance != null ? opts.pitchVariance : (opts.musical ? 0.012 : 0.04);
      const rate = (opts.pitch || 1) * (1 + (Math.random() * 2 - 1) * pitchSpread);
      // Native playback wins wherever the app provides it: WebKit's own audio
      // can decode and report success while making no sound at all.
      if (playNatively(name, url, volume, rate)) return;
      const node = elementAudio(url);
      node.volume = volume;
      try { node.playbackRate = Math.max(0.25, Math.min(4, rate)); } catch (error) {}
      startElement(node);
    };
    const delay = Math.max(0, Number(opts.delay) || 0);
    if (delay) setTimeout(start, delay);
    else start();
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
    if (MUSIC[id]) return id;
    if (id !== 'home' && MUSIC.home) return 'home';
    return '';
  }

  function stopSources() {
    stopMusicNatively();
    if (!active) return;
    if (active.source) {
      try { active.source.stop(); } catch (error) {}
    }
    if (active.element) {
      try { active.element.pause(); } catch (error) {}
    }
    active = null;
    currentTrack = '';
  }

  // Music is a single looping element, faded by volume rather than by a gain
  // node, for the same reason the effects are.
  let musicFade = 0;
  function startTrack(id) {
    const url = MUSIC[id];
    if (!url) return;
    const target = musicVolume();
    // The app plays the track itself when it can; WebKit then does nothing.
    if (playMusicNatively(url, target)) {
      if (musicFade) clearInterval(musicFade);
      if (active && active.element) {
        try { active.element.pause(); } catch (error) {}
      }
      active = { native: true };
      currentTrack = id;
      return;
    }
    if (active && active.element && currentTrack === id) {
      active.element.volume = target;
      return;
    }
    const previous = active && active.element ? active.element : null;
    const element = elementAudio(url);
    element.loop = true;
    element.volume = previous ? 0 : target;
    startElement(element);
    active = { element };
    currentTrack = id;
    if (musicFade) clearInterval(musicFade);
    if (previous && target > 0) {
      // A short crossfade so a scene change is not a hard cut.
      let step = 0;
      musicFade = setInterval(() => {
        step += 1;
        const t = Math.min(1, step / 12);
        try {
          element.volume = target * t;
          previous.volume = target * (1 - t);
        } catch (error) {}
        if (t >= 1) {
          clearInterval(musicFade);
          musicFade = 0;
          try { previous.pause(); } catch (error) {}
        }
      }, 90);
    } else if (previous) {
      try { previous.pause(); } catch (error) {}
    }
  }

  function followScene() {
    desiredTrack = resolveTrack(sceneTrack(screen)) || 'home';
    if (!booted || !unlocked || !inGame || !settings.musicEnabled || document.hidden) return;
    if (!desiredTrack) return;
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
    followScene();
  });

  preload();

  window.GameAudio = {
    unlock,
    testSound,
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
      const bridge = nativeAudio();
      if (bridge) {
        try { bridge.postMessage({ kind: 'musicVolume', volume: musicVolume() }); } catch (error) {}
      }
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
