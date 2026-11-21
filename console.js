/* Handheld console shell, v3.
   The painting is 1179×2556, edge to edge for an iPhone 393×852 pt at @3x.
   Rects live in assets/console/v3/rects.json and are shared by every colour.
   Sprites keep one uniform scale. Only plain plastic — the straight mid of
   the main screen and the rails beside it, and the plain centre strip —
   absorbs a different phone aspect. The target phone fills with no letterbox. */
(function () {
  const CANVAS_W = 1179;
  const CANVAS_H = 2556;
  // The straight mid of the main screen and the rails beside it. The notes in
  // rects.json put this band at uniform y 982–2181, which is 982–2262 once the
  // 81 px already baked into this sheet are included.
  const STRETCH_Y0 = 982;
  const STRETCH_Y1 = 2262;
  const STRETCH_SRC = STRETCH_Y1 - STRETCH_Y0;
  const FIXED_SRC = CANVAS_H - STRETCH_SRC;
  const MIN_STRETCH = 0.72;
  const MAX_STRETCH = 1.45;
  const X_LEFT = 160;
  const X_RIGHT = 1020;
  const MAX_EXTRA_X = Math.round(CANVAS_W * 0.22);
  const DRAG_THRESHOLD = 12;
  const DRAG_TRAVEL = 96;
  // The navy divider between the room and the jars. The colour packs don't
  // include a replacement, so every shell shares this one. It is a thin strip
  // (217×19 on its sheet) whose plain middle stretches; the rounded ends stay
  // put. BAR_H is its thickness on the shell, tall enough for the grip to sit
  // in without covering the jar screen.
  const BAR_X = 36;
  const BAR_Y = 0;
  const BAR_W = 1107;
  const BAR_H = 70;
  const BAR_CAP = 130;
  const BAR_ART = { imageW: 286, imageH: 512, x: 34, y: 441, w: 217, h: 19 };
  // slider-up / slider-down in rects.json are the 10 px marks the bar travels
  // between. Open, the bar sits just above the jar screen. Closed, it sits on
  // the bottom edge of the main screen and the jars are gone.
  const JAR_TOP = 2089;
  const SCREEN_BOTTOM = 2376;
  const OPEN_BAR_TOP = JAR_TOP - BAR_H;
  const CLOSED_BAR_TOP = SCREEN_BOTTOM - BAR_H;

  const HEADER = { x0: 162, y0: 91, x1: 1017, y1: 410 };
  const MAIN = { x0: 149, y0: 868, x1: 1028, y1: 2376 };
  const TRACKS = {
    left: { x: 36, y0: 2060, x1: 96, y1: 2410 },
    right: { x: 1083, y0: 2060, x1: 1143, y1: 2410 },
  };
  // Safe area from rects.json: interactive content stays under the island and
  // above the home bar. The shell itself still paints edge to edge.
  const SAFE_TOP = 177;
  const SAFE_BOTTOM = 2454;

  // The eight menu keys sit in the shell's sockets. The face art is 183×121,
  // so the key is sized to the socket's width and keeps that aspect.
  const KEY_ASPECT = 121 / 183;
  const KEYS = [
    { id: 'roomtab', slot: 1, x0: 182, y0: 523, x1: 365, y1: 624 },
    { id: 'dressuptab', slot: 2, x0: 398, y0: 523, x1: 577, y1: 624 },
    { id: 'collectiontab', slot: 3, x0: 612, y0: 525, x1: 789, y1: 624 },
    { id: 'weekly-streak-button', slot: 4, x0: 822, y0: 523, x1: 1005, y1: 624 },
    { id: 'tasktab', slot: 5, x0: 180, y0: 668, x1: 365, y1: 775 },
    { id: 'shoptab', slot: 6, x0: 398, y0: 668, x1: 577, y1: 775 },
    { id: 'decortab', slot: 7, x0: 610, y0: 666, x1: 789, y1: 775 },
    { id: 'profiletab', slot: 8, x0: 822, y0: 666, x1: 1005, y1: 775 },
  ];

  const X_SLICES = [
    { x0: 0, x1: X_LEFT },
    { x0: X_LEFT, x1: X_RIGHT, stretch: true },
    { x0: X_RIGHT, x1: CANVAS_W },
  ];
  const BANDS = [
    { id: 'top', y0: 0, y1: STRETCH_Y0 },
    { id: 'mid', y0: STRETCH_Y0, y1: STRETCH_Y1, stretchY: true },
    { id: 'bottom', y0: STRETCH_Y1, y1: CANVAS_H },
  ];

  const shellRoot = document.getElementById('console-shell');
  const consoleEl = document.getElementById('console');
  const screenEl = document.getElementById('console-screen');
  const trayEl = document.getElementById('console-jar-tray');
  const headerSlot = document.getElementById('console-header-slot');
  const gripEl = document.getElementById('console-grip');
  const sliderEl = document.getElementById('console-slider');
  const gearEl = document.getElementById('console-gear');
  const backEl = document.getElementById('console-back');
  const saveEl = document.getElementById('console-save');
  const chainEl = document.getElementById('console-keychain');
  if (!shellRoot || !consoleEl) return;

  const sliceEls = [];
  BANDS.forEach((band) => {
    X_SLICES.forEach((slice) => {
      const el = document.createElement('div');
      el.className = 'shell-slice';
      el.dataset.band = band.id;
      shellRoot.appendChild(el);
      sliceEls.push({ el, band, slice });
    });
  });

  function makeRailTrack() {
    const el = document.createElement('div');
    el.className = 'rail-track';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="rail-track-cap rail-track-top"></div><div class="rail-track-mid"></div><div class="rail-track-cap rail-track-bot"></div>';
    consoleEl.appendChild(el);
    return el;
  }
  const leftTrack = makeRailTrack();
  const rightTrack = makeRailTrack();
  const trackArt = { capH: 82 };
  // The two grooves the mood-jar tray runs in, on the picture made for them: one
  // bar per rail, each with a rounded end at the top and the bottom.
  const TRACK_ART = {
    w: 286,
    h: 512,
    left: { x: 34, y: 382, w: 15, h: 85 },
    right: { x: 236, y: 382, w: 15, h: 85 },
    cap: 20,
    mid: 6,
  };

  function paintTrack(el, art) {
    if (!el) return;
    const width = el.getBoundingClientRect().width;
    if (width < 1) return;
    const scale = width / art.w;
    const url = 'var(--shell-tracks)';
    el.querySelectorAll('.rail-track-cap').forEach((capEl) => {
      capEl.style.setProperty('background-image', url, 'important');
      capEl.style.setProperty('background-size',
        (TRACK_ART.w * scale) + 'px ' + (TRACK_ART.h * scale) + 'px', 'important');
      capEl.style.setProperty('background-position',
        (-art.x * scale) + 'px ' + (-art.y * scale) + 'px', 'important');
    });
    const mid = el.querySelector('.rail-track-mid');
    if (!mid) return;
    const midH = Math.max(1, mid.getBoundingClientRect().height);
    const scaleY = midH / TRACK_ART.mid;
    mid.style.setProperty('background-image', url, 'important');
    mid.style.setProperty('background-size',
      (TRACK_ART.w * scale) + 'px ' + (TRACK_ART.h * scaleY) + 'px', 'important');
    mid.style.setProperty('background-position',
      (-art.x * scale) + 'px ' + (-(art.y + TRACK_ART.cap) * scaleY) + 'px', 'important');
  }

  /* Colourways. Lilac is the default. Each folder has the shell and the
     pieces that are painted to match it. Switching updates the CSS variables
     the shell, tracks, grip, nav keys, volume, slot and icons read. */
  const SHELL_STORAGE_KEY = 'dreamlife-shell-colour';
  const SHELL_COLOURS = [
    { id: 'lilac', name: 'Lilac', swatch: '#bc9ecc', accent: '#b396c8' },
    { id: 'soft-ice', name: 'Soft Ice', swatch: '#89bfd9', accent: '#7eb4d0' },
    { id: 'dusty-rose', name: 'Dusty Rose', swatch: '#e2a4b4', accent: '#d992a6' },
    { id: 'mint-cream', name: 'Mint Cream', swatch: '#9fd3b3', accent: '#8bc9a6' },
    { id: 'buttercream', name: 'Buttercream', swatch: '#eac7a4', accent: '#e0b88a' },
  ];
  const SHELL_BY_ID = Object.fromEntries(SHELL_COLOURS.map((entry) => [entry.id, entry]));

  function shellAsset(id, file) {
    return 'assets/console/v3/' + id + '/' + file;
  }

  let shellColourId = 'lilac';

  function pieceUrl(file) {
    return shellAsset(shellColourId, file);
  }

  /* The v3 shell has no wells for these, so they sit on the plain rails and
     the chin between the speakers. Boxes are shell pixels. The bottom row is
     centred later, inside the safe area and clear of the home bar. */
  const ROW_SIZE = 76;
  const ROW_GAP = 16;
  const COIN_SLOT_BOX = { x: 1048, y: 1088, w: 112, h: 300 };
  const VOLUME_BOX = { x: 18, y: 1008, w: 114, h: 292 };
  const ICON_SIZE = 108;
  const VOLUME_ICON_BOX = { x: 18 + (114 - ICON_SIZE) / 2, y: 888, w: ICON_SIZE, h: ICON_SIZE };
  const MUTE_ICON_BOX = { x: 18 + (114 - ICON_SIZE) / 2, y: 1312, w: ICON_SIZE, h: ICON_SIZE };

  const controls = { coinSlot: null, flower: null, flowerArt: null, icons: {}, volume: null, volumeThumb: null };

  function mapX(x) {
    const extra = metrics.extraX || 0;
    if (x <= X_LEFT) return x;
    if (x >= X_RIGHT) return x + extra;
    const t = (x - X_LEFT) / (X_RIGHT - X_LEFT);
    return X_LEFT + t * (X_RIGHT - X_LEFT + extra);
  }

  function mapY(y) {
    const extra = metrics.extraY || 0;
    if (y <= STRETCH_Y0) return y;
    if (y >= STRETCH_Y1) return y + extra;
    const t = (y - STRETCH_Y0) / STRETCH_SRC;
    return STRETCH_Y0 + t * (STRETCH_SRC + extra);
  }

  function placeBox(el, box) {
    if (!el) return;
    const scale = metrics.s;
    el.style.left = Math.round(mapX(box.x) * scale) + 'px';
    el.style.top = Math.round(mapY(box.y) * scale) + 'px';
    el.style.width = Math.max(1, Math.round(box.w * scale)) + 'px';
    el.style.height = Math.max(1, Math.round(box.h * scale)) + 'px';
  }

  function consoleSaveNow() {
    const el = document.getElementById('console-save');
    if (el) el.click();
    else if (typeof save === 'function') save();
  }

  // The keys are drawn here but do their work through the console's own round
  // keys, which carry the presses the game is already listening for.
  function consoleBackNow() {
    const el = document.getElementById('console-back');
    if (el) el.click();
    else if (typeof consoleBack === 'function') consoleBack();
  }

  // The flower opens the flower pot. Nothing is scrolled into view, so pressing
  // it never shifts the console or moves the screen under the finger.
  function openFlowerPotPage() {
    if (typeof showScreen === 'function') showScreen('profile');
    if (typeof renderProfile === 'function') renderProfile();
  }

  function bindFlowerButton(button, art) {
    const press = () => {
      const next = pieceUrl('pieces/flower-button-pressed.png');
      if (art.getAttribute('src') !== next) art.src = next;
    };
    const rest = () => {
      const next = pieceUrl('pieces/flower-button.png');
      if (art.getAttribute('src') !== next) art.src = next;
    };
    button.addEventListener('pointerdown', (event) => {
      press();
      // Keeping the default would let the tap focus the button and scroll the
      // page, which drags the whole console up under the finger.
      event.preventDefault();
      if (button.setPointerCapture) {
        try { button.setPointerCapture(event.pointerId); } catch (error) {}
      }
    });
    button.addEventListener('pointerup', () => {
      rest();
      openFlowerPotPage();
    });
    button.addEventListener('pointercancel', rest);
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  function makeIcon(id, className, file, label, onTap) {
    const button = document.createElement('button');
    button.id = id;
    button.type = 'button';
    button.className = 'console-icon';
    button.setAttribute('aria-label', label);
    const art = document.createElement('img');
    art.alt = '';
    art.draggable = false;
    art.dataset.piece = file;
    art.src = pieceUrl(file);
    button.appendChild(art);
    button.addEventListener('click', (event) => {
      event.preventDefault();
      onTap();
    });
    consoleEl.appendChild(button);
    return button;
  }

  // The console's own three keys — back, settings and save — are one sheet of
  // artwork, each cropped out of it by background-position, the same way the
  // round keys were.
  function makeSheetIcon(id, key, label, onTap) {
    const button = document.createElement('button');
    button.id = id;
    button.type = 'button';
    button.className = 'console-icon console-sheet-icon console-sheet-' + key;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', (event) => {
      event.preventDefault();
      onTap();
    });
    consoleEl.appendChild(button);
    return button;
  }

  // The console's volume: one slider for the whole thing, so it sets the sound
  // effects and the music together and the settings screen stays in step.
  function setConsoleVolume(value) {
    const volume = Math.max(0, Math.min(100, Math.round(value)));
    if (typeof getGameSettings !== 'function') return;
    const settings = getGameSettings();
    if (!settings) return;
    settings.soundEffects = volume;
    settings.music = volume;
    settings.soundEnabled = volume > 0;
    settings.musicEnabled = volume > 0;
    if (window.GameAudio) {
      if (typeof GameAudio.setSoundVolume === 'function') GameAudio.setSoundVolume(volume);
      if (typeof GameAudio.setMusicVolume === 'function') GameAudio.setMusicVolume(volume);
    }
    if (typeof save === 'function') save();
  }

  function consoleVolume() {
    if (typeof getGameSettings !== 'function') return 70;
    const settings = getGameSettings();
    return settings ? Math.max(0, Math.min(100, Number(settings.music) || 0)) : 70;
  }

  // The volume slider is two pictures on one 189 x 512 canvas: the housing with
  // its dark slot (Volume slider.png) and the ridged thumb on its own
  // (Volume sliding thumb piece.png). Both are mapped onto the control at 100%,
  // so moving the thumb is just a matter of shifting its picture down the slot.
  // The numbers below are measured from those two pictures.
  const VOLUME_ART = { w: 189, h: 512, slotY: 65, slotH: 382, thumbY: 68, thumbH: 216 };

  function placeVolumeThumb() {
    const thumb = controls.volumeThumb;
    if (!thumb || !controls.volume) return;
    const height = controls.volume.clientHeight;
    if (height < 1) return;
    const amount = Math.max(0, Math.min(100, consoleVolume())) / 100;
    // The thumb runs the length of the slot, so at full volume it is at the top
    // of it and at none at the bottom, and never out on the plastic rim.
    const travel = Math.max(0, VOLUME_ART.slotH - VOLUME_ART.thumbH);
    const artTop = VOLUME_ART.slotY + (1 - amount) * travel;
    thumb.style.top = Math.round((artTop - VOLUME_ART.thumbY) * (height / VOLUME_ART.h)) + 'px';
    controls.volume.setAttribute('aria-valuenow', String(Math.round(amount * 100)));
  }

  function buildConsoleControls() {
    if (!consoleEl) return;
    const coinSlot = document.createElement('div');
    coinSlot.className = 'console-coin-slot';
    coinSlot.setAttribute('aria-hidden', 'true');
    consoleEl.appendChild(coinSlot);
    controls.coinSlot = coinSlot;

    // The volume control: the housing from its own picture, with the thumb's
    // picture laid over it and moved along the slot.
    const volume = document.createElement('div');
    volume.className = 'console-volume';
    volume.setAttribute('role', 'slider');
    volume.setAttribute('tabindex', '0');
    volume.setAttribute('aria-label', 'Console volume');
    volume.setAttribute('aria-valuemin', '0');
    volume.setAttribute('aria-valuemax', '100');
    const thumb = document.createElement('div');
    thumb.className = 'console-volume-thumb';
    volume.appendChild(thumb);
    controls.volumeThumb = thumb;
    consoleEl.appendChild(volume);
    controls.volume = volume;

    const dragTo = (event) => {
      const rect = volume.getBoundingClientRect();
      const ratio = rect.height > 1 ? (event.clientY - rect.top) / rect.height : 1;
      setConsoleVolume((1 - Math.max(0, Math.min(1, ratio))) * 100);
      placeVolumeThumb();
      volume.setAttribute('aria-valuenow', String(Math.round(consoleVolume())));
    };
    let dragging = false;
    volume.addEventListener('pointerdown', (event) => {
      dragging = true;
      if (volume.setPointerCapture) {
        try { volume.setPointerCapture(event.pointerId); } catch (error) {}
      }
      dragTo(event);
    });
    volume.addEventListener('pointermove', (event) => { if (dragging) dragTo(event); });
    const endDrag = () => { dragging = false; };
    volume.addEventListener('pointerup', endDrag);
    volume.addEventListener('pointercancel', endDrag);

    const flower = document.createElement('button');
    flower.id = 'console-flower';
    flower.type = 'button';
    flower.className = 'console-flower';
    flower.setAttribute('aria-label', 'Open the flower pot');
    const flowerArt = document.createElement('img');
    flowerArt.alt = '';
    flowerArt.draggable = false;
    flowerArt.dataset.piece = 'pieces/flower-button.png';
    flowerArt.src = pieceUrl('pieces/flower-button.png');
    flower.appendChild(flowerArt);
    consoleEl.appendChild(flower);
    controls.flower = flower;
    controls.flowerArt = flowerArt;
    bindFlowerButton(flower, flowerArt);

    controls.icons.back = makeSheetIcon('console-back-icon', 'back', 'Go back', () => consoleBackNow());
    controls.icons.save = makeSheetIcon('console-save-icon', 'save', 'Save game', () => consoleSaveNow());
    controls.icons.settings = makeSheetIcon('console-settings-icon', 'settings', 'Settings', () => {
      const gear = document.getElementById('console-gear');
      if (gear) gear.click();
    });
    controls.icons.volume = makeIcon('console-volume-icon', 'console-icon', 'pieces/sound-icon.png',
      'Turn the volume up', () => {
        setConsoleVolume(Math.min(100, consoleVolume() + 20));
        placeVolumeThumb();
      });
    controls.icons.mute = makeIcon('console-mute-icon', 'console-icon', 'pieces/mute-icon.png',
      'Mute the console', () => {
        setConsoleVolume(0);
        placeVolumeThumb();
      });
  }

  function placeConsoleControls() {
    if (!controls.flower) return;
    placeBox(controls.coinSlot, COIN_SLOT_BOX);
    placeBox(controls.volume, VOLUME_BOX);
    placeBox(controls.icons.volume, VOLUME_ICON_BOX);
    placeBox(controls.icons.mute, MUTE_ICON_BOX);

    // Back, save, the flower and settings, one size, centred in the chin
    // between the speakers. They stop at the safe-area line so the home bar
    // stays clear, and a taller system inset nudges the row up.
    const scale = metrics.s;
    const size = Math.max(1, Math.round(ROW_SIZE * scale));
    const gap = Math.max(1, Math.round(ROW_GAP * scale));
    const rowW = size * 4 + gap * 3;
    const rowLeft = Math.round((mapX(CANVAS_W / 2) * scale) - rowW / 2);
    // Just under the main screen, in the chin between the speakers, and above
    // the home-bar line (safe area ends at 2454).
    let rowTop = Math.round(mapY(2380) * scale);
    const sab = readInset('bottom');
    const limit = metrics.consoleH - sab - 4;
    if (rowTop + size > limit) rowTop = Math.max(0, Math.round(limit - size));
    document.documentElement.style.setProperty('--console-chin', Math.round(metrics.consoleH - rowTop + 8) + 'px');
    [controls.icons.back, controls.icons.save, controls.flower, controls.icons.settings]
      .forEach((el, index) => {
        if (!el) return;
        el.style.left = (rowLeft + index * (size + gap)) + 'px';
        el.style.top = rowTop + 'px';
        el.style.width = size + 'px';
        el.style.height = size + 'px';
      });

    placeVolumeThumb();
  }

  // Every box it uses is declared above, so the controls are built once the
  // console's own script has reached this point.
  buildConsoleControls();


  const barSliceEls = [];
  if (sliderEl) {
    for (let i = 0; i < 3; i += 1) {
      const el = document.createElement('div');
      el.className = 'console-slider-slice';
      sliderEl.appendChild(el);
      barSliceEls.push(el);
    }
  }

  function mountTheme(parent) {
    if (!parent || parent.querySelector('.console-theme')) return;
    const wrap = document.createElement('div');
    wrap.className = 'console-theme';
    wrap.setAttribute('aria-hidden', 'true');
    const sheet = document.createElement('div');
    sheet.className = 'console-theme-sheet';
    wrap.appendChild(sheet);
    parent.insertBefore(wrap, parent.firstChild);
  }
  mountTheme(headerSlot);
  mountTheme(document.getElementById('console-screen'));
  mountTheme(trayEl);

  KEYS.forEach((key) => {
    const button = document.getElementById(key.id);
    if (!button) return;
    const face = button.querySelector('.console-key-face');
    if (face) face.style.setProperty('background-image', 'url("assets/console/button-' + key.slot + '.png")', 'important');
    bindPress(button);
  });
  if (backEl) bindPress(backEl);
  if (gearEl) bindPress(gearEl);
  if (saveEl) bindPress(saveEl);

  const metrics = {
    s: 1 / 3,
    extraX: 0,
    extraY: 0,
    consoleW: 390,
    consoleH: 844,
    screen: { x: 0, y: 0, w: 0, h: 0 },
    gripX: 0,
    gripShownY: 0,
    gripW: 0,
    gripH: 0,
    gripTravel: 8,
    openTray: 80,
  };

  let jarAmount = 1;
  let jarTarget = 1;
  let gripJolt = 0;
  let animToken = 0;
  let dragging = false;
  let dragArmed = false;
  let dragSnapped = false;
  let dragStartY = 0;
  let dragOrigin = 1;

  function readInset(side) {
    const probe = readInset.probe || (readInset.probe = document.createElement('div'));
    if (!probe.parentNode) {
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;width:0;';
      document.body.appendChild(probe);
    }
    probe.style.height = 'env(safe-area-inset-' + side + ')';
    return probe.offsetHeight || 0;
  }

  function viewportSize() {
    // Fill the screen the player can see. The visual viewport shrinks when a
    // keyboard opens; measuring that squashed the whole console, so a keyboard
    // keeps the layout height and the screen scrolls its own content.
    const root = document.documentElement;
    const width = root.clientWidth || window.innerWidth || 1;
    const layoutH = window.innerHeight || root.clientHeight || 1;
    const clientH = root.clientHeight || layoutH;
    const visual = window.visualViewport;
    const keyboard = visual && layoutH - visual.height > 140;
    const height = keyboard ? layoutH : Math.max(clientH, layoutH);
    return {
      w: Math.max(1, Math.round(width)),
      h: Math.max(1, Math.round(height)),
    };
  }

  function computeFit(vw, vh) {
    let s = vw / CANVAS_W;
    let stretch = vh / s - FIXED_SRC;
    let extraX = 0;
    const minStretch = STRETCH_SRC * MIN_STRETCH;
    const maxStretch = STRETCH_SRC * MAX_STRETCH;
    if (stretch < minStretch) {
      s = vh / (FIXED_SRC + minStretch);
      stretch = minStretch;
      const naturalW = CANVAS_W * s;
      const leftover = Math.max(0, vw - naturalW);
      extraX = Math.min(MAX_EXTRA_X, leftover / s);
    } else if (stretch > maxStretch) {
      stretch = maxStretch;
    }
    const extraY = stretch - STRETCH_SRC;
    const consoleW = Math.round((CANVAS_W + extraX) * s);
    const consoleH = Math.round((CANVAS_H + extraY) * s);
    return {
      s: s,
      extraX: extraX,
      extraY: extraY,
      consoleW: consoleW,
      consoleH: consoleH,
      left: Math.max(0, Math.round((vw - consoleW) / 2)),
      top: Math.max(0, Math.round((vh - consoleH) / 2)),
    };
  }

  function paintSlice(el, srcX, srcY, srcW, srcH, x, y, w, h) {
    if (w < 1 || h < 1 || srcW < 1 || srcH < 1) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    const scaleX = w / srcW;
    const scaleY = h / srcH;
    el.style.left = Math.round(x) + 'px';
    el.style.top = Math.round(y) + 'px';
    el.style.width = Math.round(w) + 'px';
    el.style.height = Math.round(h) + 'px';
    el.style.backgroundSize = (CANVAS_W * scaleX) + 'px ' + (CANVAS_H * scaleY) + 'px';
    el.style.backgroundPosition = (-srcX * scaleX) + 'px ' + (-srcY * scaleY) + 'px';
  }

  // The slider bar is a picture of its own rather than a part of the shell, so
  // its slices are measured against its own canvas.
  function paintBarSlice(el, srcX, srcY, srcW, srcH, x, y, w, h) {
    if (w < 1 || h < 1 || srcW < 1 || srcH < 1) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    const ax = BAR_ART.x + (srcX - BAR_X) * BAR_ART.w / BAR_W;
    const ay = BAR_ART.y + (srcY - BAR_Y) * BAR_ART.h / BAR_H;
    const aw = srcW * BAR_ART.w / BAR_W;
    const ah = srcH * BAR_ART.h / BAR_H;
    const scaleX = w / aw;
    const scaleY = h / ah;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.backgroundSize = (BAR_ART.imageW * scaleX) + 'px ' + (BAR_ART.imageH * scaleY) + 'px';
    el.style.backgroundPosition = (-ax * scaleX) + 'px ' + (-ay * scaleY) + 'px';
  }

  function bandBoxes(band, fit, yTop, yBot) {
    const stretchCount = X_SLICES.filter((slice) => slice.stretch).length || 1;
    const share = fit.extraX / stretchCount;
    let cursor = 0;
    const rights = X_SLICES.map((slice) => {
      cursor += (slice.x1 - slice.x0) + (slice.stretch ? share : 0);
      return Math.round(cursor * fit.s);
    });
    rights[rights.length - 1] = fit.consoleW;
    let left = 0;
    return X_SLICES.map((slice, index) => {
      const right = rights[index];
      const box = {
        x: left,
        y: yTop,
        w: Math.max(0, right - left),
        h: Math.max(0, yBot - yTop),
        srcX: slice.x0,
        srcY: band.y0,
        srcW: slice.x1 - slice.x0,
        srcH: band.y1 - band.y0,
      };
      left = right;
      return box;
    });
  }

  // The grip is painted on the old 1170×2532 sheet, sitting at (508, 2196).
  function paintGrip(x, y, w, h) {
    if (!gripEl) return;
    const scaleX = w / 159;
    const scaleY = h / 46;
    gripEl.style.display = 'block';
    gripEl.style.left = Math.round(x) + 'px';
    gripEl.style.top = Math.round(y) + 'px';
    gripEl.style.width = Math.max(1, Math.round(w)) + 'px';
    gripEl.style.height = Math.max(1, Math.round(h)) + 'px';
    gripEl.style.backgroundSize = (1170 * scaleX) + 'px ' + (2532 * scaleY) + 'px';
    gripEl.style.backgroundPosition = (-508 * scaleX) + 'px ' + (-2196 * scaleY) + 'px';
  }

  function layout() {
    const view = viewportSize();
    const fit = computeFit(view.w, view.h);
    metrics.s = fit.s;
    metrics.extraX = fit.extraX;
    metrics.extraY = fit.extraY;
    metrics.consoleW = fit.consoleW;
    metrics.consoleH = fit.consoleH;

    consoleEl.style.left = fit.left + 'px';
    consoleEl.style.top = fit.top + 'px';
    consoleEl.style.width = fit.consoleW + 'px';
    consoleEl.style.height = fit.consoleH + 'px';
    consoleEl.style.setProperty('--s', String(fit.s));

    const yEdges = [0, STRETCH_Y0, STRETCH_Y1, CANVAS_H].map((y) => mapY(y) * fit.s);
    yEdges[0] = 0;
    yEdges[yEdges.length - 1] = fit.consoleH;

    let sliceIndex = 0;
    BANDS.forEach((band, bandIndex) => {
      const boxes = bandBoxes(band, fit, yEdges[bandIndex], yEdges[bandIndex + 1]);
      boxes.forEach((box) => {
        const entry = sliceEls[sliceIndex++];
        paintSlice(entry.el, box.srcX, box.srcY, box.srcW, box.srcH, box.x, box.y, box.w, box.h);
      });
    });

    KEYS.forEach((key) => {
      const button = document.getElementById(key.id);
      if (!button) return;
      const socketW = key.x1 - key.x0;
      const w = Math.max(1, Math.round(socketW * fit.s));
      const h = Math.max(1, Math.round(w * KEY_ASPECT));
      const cx = mapX((key.x0 + key.x1) / 2) * fit.s;
      const cy = mapY((key.y0 + key.y1) / 2) * fit.s;
      button.style.left = Math.round(cx - w / 2) + 'px';
      button.style.top = Math.round(cy - h / 2) + 'px';
      button.style.width = w + 'px';
      button.style.height = h + 'px';
      button.style.setProperty('--bw', w + 'px');
    });

    const headerLeft = Math.round(mapX(HEADER.x0) * fit.s);
    const headerRight = Math.round(mapX(HEADER.x1) * fit.s);
    const headerTop = Math.round(mapY(HEADER.y0) * fit.s);
    const headerBottom = Math.round(mapY(HEADER.y1) * fit.s);
    headerSlot.style.left = headerLeft + 'px';
    headerSlot.style.top = headerTop + 'px';
    headerSlot.style.width = Math.max(0, headerRight - headerLeft) + 'px';
    headerSlot.style.height = Math.max(0, headerBottom - headerTop) + 'px';
    headerSlot.style.setProperty('--slot-h', (headerBottom - headerTop) + 'px');
    // The cutout runs under the island. Push the portrait and counters below it.
    const islandPad = Math.max(0, readInset('top') - (fit.top + headerTop));
    headerSlot.style.paddingTop = Math.round(islandPad) + 'px';

    const screenLeft = Math.round(mapX(MAIN.x0) * fit.s);
    const screenRight = Math.round(mapX(MAIN.x1) * fit.s);
    const stackTop = Math.round(mapY(MAIN.y0) * fit.s);
    const stackBottom = Math.round(mapY(MAIN.y1) * fit.s);
    metrics.stackTop = stackTop;
    metrics.stackH = Math.max(1, stackBottom - stackTop);
    metrics.openLeft = screenLeft;
    metrics.openW = Math.max(0, screenRight - screenLeft);
    metrics.barH = Math.max(1, Math.round(BAR_H * fit.s));
    metrics.jarMax = Math.max(0, Math.round(mapY(SCREEN_BOTTOM) * fit.s) - Math.round(mapY(JAR_TOP) * fit.s));
    metrics.barLeft = Math.round(mapX(BAR_X) * fit.s);
    metrics.barW = Math.max(1, Math.round(mapX(BAR_X + BAR_W) * fit.s) - metrics.barLeft);
    metrics.gripW = Math.max(1, Math.round(159 * fit.s));
    metrics.gripH = Math.max(1, Math.round(46 * fit.s));
    metrics.gripInset = Math.max(0, Math.round((metrics.barH - metrics.gripH) / 2));

    if (chainEl) {
      // Same crop as before, so charms still land on the chain's beads. Only
      // the box moves: the top ring sits in the v3 keychain hole.
      const chainScale = 1.051;
      const ringDx = 102 * chainScale;
      const cw = Math.max(1, Math.round(200.7 * fit.s));
      const ch = Math.max(1, Math.round(864 * fit.s));
      const cx = Math.round((mapX(1094) - ringDx) * fit.s);
      const cy = Math.round(mapY(78) * fit.s);
      chainEl.style.left = cx + 'px';
      chainEl.style.top = cy + 'px';
      chainEl.style.width = cw + 'px';
      chainEl.style.height = ch + 'px';
      chainEl.style.backgroundSize = (1170 * chainScale * fit.s) + 'px ' + (2532 * chainScale * fit.s) + 'px';
      chainEl.style.backgroundPosition = (-959 * chainScale * fit.s) + 'px ' + (-113 * chainScale * fit.s) + 'px';
    }

    consoleEl.dataset.consoleScale = fit.s.toFixed(4);
    consoleEl.dataset.extraX = String(Math.round(fit.extraX));
    consoleEl.dataset.extraY = String(Math.round(fit.extraY));
    placeTracks();
    applySlider();
    placeConsoleControls();
    if (typeof resizeRoom === 'function') resizeRoom();
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function hapticsAllowed() {
    try {
      if (typeof getGameSettings === 'function') {
        const settings = getGameSettings();
        if (settings && settings.haptics === false) return false;
      }
    } catch (error) {}
    return true;
  }

  function detentHaptic() {
    if (!hapticsAllowed()) return;
    try {
      const cap = window.Capacitor;
      const plugins = cap && (cap.Plugins || cap.plugins);
      const haptics = plugins && (plugins.Haptics || plugins.haptics);
      if (haptics && typeof haptics.impact === 'function') {
        const result = haptics.impact({ style: 'LIGHT' });
        if (result && typeof result.then === 'function') result.catch(function () {});
        return;
      }
      if (haptics && typeof haptics.vibrate === 'function') {
        const result = haptics.vibrate({ duration: 10 });
        if (result && typeof result.then === 'function') result.catch(function () {});
        return;
      }
    } catch (error) {}
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(10);
    } catch (error) {}
  }

  function detentClick() {
    try {
      if (window.GameAudio && typeof window.GameAudio.unlock === 'function') window.GameAudio.unlock();
      if (window.GameAudio && typeof window.GameAudio.play === 'function') {
        window.GameAudio.play('tick', { volume: 0.55, pitch: 1.42, pitchVariance: 0.02, volumeVariance: 0.04 });
      }
    } catch (error) {}
    detentHaptic();
  }

  function placeTracks() {
    function place(el, rect) {
      const x = mapX(rect.x) * metrics.s;
      const y = mapY(rect.y0) * metrics.s;
      const w = (rect.x1 - rect.x) * metrics.s;
      const h = Math.max(1, mapY(rect.y1) * metrics.s - y);
      el.style.left = Math.round(x) + 'px';
      el.style.top = Math.round(y) + 'px';
      el.style.width = Math.max(1, Math.round(w)) + 'px';
      el.style.height = Math.round(h) + 'px';
      const cap = Math.min(Math.round(18 * metrics.s), Math.floor((h - 4) / 2));
      el.querySelectorAll('.rail-track-cap').forEach(function (capEl) {
        capEl.style.height = Math.max(4, cap) + 'px';
      });
    }
    place(leftTrack, TRACKS.left);
    place(rightTrack, TRACKS.right);
    paintTrack(leftTrack, TRACK_ART.left);
    paintTrack(rightTrack, TRACK_ART.right);
  }

  function placeBarSlices(top) {
    if (!sliderEl || !barSliceEls.length) return;
    const cap = Math.min(Math.round(BAR_CAP * metrics.s), Math.floor(metrics.barW / 3));
    const widths = [cap, Math.max(0, metrics.barW - cap * 2), cap];
    const srcXs = [BAR_X, BAR_X + BAR_CAP, BAR_X + BAR_W - BAR_CAP];
    const srcWs = [BAR_CAP, BAR_W - BAR_CAP * 2, BAR_CAP];
    sliderEl.style.left = metrics.barLeft + 'px';
    sliderEl.style.top = top + 'px';
    sliderEl.style.width = metrics.barW + 'px';
    sliderEl.style.height = metrics.barH + 'px';
    let x = 0;
    barSliceEls.forEach(function (el, index) {
      paintBarSlice(el, srcXs[index], 0, srcWs[index], BAR_H, x, 0, widths[index], metrics.barH);
      x += widths[index];
    });
  }

  function applySlider() {
    const lifted = Math.max(-0.12, jarAmount);
    const jarPx = Math.max(0, metrics.jarMax * lifted);
    const roomH = Math.max(Math.round(80 * metrics.s), metrics.stackH - metrics.barH - jarPx);
    const jarH = Math.max(0, metrics.stackH - metrics.barH - roomH);
    const barTop = metrics.stackTop + roomH + gripJolt;
    if (screenEl) {
      screenEl.style.left = metrics.openLeft + 'px';
      screenEl.style.top = metrics.stackTop + 'px';
      screenEl.style.width = metrics.openW + 'px';
      screenEl.style.height = roomH + 'px';
    }
    if (trayEl) {
      trayEl.style.left = metrics.openLeft + 'px';
      trayEl.style.top = (metrics.stackTop + roomH + metrics.barH) + 'px';
      trayEl.style.width = metrics.openW + 'px';
      trayEl.style.height = jarH + 'px';
      trayEl.style.visibility = jarH < 2 ? 'hidden' : 'visible';
    }
    placeBarSlices(barTop);
    if (gripEl) {
      const gripX = metrics.barLeft + Math.round((metrics.barW - metrics.gripW) / 2);
      paintGrip(gripX, barTop + metrics.gripInset, metrics.gripW, metrics.gripH);
    }
    const open = jarAmount >= 0.5;
    consoleEl.classList.toggle('jars-open', jarH >= 2);
    if (sliderEl) {
      sliderEl.setAttribute('aria-valuenow', open ? '1' : '0');
      sliderEl.setAttribute('aria-valuetext', open ? 'Room and mood jars' : 'One screen');
    }
    if (typeof resizeRoom === 'function' && !applySlider._pending) {
      applySlider._pending = true;
      requestAnimationFrame(function () {
        applySlider._pending = false;
        if (typeof resizeRoom === 'function') resizeRoom();
      });
    }
  }

  function settleTo(target, click) {
    const from = jarAmount;
    if (Math.abs(from - target) < 0.02 && Math.abs(gripJolt) < 0.2) {
      jarAmount = target;
      gripJolt = 0;
      applySlider();
      return;
    }
    if (click) detentClick();
    const token = ++animToken;
    const gripDir = target < from ? 1 : -1;
    const start = performance.now();
    const dur = reducedMotion() ? 80 : 230;
    function frame(now) {
      if (token !== animToken) return;
      const t = Math.min(1, (now - start) / dur);
      let amount = target;
      let jolt = 0;
      if (dur < 100) {
        amount = from + (target - from) * t;
      } else if (t < 0.58) {
        const u = t / 0.58;
        const ease = 1 - Math.pow(1 - u, 3);
        const overshoot = target + (target - from) * 0.07;
        amount = from + (overshoot - from) * ease;
        jolt = gripDir * 2 * Math.sin(Math.min(1, u) * Math.PI);
      } else {
        const u = (t - 0.58) / 0.42;
        const ease = 1 - Math.pow(1 - u, 2);
        const overshoot = target + (target - from) * 0.07;
        amount = overshoot + (target - overshoot) * ease;
        jolt = gripDir * 2 * (1 - u) * 0.3;
      }
      jarAmount = amount;
      gripJolt = jolt;
      applySlider();
      if (t < 1) requestAnimationFrame(frame);
      else {
        jarAmount = target;
        gripJolt = 0;
        applySlider();
      }
    }
    requestAnimationFrame(frame);
  }

  let lastScreen = (typeof currentScreen === 'string') ? currentScreen : 'room';

  let sliderDrivesScreen = false;

  function onScreenChanged() {
    const screen = (typeof currentScreen === 'string') ? currentScreen : 'room';
    // updateUI calls showScreen on the current tab every tick. Only a real
    // tab change should move the slider. Slider up is Room; down is any other tab.
    if (screen === lastScreen) return;
    lastScreen = screen;
    if (sliderDrivesScreen) return;
    dragging = false;
    dragSnapped = false;
    const want = screen === 'room' ? 1 : 0;
    jarTarget = want;
    settleTo(want, true);
  }

  function screenFromSlider(dest) {
    sliderDrivesScreen = true;
    try {
      const wanted = dest === 0 ? 'dressup' : 'room';
      const button = document.getElementById(dest === 0 ? 'dressuptab' : 'roomtab');
      if (button && !button.disabled) button.click();
      if ((typeof currentScreen !== 'string' || currentScreen !== wanted) && typeof showScreen === 'function') {
        showScreen(wanted);
      }
    } finally {
      sliderDrivesScreen = false;
    }
  }

  function bindPress(el) {
    const release = function () { el.classList.remove('is-down'); };
    el.addEventListener('pointerdown', function (event) {
      if (el.disabled || (event.button != null && event.button !== 0)) return;
      el.classList.add('is-down');
    });
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('blur', release);
    el.addEventListener('keydown', function (event) {
      if (event.key === ' ' || event.key === 'Enter') el.classList.add('is-down');
    });
    el.addEventListener('keyup', release);
  }

  const sliderHandle = sliderEl || gripEl;
  if (sliderHandle) {
    sliderHandle.addEventListener('pointerdown', function (event) {
      if (event.button != null && event.button !== 0) return;
      dragging = true;
      dragArmed = false;
      dragSnapped = false;
      animToken += 1;
      gripJolt = 0;
      dragStartY = event.clientY;
      dragOrigin = jarAmount >= 0.5 ? 1 : 0;
      jarAmount = dragOrigin;
      jarTarget = dragOrigin;
      applySlider();
      sliderHandle.classList.add('is-down');
      try { sliderHandle.setPointerCapture(event.pointerId); } catch (error) {}
      try {
        if (window.GameAudio && typeof window.GameAudio.unlock === 'function') window.GameAudio.unlock();
      } catch (error) {}
      event.preventDefault();
    });
    sliderHandle.addEventListener('pointermove', function (event) {
      if (!dragging || dragSnapped) return;
      const dy = event.clientY - dragStartY;
      if (!dragArmed) {
        if (Math.abs(dy) < DRAG_THRESHOLD) return;
        dragArmed = true;
        dragStartY = event.clientY - Math.sign(dy) * DRAG_THRESHOLD;
      }
      const pulled = event.clientY - dragStartY;
      let moved = dragOrigin === 1 ? Math.max(0, pulled) / DRAG_TRAVEL : Math.max(0, -pulled) / DRAG_TRAVEL;
      moved = Math.max(0, Math.min(1, moved));
      if (moved >= 0.5) {
        dragSnapped = true;
        const dest = dragOrigin === 1 ? 0 : 1;
        jarTarget = dest;
        screenFromSlider(dest);
        settleTo(dest, true);
        return;
      }
      const visual = moved * 0.62;
      jarAmount = dragOrigin === 1 ? 1 - visual : visual;
      gripJolt = 0;
      applySlider();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      sliderHandle.classList.remove('is-down');
      if (dragSnapped) return;
      if (!dragArmed) {
        jarAmount = dragOrigin;
        gripJolt = 0;
        applySlider();
        return;
      }
      jarTarget = dragOrigin;
      settleTo(dragOrigin, true);
    }
    sliderHandle.addEventListener('pointerup', endDrag);
    sliderHandle.addEventListener('pointercancel', endDrag);
    sliderHandle.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'End') {
        if (jarAmount < 0.5 && jarTarget < 0.5) return;
        jarTarget = 0;
        screenFromSlider(0);
        settleTo(0, true);
        event.preventDefault();
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowRight' || event.key === 'Home') {
        jarTarget = 1;
        if (typeof currentScreen !== 'string' || currentScreen !== 'room') screenFromSlider(1);
        settleTo(1, true);
        event.preventDefault();
      }
    });
  }

  if (gearEl) {
    // game.js binds the settings key itself; this is only a fallback in case
    // that binding is missing.
    gearEl.addEventListener('click', function () {
      if (typeof window.openGameSettings === 'function') return;
      const settingsButton = document.getElementById('settings-button');
      if (settingsButton) settingsButton.click();
    });
  }

  const roomKey = document.getElementById('roomtab');
  if (roomKey) {
    roomKey.addEventListener('pointerdown', function () {
      roomKey.dataset.wasRoom = (typeof currentScreen === 'string' && currentScreen === 'room') ? '1' : '0';
    });
    roomKey.addEventListener('click', function () {
      if (sliderDrivesScreen) return;
      if (roomKey.dataset.wasRoom !== '1') return;
      jarTarget = 1;
      settleTo(1, true);
    });
  }

  if (chainEl) {
    chainEl.addEventListener('click', function () {
      chainEl.classList.remove('is-swaying');
      void chainEl.offsetWidth;
      chainEl.classList.add('is-swaying');
    });
  }

  if (typeof showScreen === 'function') {
    const gameShowScreen = showScreen;
    const wrapped = function (screen) {
      gameShowScreen(screen);
      onScreenChanged();
    };
    window.showScreen = wrapped;
    showScreen = wrapped;
  }

  function syncConsoleTheme() {
    const source = document.getElementById('theme-sheet');
    if (!source) return;
    const on = document.body.classList.contains('theme-on');
    document.querySelectorAll('.console-theme-sheet').forEach(function (el) {
      ['--theme-image', '--theme-tile-w', '--theme-tile-h'].forEach(function (name) {
        const value = source.style.getPropertyValue(name);
        if (value) el.style.setProperty(name, value);
      });
      el.style.animation = on ? (source.style.animation || '') : 'none';
      if (source.style.animationPlayState) el.style.animationPlayState = source.style.animationPlayState;
    });
  }

  if (typeof applyInterfaceTheme === 'function') {
    const themeApply = applyInterfaceTheme;
    const wrappedTheme = function () {
      themeApply();
      syncConsoleTheme();
    };
    window.applyInterfaceTheme = wrappedTheme;
    applyInterfaceTheme = wrappedTheme;
  }

  function loadConsoleImage(src) {
    return new Promise(function (resolve, reject) {
      const img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error(src)); };
      img.src = src;
    });
  }

  // The old sheet had the slider bar and the rail grooves painted into it, and
  // this pass lifted a clean copy of the plastic out of it. The v3 shell paints
  // neither — the bar and the rails come from their own pictures — so the pass
  // stays off. It is kept for a sheet that has them back.
  const SHELL_NEEDS_CLEANUP = false;
  if (SHELL_NEEDS_CLEANUP) Promise.all([
    loadConsoleImage('assets/console/Console shell 2.0.png'),
    loadConsoleImage('assets/console/Updated Slider.png'),
  ]).then(function (images) {
    const shellImg = images[0];
    const barImg = images[1];
    const canvas = document.createElement('canvas');
    canvas.width = shellImg.width;
    canvas.height = shellImg.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(shellImg, 0, 0);
    const barCanvas = document.createElement('canvas');
    barCanvas.width = barImg.width;
    barCanvas.height = barImg.height;
    const bctx = barCanvas.getContext('2d', { willReadFrequently: true });
    bctx.drawImage(barImg, 0, 0);
    const shellData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const barData = bctx.getImageData(0, 0, barCanvas.width, barCanvas.height);
    const width = canvas.width;
    const sd = shellData.data;
    const original = new Uint8ClampedArray(sd);
    const bd = barData.data;

    function cutGroove(x0, y0, sw, sh, refX) {
      const cut = document.createElement('canvas');
      cut.width = sw;
      cut.height = sh;
      const ictx = cut.getContext('2d');
      const img = ictx.createImageData(sw, sh);
      for (let y = 0; y < sh; y += 1) {
        const ri = ((y0 + y) * width + refX) * 4;
        const fr = original[ri];
        const fg = original[ri + 1];
        const fb = original[ri + 2];
        for (let x = 0; x < sw; x += 1) {
          const si = ((y0 + y) * width + (x0 + x)) * 4;
          const dist = Math.abs(original[si] - fr) + Math.abs(original[si + 1] - fg) + Math.abs(original[si + 2] - fb);
          if (original[si + 3] > 200 && dist > 40) {
            const di = (y * sw + x) * 4;
            img.data[di] = original[si];
            img.data[di + 1] = original[si + 1];
            img.data[di + 2] = original[si + 2];
            img.data[di + 3] = 255;
          }
        }
      }
      ictx.putImageData(img, 0, 0);
      return cut;
    }

    function blobURL(source) {
      return new Promise(function (resolve) {
        source.toBlob(function (blob) { resolve(blob ? URL.createObjectURL(blob) : ''); });
      });
    }

    const leftGroove = cutGroove(68, 1034, 40, 180, 116);
    const rightGroove = cutGroove(1064, 1034, 44, 180, 1056);
    trackArt.capH = 72;

    function paintColumn(x0, x1, y0, y1, refX) {
      for (let y = y0; y < y1 && y < canvas.height; y += 1) {
        const si = (y * width + refX) * 4;
        if (original[si + 3] < 220) continue;
        const lum = (original[si] + original[si + 1] + original[si + 2]) / 3;
        if (lum < 130) continue;
        for (let x = x0; x < x1; x += 1) {
          const i = (y * width + x) * 4;
          sd[i] = original[si];
          sd[i + 1] = original[si + 1];
          sd[i + 2] = original[si + 2];
          sd[i + 3] = 255;
        }
      }
    }
    // Upper hairline and the deep slot, both sides, become plain rail.
    paintColumn(90, 112, 830, 1046, 78);
    paintColumn(66, 112, 1032, 2192, 116);
    paintColumn(1056, 1088, 830, 1046, 1112);
    paintColumn(1058, 1122, 1032, 2192, 1056);

    const sampleY = Math.min(canvas.height - 1, 2296);
    for (let y = 2140; y < 2295 && y < canvas.height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = (y * width + x) * 4;
        if (bd[i + 3] < 28) continue;
        if (x > 168 && x < 1002) {
          sd[i + 3] = 0;
        } else {
          const si = (sampleY * width + x) * 4;
          sd[i] = sd[si];
          sd[i + 1] = sd[si + 1];
          sd[i + 2] = sd[si + 2];
          sd[i + 3] = sd[si + 3] > 16 ? 255 : 0;
        }
      }
    }
    ctx.putImageData(shellData, 0, 0);

    function applyGrooveArt(groove, capUrl, midUrl) {
      const caps = groove.querySelectorAll('.rail-track-cap');
      const mid = groove.querySelector('.rail-track-mid');
      caps.forEach(function (el) {
        el.style.setProperty('background-image', 'url("' + capUrl + '")', 'important');
      });
      if (mid) mid.style.setProperty('background-image', 'url("' + midUrl + '")', 'important');
    }

    function sliceCanvas(source, sy, sh) {
      const piece = document.createElement('canvas');
      piece.width = source.width;
      piece.height = sh;
      piece.getContext('2d').drawImage(source, 0, sy, source.width, sh, 0, 0, source.width, sh);
      return piece;
    }

    Promise.all([
      blobURL(canvas),
      blobURL(sliceCanvas(leftGroove, 0, trackArt.capH)),
      blobURL(sliceCanvas(leftGroove, 140, 12)),
      blobURL(sliceCanvas(rightGroove, 0, trackArt.capH)),
      blobURL(sliceCanvas(rightGroove, 140, 12)),
    ]).then(function (urls) {
      if (urls[0]) {
        sliceEls.forEach(function (entry) {
          entry.el.style.setProperty('background-image', 'url("' + urls[0] + '")', 'important');
        });
      }
      if (urls[1] && urls[2]) applyGrooveArt(leftTrack, urls[1], urls[2]);
      if (urls[3] && urls[4]) applyGrooveArt(rightTrack, urls[3], urls[4]);
    });
  }).catch(function () {});

  function lockPortrait() {
    try {
      const orientation = window.screen && window.screen.orientation;
      if (orientation && typeof orientation.lock === 'function') {
        const pending = orientation.lock('portrait');
        if (pending && typeof pending.catch === 'function') pending.catch(function () {});
      }
    } catch (error) {}
  }

  function phoneLandscape() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!(w > h && h <= 520 && w <= 1100)) return false;
    const touch = (navigator.maxTouchPoints || 0) > 0;
    let coarse = false;
    try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (error) {}
    return touch || coarse;
  }

  function syncPortrait() {
    const overlay = document.getElementById('portrait-overlay');
    const show = phoneLandscape();
    document.body.classList.toggle('needs-portrait', show);
    if (!overlay) return;
    if (show) overlay.removeAttribute('hidden');
    else overlay.setAttribute('hidden', '');
  }

  function storedShellColour() {
    try {
      if (typeof getGameSettings === 'function') {
        const id = getGameSettings().shellColour;
        if (SHELL_BY_ID[id]) return id;
      }
    } catch (error) {}
    try {
      const id = localStorage.getItem(SHELL_STORAGE_KEY);
      if (SHELL_BY_ID[id]) return id;
    } catch (error) {}
    return 'lilac';
  }

  function refreshPieceImages() {
    consoleEl.querySelectorAll('img[data-piece]').forEach((img) => {
      const file = img.dataset.piece;
      if (!file) return;
      const pressed = file.indexOf('flower-button.png') !== -1
        && (img.getAttribute('src') || '').indexOf('flower-button-pressed') !== -1;
      img.src = pieceUrl(pressed ? 'pieces/flower-button-pressed.png' : file);
    });
  }

  function syncShellPicker() {
    document.querySelectorAll('.settings-shell-choice').forEach((button) => {
      const on = button.dataset.shell === shellColourId;
      button.setAttribute('aria-checked', on ? 'true' : 'false');
      button.classList.toggle('on', on);
    });
  }

  function applyShellColour(id, options) {
    const entry = SHELL_BY_ID[id] || SHELL_COLOURS[0];
    shellColourId = entry.id;
    const url = (file) => 'url("' + pieceUrl(file) + '")';
    consoleEl.style.setProperty('--shell-image', url('shell.png'));
    consoleEl.style.setProperty('--shell-tracks', url('pieces/side-tracks.png'));
    consoleEl.style.setProperty('--shell-grip', url('pieces/bottom-grip.png'));
    consoleEl.style.setProperty('--shell-nav', url('pieces/nav-buttons.png'));
    consoleEl.style.setProperty('--shell-volume', url('pieces/slider-track.png'));
    consoleEl.style.setProperty('--shell-knob', url('pieces/slider-knob.png'));
    consoleEl.style.setProperty('--shell-slot', url('pieces/slot-track.png'));
    consoleEl.style.setProperty('--shell-accent', entry.accent);
    consoleEl.dataset.shell = entry.id;
    document.documentElement.style.setProperty('--shell-accent', entry.accent);
    refreshPieceImages();
    const persist = !options || options.persist !== false;
    if (persist) {
      try { localStorage.setItem(SHELL_STORAGE_KEY, entry.id); } catch (error) {}
      try {
        if (typeof getGameSettings === 'function') {
          const settings = getGameSettings();
          if (settings) settings.shellColour = entry.id;
        }
        if ((!options || options.save !== false) && typeof save === 'function') save();
      } catch (error) {}
    }
    syncShellPicker();
    if (options && options.layout) layout();
  }

  function buildShellPicker() {
    const picker = document.getElementById('settings-shell-picker');
    if (!picker || picker.dataset.ready === '1') {
      syncShellPicker();
      return;
    }
    picker.dataset.ready = '1';
    SHELL_COLOURS.forEach((entry) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'settings-shell-choice';
      button.dataset.shell = entry.id;
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-label', entry.name);
      button.innerHTML = '<span class="settings-shell-swatch" style="background:' + entry.swatch + '"></span><span class="settings-shell-name">' + entry.name + '</span>';
      button.addEventListener('click', () => applyShellColour(entry.id, { layout: true }));
      picker.appendChild(button);
    });
    syncShellPicker();
  }

  lockPortrait();
  document.addEventListener('pointerdown', lockPortrait);
  window.addEventListener('orientationchange', syncPortrait);
  syncPortrait();
  syncConsoleTheme();

  applyShellColour(storedShellColour(), { persist: false, layout: false });
  buildShellPicker();
  layout();
  window.addEventListener('resize', function () {
    layout();
    syncPortrait();
    syncConsoleTheme();
  });

  window.DreamConsole = {
    layout: layout,
    colours: SHELL_COLOURS,
    getColour: function () { return shellColourId; },
    setColour: function (id) { applyShellColour(id, { layout: true }); },
    syncPicker: function () { buildShellPicker(); },
    metrics: function () {
      return {
        s: metrics.s,
        extraX: metrics.extraX,
        extraY: metrics.extraY,
        consoleW: metrics.consoleW,
        consoleH: metrics.consoleH,
        jarAmount: jarAmount,
        jarTarget: jarTarget,
      };
    },
  };
})();
