/* Lilac plastic console shell.
   The 1170×2532 painting is sliced on the bands in assets/console/rects.json.
   Sprites (buttons, gear, grip, keychain, bezel corners, grilles) keep one
   uniform scale. Only plain plastic — screen interiors, button gaps, the
   slider's middle, and the straight side rails beside the main screen —
   absorbs a different phone aspect. Extreme sizes letterbox the rest. */
(function () {
  const CANVAS_W = 1170;
  const CANVAS_H = 2532;
  const STRETCH_Y0 = 910;
  const STRETCH_Y1 = 2168;
  const STRETCH_SRC = STRETCH_Y1 - STRETCH_Y0;
  const FIXED_SRC = CANVAS_H - STRETCH_SRC;
  const MIN_STRETCH = 0.58;
  const MAX_STRETCH = 1.75;
  const MAX_EXTRA_X = Math.round(CANVAS_W * 0.42);
  const Y_BANDS = [0, 150, 436, 910, 2168, 2532];
  const DRAG_THRESHOLD = 12;
  const DRAG_TRAVEL = 96;
  // The mood jars stand in the well under the screen. This is how tall that well
  // is allowed to get: well under the art's own height, so the jars read as a row
  // of small bottles rather than filling the space.
  const JAR_DESIGN = 180;
  // The slider bar runs between the rail grooves either side of the screen, with
  // its rounded ends sitting in them. These are console units, like the shell's.
  const BAR_X = 54;
  const BAR_Y = 2194;
  const BAR_W = 1036;
  const BAR_H = 92;
  const BAR_CAP = 130;
  // The bar has its own little picture, 286 x 512, with the bar itself at
  // (34, 441) to (250, 459). Its slices are mapped onto that picture before they
  // are painted, the same way the shell's are mapped onto the shell.
  const BAR_ART = { imageW: 286, imageH: 512, x: 34, y: 441, w: 217, h: 19 };

  /* The shell picture is drawn on its own sheet, 1340 x 2400, with the console
     body sitting at (117, 50) to (1222, 2349). Everything laid out below still
     uses the 1170 x 2532 console units the rest of the art shares, so a source
     rectangle is mapped onto the body of the sheet before it is painted. The
     body is the same shape in both (0.480 either way), so nothing is distorted. */
  const SHELL_W = 286;
  const SHELL_H = 512;
  const SHELL_BODY = {
    x: 26,
    y: 10,
    // The console body in the layout's own units, for the map.
    canvasY0: 39,
    scaleX: 235 / 1170,
    scaleY: 491 / 2436,
  };
  // The upgraded shell paints no bar of its own and has no grooves to fill, so
  // the pass that strips a baked bar out of the old sheet is not needed.
  const SHELL_NEEDS_CLEANUP = false;

  function shellSourceX(x) {
    return SHELL_BODY.x + x * SHELL_BODY.scaleX;
  }

  function shellSourceY(y) {
    return SHELL_BODY.y + (y - SHELL_BODY.canvasY0) * SHELL_BODY.scaleY;
  }

  // A null id is a spare socket (ready for a future screen such as Competition).
  const KEYS = [
    { id: 'roomtab', slot: 1, x: 181, y: 541, w: 183, h: 121, column: 0 },
    { id: 'dressuptab', slot: 2, x: 393, y: 541, w: 181, h: 121, column: 1 },
    { id: 'collectiontab', slot: 3, x: 604, y: 541, w: 180, h: 121, column: 2 },
    { id: 'weekly-streak-button', slot: 4, x: 813, y: 541, w: 184, h: 121, column: 3 },
    { id: 'tasktab', slot: 5, x: 179, y: 684, w: 187, h: 121, column: 0 },
    { id: 'shoptab', slot: 6, x: 393, y: 684, w: 181, h: 120, column: 1 },
    { id: 'decortab', slot: 7, x: 604, y: 684, w: 180, h: 122, column: 2 },
    { id: 'profiletab', slot: 8, x: 813, y: 684, w: 183, h: 121, column: 3 },
  ];

  const BANDS = [
    {
      id: 'top',
      y0: 0,
      y1: 150,
      slices: [
        { x0: 0, x1: 200 },
        { x0: 200, x1: 970, stretch: true },
        { x0: 970, x1: 1170 },
      ],
    },
    {
      id: 'header',
      y0: 150,
      y1: 436,
      slices: [
        { x0: 0, x1: 186 },
        { x0: 186, x1: 994, stretch: true },
        { x0: 994, x1: 1170 },
      ],
    },
    {
      id: 'buttons',
      y0: 436,
      y1: 910,
      slices: [
        { x0: 0, x1: 186 },
        { x0: 186, x1: 368 },
        { x0: 368, x1: 392, stretch: true },
        { x0: 392, x1: 577 },
        { x0: 577, x1: 602, stretch: true },
        { x0: 602, x1: 788 },
        { x0: 788, x1: 811, stretch: true },
        { x0: 811, x1: 994 },
        { x0: 994, x1: 1170 },
      ],
    },
    {
      id: 'main',
      y0: 910,
      y1: 2168,
      stretchY: true,
      slices: [
        { x0: 0, x1: 186 },
        { x0: 186, x1: 994, stretch: true },
        { x0: 994, x1: 1170 },
      ],
    },
    {
      id: 'bottom',
      y0: 2168,
      y1: 2532,
      slices: [
        { x0: 0, x1: 250 },
        { x0: 250, x1: 490, stretch: true },
        { x0: 490, x1: 680 },
        { x0: 680, x1: 920, stretch: true },
        { x0: 920, x1: 1170 },
      ],
    },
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
    band.slices.forEach((slice) => {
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
    url: 'assets/console/Console Shell Tracks.png',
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
    const url = 'url("' + TRACK_ART.url + '")';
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

  /* The console's own controls. The skin draws a flower button at the bottom,
     a coin slot on the right rail and a volume slot on the left; these sit over
     those places. Every box below is in console units, like the rest of the
     layout, and is converted to pixels each time the console is laid out. */
  // The bottom row: back, save, the flower and settings, all one size, evenly
  // spaced and centred under the screen. ROW_BAND is the strip it hangs in, from
  // the underside of the slider bar down to the bottom edge of the console body.
  const ROW_SIZE = 96;
  const ROW_GAP = 26;
  const ROW_BAND = 189;
  const COIN_SLOT_BOX = { x: 1048, y: 861, w: 117, h: 317 };
  const VOLUME_BOX = { x: 10, y: 863, w: 114, h: 306 };
  // The mute and volume icons on the left rail.
  const ICON_SIZE = 56;
  const VOLUME_ICON_BOX = { x: 10 + (114 - ICON_SIZE) / 2, y: 810, w: ICON_SIZE, h: ICON_SIZE };
  const MUTE_ICON_BOX = { x: 10 + (114 - ICON_SIZE) / 2, y: 1176, w: ICON_SIZE, h: ICON_SIZE };

  // The flower has one pressed picture, used wherever it is pressed.
  const FLOWER_ART = {
    up: 'assets/console/Flower Button Unpressed.png',
    pressed: 'assets/console/Flower Button Pressed middle.png',
  };

  const controls = { coinSlot: null, flower: null, flowerArt: null, icons: {}, volume: null, volumeThumb: null };

  function placeBox(el, box) {
    el.style.left = Math.round(box.x * metrics.s) + 'px';
    el.style.top = Math.round(box.y * metrics.s) + 'px';
    el.style.width = Math.max(1, Math.round(box.w * metrics.s)) + 'px';
    el.style.height = Math.max(1, Math.round(box.h * metrics.s)) + 'px';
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
      if (art.getAttribute('src') !== FLOWER_ART.pressed) art.src = FLOWER_ART.pressed;
    };
    const rest = () => {
      if (art.getAttribute('src') !== FLOWER_ART.up) art.src = FLOWER_ART.up;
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
    art.src = 'assets/console/' + file;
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
    flowerArt.src = FLOWER_ART.up;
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
    controls.icons.volume = makeIcon('console-volume-icon', 'console-icon', 'Volume Icon.png',
      'Turn the volume up', () => {
        setConsoleVolume(Math.min(100, consoleVolume() + 20));
        placeVolumeThumb();
      });
    controls.icons.mute = makeIcon('console-mute-icon', 'console-icon', 'Mute icon.png',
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

    // The row of four is centred in the strip between the bottom of the slider
    // bar — where the bar sits when the jar tray is closed — and the bottom edge
    // of the console body, so the space above and below it is the same. All four
    // are the same square, one gap apart, and the row is centred under the screen.
    const scale = metrics.s;
    const stackBottom = Number.isFinite(metrics.stackH) && metrics.stackH > 0
      ? metrics.stackTop + metrics.stackH
      : (BAR_Y + BAR_H) * scale;
    const rowTop = Math.round(stackBottom + Math.max(0, (ROW_BAND - ROW_SIZE) / 2) * scale);
    const size = Math.max(1, Math.round(ROW_SIZE * scale));
    const gap = Math.max(1, Math.round(ROW_GAP * scale));
    const rowLeft = Math.round((metrics.consoleW - (size * 4 + gap * 3)) / 2);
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

  function viewportSize() {
    // The layout viewport, never the visual one. iOS shrinks the visual viewport
    // when a keyboard opens, and measuring that made the whole console re-fit and
    // squash up; the layout viewport stays the same size, so the shell keeps its
    // shape and the screen scrolls instead.
    const root = document.documentElement;
    const width = root.clientWidth || window.innerWidth;
    const height = root.clientHeight || window.innerHeight;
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

  function designY(y, extraY) {
    return y <= STRETCH_Y0 ? y : y + extraY;
  }

  function paintSlice(el, srcX, srcY, srcW, srcH, x, y, w, h) {
    if (w < 1 || h < 1 || srcW < 1 || srcH < 1) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    // Every rectangle above is in console units, the 1170 x 2532 space the
    // layout has always been worked out in. The shell is its own picture, so
    // each one is mapped onto the body of that picture before it is painted.
    const sx = shellSourceX(srcX);
    const sy = shellSourceY(srcY);
    const sw = srcW * SHELL_BODY.scaleX;
    const sh = srcH * SHELL_BODY.scaleY;
    const scaleX = w / sw;
    const scaleY = h / sh;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.backgroundSize = (SHELL_W * scaleX) + 'px ' + (SHELL_H * scaleY) + 'px';
    el.style.backgroundPosition = (-sx * scaleX) + 'px ' + (-sy * scaleY) + 'px';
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
    const stretchCount = band.slices.filter((slice) => slice.stretch).length || 1;
    const share = fit.extraX / stretchCount;
    let cursor = 0;
    const rights = band.slices.map((slice) => {
      cursor += (slice.x1 - slice.x0) + (slice.stretch ? share : 0);
      return Math.round(cursor * fit.s);
    });
    rights[rights.length - 1] = fit.consoleW;
    let left = 0;
    return band.slices.map((slice, index) => {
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

  function placeCrop(el, srcX, srcY, srcW, srcH, x, y, w, h) {
    paintSlice(el, srcX, srcY, srcW, srcH, x, y, w, h);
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

    const yPx = Y_BANDS.map((y) => Math.round(designY(y, fit.extraY) * fit.s));
    yPx[0] = 0;
    yPx[yPx.length - 1] = fit.consoleH;

    let sliceIndex = 0;
    BANDS.forEach((band, bandIndex) => {
      const boxes = bandBoxes(band, fit, yPx[bandIndex], yPx[bandIndex + 1]);
      boxes.forEach((box) => {
        const entry = sliceEls[sliceIndex++];
        paintSlice(entry.el, box.srcX, box.srcY, box.srcW, box.srcH, box.x, box.y, box.w, box.h);
      });
    });

    const gapShare = fit.extraX / 3;
    KEYS.forEach((key) => {
      const button = document.getElementById(key.id);
      if (!button) return;
      const x = Math.round((key.x + gapShare * key.column) * fit.s);
      const y = Math.round(key.y * fit.s);
      const w = Math.max(1, Math.round((key.x + key.w) * fit.s) - Math.round(key.x * fit.s));
      const h = Math.max(1, Math.round((key.y + key.h) * fit.s) - Math.round(key.y * fit.s));
      button.style.left = x + 'px';
      button.style.top = y + 'px';
      button.style.width = w + 'px';
      button.style.height = h + 'px';
      button.style.setProperty('--bw', w + 'px');
    });

    const headerLeft = Math.round(169 * fit.s);
    const headerRight = fit.consoleW - Math.round((CANVAS_W - 1001) * fit.s);
    const headerTop = Math.round(141 * fit.s);
    const headerBottom = Math.round(444 * fit.s);
    headerSlot.style.left = headerLeft + 'px';
    headerSlot.style.top = headerTop + 'px';
    headerSlot.style.width = Math.max(0, headerRight - headerLeft) + 'px';
    headerSlot.style.height = Math.max(0, headerBottom - headerTop) + 'px';
    headerSlot.style.setProperty('--slot-h', (headerBottom - headerTop) + 'px');

    // The main screen opening, measured off the shell picture: the whole stack,
    // tray and slider bar included, sits inside it.
    const screenLeft = Math.round(154 * fit.s);
    const screenRight = fit.consoleW - Math.round((CANVAS_W - 1001) * fit.s);
    const stackTop = Math.round(900 * fit.s);
    const stackBottom = Math.round((BAR_Y + BAR_H + fit.extraY) * fit.s);
    metrics.stackTop = stackTop;
    metrics.stackH = Math.max(1, stackBottom - stackTop);
    metrics.openLeft = screenLeft;
    metrics.openW = Math.max(0, screenRight - screenLeft);
    metrics.barH = Math.max(1, Math.round(BAR_H * fit.s));
    metrics.jarMax = Math.min(
      Math.round(JAR_DESIGN * fit.s),
      Math.max(0, metrics.stackH - metrics.barH - Math.round(160 * fit.s))
    );
    metrics.barLeft = Math.round(BAR_X * fit.s);
    metrics.barW = Math.max(1, Math.round(fit.consoleW - (BAR_X + (CANVAS_W - (BAR_X + BAR_W))) * fit.s));
    metrics.gripW = Math.max(1, Math.round(159 * fit.s));
    metrics.gripH = Math.max(1, Math.round(46 * fit.s));
    metrics.gripInset = Math.round(23 * fit.s);

    const centerShift = fit.extraX / 2;

    // Back, settings and save sit in one row where the single gear used to be,
    // centred under the screen. Their sizes are in the same canvas units the
    // rest of the shell uses, so they scale with it.
    [backEl, gearEl, saveEl].forEach((keyEl, index) => {
      if (!keyEl) return;
      const keyW = 120;
      // Slightly taller than wide so the round keys keep their circle: the new
      // artwork's keys are 232 x 226, not square.
      const keyH = 117;
      const gap = 36;
      const rowW = keyW * 3 + gap * 2;
      const rowLeft = (CANVAS_W - rowW) / 2;
      const kx = Math.round((rowLeft + index * (keyW + gap) + centerShift) * fit.s);
      const ky = Math.round((2299 + fit.extraY) * fit.s);
      keyEl.style.left = kx + 'px';
      keyEl.style.top = ky + 'px';
      keyEl.style.width = Math.max(1, Math.round(keyW * fit.s)) + 'px';
      keyEl.style.height = Math.max(1, Math.round(keyH * fit.s)) + 'px';
    });

    if (chainEl) {
      // The chain and the charms are drawn on one 1170x2532 canvas, so both
      // layers take the same crop and a charm lands exactly where the artwork
      // put it on the chain. The box reaches below the chain to hold a charm;
      // the chain itself keeps its old size on screen.
      const chainScale = 1.051;
      const cw = Math.max(1, Math.round(200.7 * fit.s));
      const ch = Math.max(1, Math.round(864 * fit.s));
      const cx = fit.consoleW - Math.round((CANVAS_W - 953.5) * fit.s);
      const cy = Math.round(111 * fit.s);
      const bgW = 1170 * chainScale * fit.s;
      const bgH = 2532 * chainScale * fit.s;
      const bgX = -959 * chainScale * fit.s;
      const bgY = -113 * chainScale * fit.s;
      chainEl.style.left = cx + 'px';
      chainEl.style.top = cy + 'px';
      chainEl.style.width = cw + 'px';
      chainEl.style.height = ch + 'px';
      chainEl.style.backgroundSize = bgW + 'px ' + bgH + 'px';
      chainEl.style.backgroundPosition = bgX + 'px ' + bgY + 'px';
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
    const capPx = Math.max(4, Math.round(trackArt.capH * metrics.s));
    const peek = Math.max(2, Math.round(capPx * 0.62));
    const upTop = metrics.stackTop + metrics.stackH - metrics.barH - metrics.jarMax;
    const downBottom = metrics.stackTop + metrics.stackH;
    const top = upTop - peek;
    const height = Math.max(capPx * 2 + 4, downBottom + peek - top);
    const cap = Math.min(capPx, Math.floor((height - 4) / 2));
    function place(el, x, width) {
      el.style.left = Math.round(x) + 'px';
      el.style.top = Math.round(top) + 'px';
      el.style.width = Math.max(1, Math.round(width)) + 'px';
      el.style.height = Math.round(height) + 'px';
      const caps = el.querySelectorAll('.rail-track-cap');
      caps.forEach(function (capEl) { capEl.style.height = cap + 'px'; });
    }
    place(leftTrack, 47 * metrics.s, 62 * metrics.s);
    place(rightTrack, metrics.consoleW - (1170 - 1052) * metrics.s, 62 * metrics.s);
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
      paintBarSlice(el, srcXs[index], BAR_Y, srcWs[index], BAR_H, x, 0, widths[index], metrics.barH);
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
      placeCrop(gripEl, 508, 2196, 159, 46, gripX, barTop + metrics.gripInset, metrics.gripW, metrics.gripH);
    }
    const open = jarAmount >= 0.5;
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
  // this pass lifted a clean copy of the plastic out of it. The upgraded shell
  // paints neither — the bar comes from its own picture and the rails are left
  // as drawn — so the pass stays off. It is kept for a sheet that has them back.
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

  lockPortrait();
  document.addEventListener('pointerdown', lockPortrait);
  window.addEventListener('orientationchange', syncPortrait);
  syncPortrait();
  syncConsoleTheme();

  layout();
  window.addEventListener('resize', function () {
    layout();
    syncPortrait();
    syncConsoleTheme();
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', layout);
    window.visualViewport.addEventListener('scroll', layout);
  }

  window.DreamConsole = {
    layout: layout,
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
