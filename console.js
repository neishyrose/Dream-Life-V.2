/* v3 handheld shell.
   The painting is assets/console/shells/<colour>/shell.png, 1179×2556, drawn
   edge to edge on a 393×852 iPhone. Screen and socket holes are transparent.
   assets/console/shells/rects.json (same for every colour) places the header,
   the main opening, the jar band, the eight sockets and the slider travel.
   Screens sit in those rects, a couple of pixels proud, and the shell is
   painted over them so the bezel itself clips the corners. Nothing is
   stretched: one scale keeps the art's aspect, and a matching phone fills
   the viewport with no letterbox. */
(function () {
  const CANVAS_W = 1179;
  const CANVAS_H = 2556;
  const DRAG_THRESHOLD = 12;

  // Rects from shells/rects.json, in shell pixels. The alpha holes match them.
  const HEADER = { x: 162, y: 91, r: 1017, b: 410 };
  const MAIN = { x: 149, y: 868, r: 1028, b: 2376 };
  const TUCK = 3;
  // The closed stop is the foot of the opening and stays put. The jar row
  // keeps that foot, with a small margin under the circles. The open stop
  // sits above the row, leaving a clear gap between the slider and the jars.
  const SEAM_DOWN = MAIN.b;
  const JAR_BREATH = 24;
  const JAR_ROW = 200;
  const JAR_GAP = 80;
  const JAR_BAND_TOP = SEAM_DOWN - (JAR_ROW + JAR_BREATH);
  const SEAM_UP = JAR_BAND_TOP - JAR_GAP;
  // Finger travel that matches the on-screen travel on a 393-wide phone.
  const DRAG_TRAVEL = Math.round((SEAM_DOWN - SEAM_UP) * (393 / CANVAS_W));
  const BAR_H = 42;
  const HIT_H = 96;

  const SOCKETS = [
    { id: 'roomtab', slot: 1, x: 182, y: 523, r: 365, b: 624 },
    { id: 'dressuptab', slot: 2, x: 398, y: 523, r: 577, b: 624 },
    { id: 'collectiontab', slot: 3, x: 612, y: 525, r: 789, b: 624 },
    { id: 'weekly-streak-button', slot: 4, x: 822, y: 523, r: 1005, b: 624 },
    { id: 'tasktab', slot: 5, x: 180, y: 668, r: 365, b: 775 },
    { id: 'shoptab', slot: 6, x: 398, y: 668, r: 577, b: 775 },
    { id: 'decortab', slot: 7, x: 610, y: 666, r: 789, b: 775 },
    { id: 'profiletab', slot: 8, x: 822, y: 666, r: 1005, b: 775 },
  ];

  // Safe content, in shell pixels. The header opening starts under the
  // Dynamic Island; the chin below the main opening clears the home indicator.
  const SAFE = { top: 177, bottom: 2454 };
  const HOLE = { x: 1064, y: 44, r: 1124, b: 113 };

  const SHELLS = {
    lilac: { name: 'Lilac', bezel: '#2b2c46' },
    'soft-ice': { name: 'Soft Ice', bezel: '#222528' },
    'dusty-rose': { name: 'Dusty Rose', bezel: '#2e1f21' },
    'mint-cream': { name: 'Mint Cream', bezel: '#252b23' },
    buttercream: { name: 'Buttercream', bezel: '#32261e' },
  };
  const SHELL_COLOUR_KEY = 'dreamlife.shellColour';

  // The volume housing and its thumb share one 189×512 canvas, same as the
  // previous volume art. These are the slot and the thumb measured on it.
  const VOLUME_ART = { w: 189, h: 512, slotY: 65, slotH: 382, thumbY: 68, thumbH: 216 };
  // Left rail, top to bottom: sound icon, volume slider, mute icon.
  // The dark bezel beside the main screen is x 119–149. The slider is scaled
  // down uniformly so it stays on the plastic and does not meet that bezel.
  const RAIL_W = 90;
  const VOLUME_BOX = { x: 15, y: 1004, w: RAIL_W, h: Math.round(RAIL_W * 512 / 189) };
  const ICON = 78;
  const SOUND_BOX = {
    x: VOLUME_BOX.x + (VOLUME_BOX.w - ICON) / 2,
    y: VOLUME_BOX.y - ICON - 14,
    w: ICON,
    h: ICON,
  };
  const MUTE_BOX = {
    x: SOUND_BOX.x,
    y: VOLUME_BOX.y + VOLUME_BOX.h + 12,
    w: ICON,
    h: ICON,
  };
  // The right-rail slot sits level with the volume slider. Its bezel is
  // x 1028–1060, so the same uniform scale keeps the slot on the plastic.
  const COIN_W = RAIL_W;
  const COIN_H = Math.round(COIN_W * 512 / 203);
  const COIN_BOX = {
    x: 1074,
    y: VOLUME_BOX.y + (VOLUME_BOX.h - COIN_H) / 2,
    w: COIN_W,
    h: COIN_H,
  };
  // Chin between the speaker grilles: back, save, flower, gear.
  // Dropped below the dark bottom bezel (it ends at y 2407) and still above
  // the home indicator (y 2517).
  const NAV_SIZE = 86;
  const NAV_GAP = 12;
  const NAV_Y = 2422;
  // Grooves the divider travels in. The bar runs from one groove to the other.
  const GROOVE_W = 24;
  const GROOVE_TOP = SEAM_UP - 28;
  const GROOVE_BOTTOM = 2396;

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

  const shellArt = document.createElement('img');
  shellArt.id = 'console-shell-art';
  shellArt.alt = '';
  shellArt.draggable = false;
  shellArt.width = CANVAS_W;
  shellArt.height = CANVAS_H;
  shellRoot.appendChild(shellArt);

  // Dent floors sit behind the keys and under the shell. The shell holes match
  // each key's resting shape, so a squish shows this floor and stays inside.
  const buttonPlate = document.createElement('img');
  buttonPlate.id = 'console-button-plate';
  buttonPlate.alt = '';
  buttonPlate.draggable = false;
  buttonPlate.width = CANVAS_W;
  buttonPlate.height = CANVAS_H;
  consoleEl.appendChild(buttonPlate);

  function makeRail(side) {
    const el = document.createElement('div');
    el.className = 'rail-track rail-track-' + side;
    el.setAttribute('aria-hidden', 'true');
    consoleEl.appendChild(el);
    return el;
  }
  const leftTrack = makeRail('left');
  const rightTrack = makeRail('right');

  let shellId = 'lilac';

  function piece(file) {
    return 'assets/console/shells/' + shellId + '/pieces/' + file;
  }

  function savedShellColour() {
    try {
      if (typeof getGameSettings === 'function') {
        const id = getGameSettings().shellColour;
        if (SHELLS[id]) return id;
      }
    } catch (error) {}
    try {
      const id = localStorage.getItem(SHELL_COLOUR_KEY) || '';
      if (SHELLS[id]) return id;
    } catch (error) {}
    return 'lilac';
  }

  const controls = {
    coinSlot: null,
    flower: null,
    flowerArt: null,
    icons: {},
    volume: null,
    volumeThumb: null,
    flowerDown: false,
  };

  function placeBox(el, box) {
    if (!el) return;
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

  function consoleBackNow() {
    const el = document.getElementById('console-back');
    if (el) el.click();
    else if (typeof consoleBack === 'function') consoleBack();
  }

  function openFlowerPotPage() {
    if (typeof showScreen === 'function') showScreen('profile');
    if (typeof renderProfile === 'function') renderProfile();
  }

  function flowerSource() {
    return piece(controls.flowerDown ? 'flower-button-pressed.png' : 'flower-button.png');
  }

  function bindFlowerButton(button, art) {
    const press = () => {
      controls.flowerDown = true;
      const next = flowerSource();
      if (art.getAttribute('src') !== next) art.src = next;
    };
    const rest = () => {
      controls.flowerDown = false;
      const next = flowerSource();
      if (art.getAttribute('src') !== next) art.src = next;
    };
    button.addEventListener('pointerdown', (event) => {
      press();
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

  function makeIcon(id, file, label, onTap) {
    const button = document.createElement('button');
    button.id = id;
    button.type = 'button';
    button.className = 'console-icon';
    button.setAttribute('aria-label', label);
    const art = document.createElement('img');
    art.alt = '';
    art.draggable = false;
    art.src = piece(file);
    button.appendChild(art);
    button.addEventListener('click', (event) => {
      event.preventDefault();
      onTap();
    });
    consoleEl.appendChild(button);
    return button;
  }

  function makeNavIcon(id, file, label, onTap) {
    const button = document.createElement('button');
    button.id = id;
    button.type = 'button';
    button.className = 'console-icon console-nav-icon';
    button.setAttribute('aria-label', label);
    const art = document.createElement('img');
    art.alt = '';
    art.draggable = false;
    art.src = piece(file);
    button.appendChild(art);
    button.addEventListener('click', (event) => {
      event.preventDefault();
      onTap();
    });
    consoleEl.appendChild(button);
    return button;
  }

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

  function placeVolumeThumb() {
    const thumb = controls.volumeThumb;
    if (!thumb || !controls.volume) return;
    const height = controls.volume.clientHeight;
    if (height < 1) return;
    const amount = Math.max(0, Math.min(100, consoleVolume())) / 100;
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
    flowerArt.src = piece('flower-button.png');
    flower.appendChild(flowerArt);
    consoleEl.appendChild(flower);
    controls.flower = flower;
    controls.flowerArt = flowerArt;
    bindFlowerButton(flower, flowerArt);

    controls.icons.back = makeNavIcon('console-back-icon', 'nav-back.png', 'Go back', () => consoleBackNow());
    controls.icons.save = makeNavIcon('console-save-icon', 'nav-save.png', 'Save game', () => consoleSaveNow());
    controls.icons.settings = makeNavIcon('console-settings-icon', 'nav-gear.png', 'Settings', () => {
      const gear = document.getElementById('console-gear');
      if (gear) gear.click();
    });
    controls.icons.sound = makeIcon('console-volume-icon', 'sound-icon.png', 'Turn the volume up', () => {
      setConsoleVolume(Math.min(100, consoleVolume() + 20));
      placeVolumeThumb();
    });
    controls.icons.mute = makeIcon('console-mute-icon', 'mute-icon.png', 'Mute the console', () => {
      setConsoleVolume(0);
      placeVolumeThumb();
    });
  }

  function placeConsoleControls() {
    if (!controls.flower) return;
    placeBox(controls.coinSlot, COIN_BOX);
    placeBox(controls.volume, VOLUME_BOX);
    placeBox(controls.icons.sound, SOUND_BOX);
    placeBox(controls.icons.mute, MUTE_BOX);

    const rowW = NAV_SIZE * 4 + NAV_GAP * 3;
    const rowLeft = (CANVAS_W - rowW) / 2;
    [controls.icons.back, controls.icons.save, controls.flower, controls.icons.settings].forEach((el, index) => {
      placeBox(el, {
        x: rowLeft + index * (NAV_SIZE + NAV_GAP),
        y: NAV_Y,
        w: NAV_SIZE,
        h: NAV_SIZE,
      });
    });
    placeVolumeThumb();
  }

  function paintPiece(el, file) {
    if (!el) return;
    // style.css sets `* { background-image: none !important }`, so a piece has
    // to claim its picture the same way the older shell art did.
    el.style.setProperty('background-image', 'url("' + piece(file) + '")', 'important');
  }

  function applyShellTheme() {
    const theme = SHELLS[shellId] || SHELLS.lilac;
    shellArt.src = 'assets/console/shells/' + shellId + '/shell.png';
    buttonPlate.src = 'assets/console/shells/' + shellId + '/button-plate.png';
    consoleEl.style.setProperty('--shell-bezel', theme.bezel);
    consoleEl.dataset.shell = shellId;
    document.documentElement.dataset.shell = shellId;
    paintPiece(controls.volume, 'slider-track.png');
    paintPiece(controls.volumeThumb, 'slider-knob.png');
    paintPiece(controls.coinSlot, 'slot-track.png');
    if (controls.flowerArt) controls.flowerArt.src = flowerSource();
    const navFiles = { back: 'nav-back.png', settings: 'nav-gear.png', save: 'nav-save.png' };
    Object.keys(navFiles).forEach((key) => {
      const button = controls.icons[key];
      const img = button && button.querySelector('img');
      if (img) img.src = piece(navFiles[key]);
    });
    const soundImg = controls.icons.sound && controls.icons.sound.querySelector('img');
    const muteImg = controls.icons.mute && controls.icons.mute.querySelector('img');
    if (soundImg) soundImg.src = piece('sound-icon.png');
    if (muteImg) muteImg.src = piece('mute-icon.png');
    paintPiece(gripEl, 'grip.png');
    paintTrack(leftTrack, piece('track-left.png'));
    paintTrack(rightTrack, piece('track-right.png'));
  }

  function setShellColour(id) {
    if (!SHELLS[id] || id === shellId) {
      if (SHELLS[id]) applyShellTheme();
      return;
    }
    shellId = id;
    applyShellTheme();
  }

  buildConsoleControls();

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
  mountTheme(screenEl);
  mountTheme(trayEl);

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

  SOCKETS.forEach((key) => {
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
    consoleW: 393,
    consoleH: 852,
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
    // The layout viewport, never the visual one. iOS shrinks the visual
    // viewport when a keyboard opens; measuring that squashed the shell.
    const root = document.documentElement;
    const width = root.clientWidth || window.innerWidth;
    const height = root.clientHeight || window.innerHeight;
    return {
      w: Math.max(1, Math.round(width)),
      h: Math.max(1, Math.round(height)),
    };
  }

  function computeFit(vw, vh) {
    const scaleW = vw / CANVAS_W;
    const scaleH = vh / CANVAS_H;
    let scale = Math.min(scaleW, scaleH);
    let consoleW = Math.round(CANVAS_W * scale);
    let consoleH = Math.round(CANVAS_H * scale);
    // A hairline from rounding is not a letterbox. Snap when both axes are
    // already within a couple of pixels so a 393×852 iPhone meets the edges.
    if (vw - consoleW <= 2 && vh - consoleH <= 2) {
      consoleW = vw;
      consoleH = vh;
      scale = consoleW / CANVAS_W;
    }
    return {
      s: scale,
      consoleW: consoleW,
      consoleH: consoleH,
      left: Math.max(0, Math.round((vw - consoleW) / 2)),
      top: Math.max(0, Math.round((vh - consoleH) / 2)),
    };
  }

  function paintTrack(el, url) {
    if (!el || !url) return;
    el.style.borderImageSource = 'url("' + url + '")';
    el.style.borderImageSlice = '28 0 28 0 fill';
    el.style.borderImageRepeat = 'stretch';
  }

  function layout() {
    const view = viewportSize();
    const fit = computeFit(view.w, view.h);
    const s = fit.s;
    metrics.s = s;
    metrics.consoleW = fit.consoleW;
    metrics.consoleH = fit.consoleH;

    consoleEl.style.left = fit.left + 'px';
    consoleEl.style.top = fit.top + 'px';
    consoleEl.style.width = fit.consoleW + 'px';
    consoleEl.style.height = fit.consoleH + 'px';
    consoleEl.style.setProperty('--s', String(s));

    function box(el, x, y, w, h) {
      if (!el) return;
      el.style.left = Math.round(x * s) + 'px';
      el.style.top = Math.round(y * s) + 'px';
      el.style.width = Math.max(0, Math.round(w * s)) + 'px';
      el.style.height = Math.max(0, Math.round(h * s)) + 'px';
    }

    SOCKETS.forEach((key) => {
      const button = document.getElementById(key.id);
      if (!button) return;
      box(button, key.x - TUCK, key.y - TUCK, (key.r - key.x) + TUCK * 2, (key.b - key.y) + TUCK * 2);
      button.style.setProperty('--bw', Math.round((key.r - key.x) * s) + 'px');
    });

    box(headerSlot, HEADER.x - TUCK, HEADER.y - TUCK, (HEADER.r - HEADER.x) + TUCK * 2, (HEADER.b - HEADER.y) + TUCK * 2);
    const headerH = (HEADER.b - HEADER.y) * s;
    headerSlot.style.setProperty('--slot-h', headerH + 'px');
    // The island covers the top middle of this opening. The portrait and the
    // energy read sit in the clear bands either side of it.
    const islandOverlap = Math.max(0, SAFE.top - HEADER.y);
    headerSlot.style.setProperty('--island', (islandOverlap * s) + 'px');

    metrics.openLeft = MAIN.x;
    metrics.openTop = MAIN.y;
    metrics.openW = MAIN.r - MAIN.x;
    metrics.openH = MAIN.b - MAIN.y;

    if (chainEl) {
      // The chain art is still the 1170×2532 crop the charms are placed on.
      // Only the anchor moves, onto the hole in the new shell. The top ring
      // in that crop sits near canvas (1068, 125); the element's window
      // starts at canvas (959, 113) and is drawn at 1.051×.
      const chainScale = 1.051;
      const elementW = 200.7;
      const elementH = 864;
      const ringX = (1068 - 959) * chainScale;
      const ringY = (125 - 113) * chainScale;
      const holeX = (HOLE.x + HOLE.r) / 2;
      const holeY = (HOLE.y + HOLE.b) / 2;
      const cx = holeX - ringX;
      const cy = holeY - ringY;
      box(chainEl, cx, cy, elementW, elementH);
      chainEl.style.backgroundSize = (1170 * chainScale * s) + 'px ' + (2532 * chainScale * s) + 'px';
      chainEl.style.backgroundPosition = (-959 * chainScale * s) + 'px ' + (-113 * chainScale * s) + 'px';
    }

    consoleEl.dataset.consoleScale = s.toFixed(4);
    placeTracks();
    applySlider();
    placeConsoleControls();
    if (typeof resizeRoom === 'function') resizeRoom();
    if (typeof renderChainCharms === 'function') renderChainCharms();
  }

  function placeTracks() {
    const s = metrics.s;
    function place(el, x) {
      el.style.left = Math.round(x * s) + 'px';
      el.style.top = Math.round(GROOVE_TOP * s) + 'px';
      el.style.width = Math.max(1, Math.round(GROOVE_W * s)) + 'px';
      el.style.height = Math.max(1, Math.round((GROOVE_BOTTOM - GROOVE_TOP) * s)) + 'px';
      const cap = Math.max(3, Math.round(GROOVE_W * s));
      el.style.borderStyle = 'solid';
      el.style.borderWidth = cap + 'px 0';
      el.style.borderImageWidth = cap + 'px 0';
      el.style.boxSizing = 'border-box';
    }
    // The grooves sit just inside the screen hole, at the same width as
    // before, so they do not run onto the bezel.
    const trackInset = 6;
    place(leftTrack, MAIN.x + trackInset);
    place(rightTrack, MAIN.r - GROOVE_W - trackInset);
  }

  function applySlider() {
    const s = metrics.s;
    const lifted = Math.max(0, Math.min(1, jarAmount));
    const seam = SEAM_UP + (1 - lifted) * (SEAM_DOWN - SEAM_UP);
    // The screen fills down to the jars while the slider is still above them,
    // so the gap under the slider is part of the display. Once the slider
    // reaches the row, the screen follows it and the row closes up.
    const roomBottom = Math.max(seam, JAR_BAND_TOP);
    const jarTop = Math.max(seam, JAR_BAND_TOP);
    const docked = (MAIN.b - seam) < 8;
    if (screenEl) {
      const x = MAIN.x - TUCK;
      const y = MAIN.y - TUCK;
      const w = (MAIN.r - MAIN.x) + TUCK * 2;
      // Tuck under the top bezel always, and under the bottom bezel only once
      // the jar band has closed and this screen reaches the foot of the opening.
      const h = (roomBottom - MAIN.y) + TUCK + (docked ? TUCK : 0);
      screenEl.style.left = Math.round(x * s) + 'px';
      screenEl.style.top = Math.round(y * s) + 'px';
      screenEl.style.width = Math.max(0, Math.round(w * s)) + 'px';
      screenEl.style.height = Math.max(0, Math.round(h * s)) + 'px';
    }
    if (trayEl) {
      const jarH = Math.max(0, MAIN.b - jarTop);
      trayEl.style.left = Math.round((MAIN.x - TUCK) * s) + 'px';
      trayEl.style.top = Math.round(jarTop * s) + 'px';
      trayEl.style.width = Math.max(0, Math.round(((MAIN.r - MAIN.x) + TUCK * 2) * s)) + 'px';
      trayEl.style.height = Math.max(0, Math.round((jarH + TUCK) * s)) + 'px';
      trayEl.style.visibility = jarH < 8 ? 'hidden' : 'visible';
    }
    const hitTop = seam - HIT_H / 2 + gripJolt / Math.max(s, 0.0001);
    // The bar stays inside the screen hole, so both ends are on the display
    // and the bezel cannot cut them off.
    const barX = MAIN.x + 2;
    const barW = MAIN.r - MAIN.x - 4;
    if (sliderEl) {
      sliderEl.style.left = Math.round(barX * s) + 'px';
      sliderEl.style.top = Math.round(hitTop * s) + 'px';
      sliderEl.style.width = Math.max(0, Math.round(barW * s)) + 'px';
      sliderEl.style.height = Math.max(1, Math.round(HIT_H * s)) + 'px';
    }
    if (gripEl) {
      const gripW = 168;
      const gripH = Math.round(gripW * 39 / 153);
      const gripX = (MAIN.x + MAIN.r) / 2 - gripW / 2;
      gripEl.style.left = Math.round(gripX * s) + 'px';
      gripEl.style.top = Math.round((seam - gripH / 2 + gripJolt / Math.max(s, 0.0001)) * s) + 'px';
      gripEl.style.width = Math.max(1, Math.round(gripW * s)) + 'px';
      gripEl.style.height = Math.max(1, Math.round(gripH * s)) + 'px';
      gripEl.style.backgroundSize = '100% 100%';
      gripEl.style.backgroundRepeat = 'no-repeat';
    }
    const open = jarAmount >= 0.5;
    consoleEl.dataset.slider = open ? 'up' : 'down';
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
      el.style.imageRendering = source.style.imageRendering || '';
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

  // The furniture sheet and the toasts belong to the display, not the phone.
  // The screen clips them, so they cannot cover the shell or scroll the page.
  if (screenEl) {
    ['popupback', 'toasts'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el && el.parentElement !== screenEl) screenEl.appendChild(el);
    });
  }

  lockPortrait();
  document.addEventListener('pointerdown', lockPortrait);
  window.addEventListener('orientationchange', syncPortrait);
  syncPortrait();
  syncConsoleTheme();

  shellId = savedShellColour();
  if (typeof currentScreen === 'string' && currentScreen !== 'room') {
    jarAmount = 0;
    jarTarget = 0;
    lastScreen = currentScreen;
  }
  applyShellTheme();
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
    setShellColour: setShellColour,
    getShellColour: function () { return shellId; },
    shells: SHELLS,
    metrics: function () {
      return {
        s: metrics.s,
        consoleW: metrics.consoleW,
        consoleH: metrics.consoleH,
        jarAmount: jarAmount,
        jarTarget: jarTarget,
        shell: shellId,
      };
    },
  };
})();
