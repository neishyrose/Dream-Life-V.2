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
  // How far above the jar row the divider rests when the tray is open. Small, so
  // the bar sits down on the row instead of floating high over the display.
  const JAR_GAP = 28;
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

  // Each colour has a pack of its own: the plate the eight keys sit in, and the
  // lit flower for the days the bloom is ready to collect. The pack names do not
  // always match the shell names — the lilac shell's pack is the lavender one.
  const SHELLS = {
    lilac: { name: 'Lilac', bezel: '#2b2c46', plate: 'console_purple.png', litFlower: 'flower_button_lavender.png' },
    'soft-ice': { name: 'Soft Ice', bezel: '#222528', plate: 'console_ice_blue.png', litFlower: 'flower_button_ice_blue.png' },
    'dusty-rose': { name: 'Dusty Rose', bezel: '#2e1f21', plate: 'console_pink.png', litFlower: 'flower_button_pink.png' },
    'mint-cream': { name: 'Mint Cream', bezel: '#252b23', plate: 'console_green.png', litFlower: 'flower_button_green.png' },
    buttercream: { name: 'Buttercream', bezel: '#32261e', plate: 'console_buttercream.png', litFlower: 'flower_button_buttercream.png' },
  };
  const SHELL_COLOUR_KEY = 'dreamlife.shellColour';

  // The key plate is one picture per colour, 900 x 337, with the eight wells at
  // x 42–850 and y 55–291 of it. Those are measured against the sockets in shell
  // pixels, so the plate is scaled to land its wells exactly under the keys.
  const PLATE_ART = { w: 900, h: 337, wx0: 42, wx1: 850, wy0: 55, wy1: 291 };
  const PLATE_SOCKETS = { x0: 182, x1: 1005, y0: 523, y1: 775 };
  const PLATE_BOX = (function () {
    const sx = (PLATE_SOCKETS.x1 - PLATE_SOCKETS.x0) / (PLATE_ART.wx1 - PLATE_ART.wx0);
    const sy = (PLATE_SOCKETS.y1 - PLATE_SOCKETS.y0) / (PLATE_ART.wy1 - PLATE_ART.wy0);
    return {
      x: PLATE_SOCKETS.x0 - PLATE_ART.wx0 * sx,
      y: PLATE_SOCKETS.y0 - PLATE_ART.wy0 * sy,
      w: PLATE_ART.w * sx,
      h: PLATE_ART.h * sy,
    };
  })();

  // The volume housing and its thumb share one 189×512 canvas, same as the
  // previous volume art. These are the slot and the thumb measured on it.
  const VOLUME_ART = { w: 189, h: 512, slotY: 65, slotH: 382, thumbY: 68, thumbH: 216 };
  // Left rail, top to bottom: sound icon, volume slider, mute icon.
  // The dark bezel beside the main screen is x 119–149 and the pink rail runs out
  // to x 2, so the slider sits out towards the edge of the plastic, well clear of
  // the bezel, with the icons smaller than the slider's own width.
  const RAIL_W = 90;
  const VOLUME_BOX = { x: 7, y: 1004, w: RAIL_W, h: Math.round(RAIL_W * 512 / 189) };
  const ICON = 64;
  const ICON_GAP = 12;
  const SOUND_BOX = {
    x: VOLUME_BOX.x + (VOLUME_BOX.w - ICON) / 2,
    y: VOLUME_BOX.y - ICON - ICON_GAP,
    w: ICON,
    h: ICON,
  };
  const MUTE_BOX = {
    x: SOUND_BOX.x,
    y: VOLUME_BOX.y + VOLUME_BOX.h + ICON_GAP,
    w: ICON,
    h: ICON,
  };
  // The right-rail slot sits level with the volume slider, out towards the right
  // edge of the plastic for the same reason.
  const COIN_W = RAIL_W;
  const COIN_H = Math.round(COIN_W * 512 / 203);
  const COIN_BOX = {
    x: 1080,
    y: VOLUME_BOX.y + (VOLUME_BOX.h - COIN_H) / 2,
    w: COIN_W,
    h: COIN_H,
  };
  // The coin run into that slot. The frames are 559 x 1001 with the coin spinning
  // in their middle-right, and game.js keeps only a 148 x 300 window of each one
  // (its MULTIPLIER_COIN_WINDOW) with the white it is painted on cleared away.
  // ax and ay are the middle of the coin in the last frames, within that window.
  // The dark slit in the slot art is x 80–114 and y 89–418 of its 203 x 512, and
  // that opening is what the coin lines up with: in its last frames the coin is a
  // sliver that sits inside the slit, right where it disappears. The window is
  // drawn at the size the frames were painted for, so the coin is a little wider
  // than the opening and spins down into it.
  const COIN_SLIT = {
    x: COIN_BOX.x + (80 + 114) / 2 * (COIN_BOX.w / 203),
    y: COIN_BOX.y + (89 + 418) / 2 * (COIN_BOX.h / 512),
  };
  const COIN_RUN_ART = { cropW: 148, cropH: 300, ax: 41, ay: 196.5 };
  const COIN_RUN_SCALE = 1.4;
  const COIN_RUN_BOX = {
    x: COIN_SLIT.x - COIN_RUN_ART.ax * COIN_RUN_SCALE,
    y: COIN_SLIT.y - COIN_RUN_ART.ay * COIN_RUN_SCALE,
    w: COIN_RUN_ART.cropW * COIN_RUN_SCALE,
    h: COIN_RUN_ART.cropH * COIN_RUN_SCALE,
  };
  // Chin between the speaker grilles: back, save, flower, gear. The shell's
  // plastic starts to darken into its bottom shadow at about y 2528, so the row
  // is set to finish just above that and sit on the shadow's edge.
  const NAV_SIZE = 96;
  const NAV_GAP = 12;
  const NAV_Y = 2426;
  // Grooves the divider travels in. The dark bezel either side of the display is
  // x 119–148 and 1028–1059, and the pink rail runs out to x 2 and 1175. The
  // grooves sit on that rail, clear of the bezel, so the divider's ends land on
  // the plastic rather than on the frame.
  const GROOVE_W = 24;
  const GROOVE_TOP = SEAM_UP - 28;
  const GROOVE_BOTTOM = 2396;
  const GROOVE_LEFT_X = 119 - GROOVE_W - 7;
  const GROOVE_RIGHT_X = 1060 + 7;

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
  const coinRunFrame = document.getElementById('multiplier-coin-play-frame');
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

  // The flower button has three faces: pressed, plain, and the lit one for a
  // bloom that is ready to collect.
  let flowerReady = false;

  function flowerSource() {
    if (controls.flowerDown) return piece('flower-button-pressed.png');
    if (flowerReady) {
      const lit = litFlowerUrl((SHELLS[shellId] || SHELLS.lilac).litFlower);
      if (lit) return lit;
    }
    return piece('flower-button.png');
  }

  function setFlowerReady(ready) {
    const next = !!ready;
    if (next === flowerReady) return;
    flowerReady = next;
    if (controls.flowerArt) {
      const src = flowerSource();
      if (controls.flowerArt.getAttribute('src') !== src) controls.flowerArt.src = src;
    }
  }

  // The lit flower art was painted on white, so the white is taken out before it
  // is drawn: a flood from the edges clears the background and the rim it stops
  // at is faded, while the glow inside the petals stays solid. The finished
  // picture is kept, since the button is small and the art is not.
  const litFlowerCache = new Map();
  const LIT_FLOWER_SIZE = 384;

  function litFlowerUrl(file) {
    if (!file) return '';
    const cached = litFlowerCache.get(file);
    if (cached) return cached;
    if (cached === null) return '';
    litFlowerCache.set(file, null);
    const image = new Image();
    image.onload = () => {
      const url = clearWhiteFlower(image);
      if (url) {
        litFlowerCache.set(file, url);
        if (controls.flowerArt) {
          const src = flowerSource();
          if (controls.flowerArt.getAttribute('src') !== src) controls.flowerArt.src = src;
        }
      } else {
        litFlowerCache.delete(file);
      }
    };
    image.onerror = () => litFlowerCache.delete(file);
    image.src = 'assets/console/' + file;
    return '';
  }

  function clearWhiteFlower(image) {
    try {
      const size = LIT_FLOWER_SIZE;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.drawImage(image, 0, 0, size, size);
      const frame = g.getImageData(0, 0, size, size);
      const px = frame.data;
      const clear = new Uint8Array(size * size);
      const stack = [];
      for (let x = 0; x < size; x++) { stack.push(x, (size - 1) * size + x); }
      for (let y = 0; y < size; y++) { stack.push(y * size, y * size + size - 1); }
      while (stack.length) {
        const p = stack.pop();
        if (clear[p]) continue;
        const i = p * 4;
        if (px[i] < 232 || px[i + 1] < 232 || px[i + 2] < 232) continue;
        clear[p] = 1;
        px[i + 3] = 0;
        const x = p % size;
        if (x > 0) stack.push(p - 1);
        if (x < size - 1) stack.push(p + 1);
        if (p >= size) stack.push(p - size);
        if (p < size * (size - 1)) stack.push(p + size);
      }
      // One pixel of white is left where the flood stopped. Fading just those
      // pixels, and only from the edge inwards, leaves no pale ring on the
      // plastic and does not touch the bright glow in the middle of the flower.
      for (let p = 0; p < size * size; p++) {
        if (clear[p]) continue;
        const x = p % size;
        const edge = (x > 0 && clear[p - 1]) || (x < size - 1 && clear[p + 1]) ||
          (p >= size && clear[p - size]) || (p < size * (size - 1) && clear[p + size]);
        if (!edge) continue;
        const i = p * 4;
        const light = Math.min(px[i], px[i + 1], px[i + 2]);
        if (light > 214) px[i + 3] = Math.round(px[i + 3] * (255 - light) / 41);
      }
      g.putImageData(frame, 0, 0);
      return canvas.toDataURL('image/png');
    } catch (error) {
      return '';
    }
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
    // The slot in the right rail is the way to the multiplier coins: a tap asks
    // whether to spend one for the day.
    const coinSlot = document.createElement('button');
    coinSlot.type = 'button';
    coinSlot.className = 'console-coin-slot';
    coinSlot.setAttribute('aria-label', 'Multiplier coins');
    coinSlot.addEventListener('click', () => {
      if (typeof window.openMultiplierCoinPrompt === 'function') window.openMultiplierCoinPrompt();
    });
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
    // The coin run's frames are lined up on the slot, so they follow its box.
    placeBox(coinRunFrame, COIN_RUN_BOX);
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
    // The plate behind the eight keys, in that colour's own pack.
    buttonPlate.src = 'assets/console/shells/' + (theme.plate || 'console_pink.png');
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
    // The key plate sits under the eight keys, with its wells lined up on them.
    placeBox(buttonPlate, PLATE_BOX);
    placeTracks();
    applySlider();
    placeConsoleControls();
    alignConsoleTheme();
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
    // The grooves run down the bezel strips beside the display, outside the
    // screen hole, so they are never over the picture.
    place(leftTrack, GROOVE_LEFT_X);
    place(rightTrack, GROOVE_RIGHT_X);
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
    // The bar runs from one groove to the other, so both of its ends sit in the
    // bezel strips and the divider is as wide as the display between them. It is
    // drawn in CSS at the element's width, so widening it stretches nothing.
    const barX = GROOVE_LEFT_X;
    const barW = (GROOVE_RIGHT_X + GROOVE_W) - GROOVE_LEFT_X;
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
    // The panels change size as the divider moves, so the wallpaper is lined up
    // with them again each time.
    alignConsoleTheme();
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
    alignConsoleTheme();
  }

  // The wallpaper repeats behind the header, the room and the jar tray, which are
  // three separate panels. Each sheet is shifted by its panel's place in the
  // console, so one tile grid runs through all of them and the pattern is not cut
  // where the room screen meets the tray behind the jars.
  function alignConsoleTheme() {
    const sheets = document.querySelectorAll('.console-theme-sheet');
    if (!sheets.length || !consoleEl) return;
    const base = consoleEl.getBoundingClientRect();
    sheets.forEach(function (el) {
      const panel = el.parentElement;
      if (!panel) return;
      const box = panel.getBoundingClientRect();
      const next = (-Math.round(box.left - base.left)) + 'px ' + (-Math.round(box.top - base.top)) + 'px';
      if (el.style.backgroundPosition !== next) el.style.backgroundPosition = next;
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
    // The daily bloom is ready: light the flower button in the shell's own colour.
    setFlowerReady: setFlowerReady,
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
