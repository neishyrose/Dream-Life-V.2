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
  const CANVAS_W = 768;
  const CANVAS_H = 1376;
  const DRAG_THRESHOLD = 12;

  // The openings measured off the new shell art, in its own pixels: the header,
  // the eight sockets and the main opening are the clear cut-outs in it.
  const HEADER = { x: 154, y: 83, r: 613, b: 245 };
  const MAIN = { x: 154, y: 494, r: 613, b: 1193 };
  const TUCK = 3;
  // The mood jars are a band across the foot of the main opening. The divider
  // that used to pull them over the screen is gone, so the band is always there
  // and the screen fills the opening above it.
  const JAR_ROW = 130;
  const JAR_BAND_TOP = MAIN.b - JAR_ROW;

  // Two rows of four recesses in the keypad panel, measured off the reference
  // picture of the shell with its sockets painted green:
  // x 165, 280, 395 and 508, each 99 wide, rows 72 tall. The rows are lifted a
  // touch off that reading so each key sits in the middle of its moulded well
  // rather than low in it: the foot row by 11 units, the top row by 4.
  const SOCKETS = [
    { id: 'roomtab', slot: 1, x: 165, y: 296, r: 264, b: 368 },
    { id: 'dressuptab', slot: 2, x: 280, y: 296, r: 379, b: 368 },
    { id: 'collectiontab', slot: 3, x: 395, y: 296, r: 494, b: 368 },
    { id: 'weekly-streak-button', slot: 4, x: 508, y: 296, r: 607, b: 368 },
    { id: 'tasktab', slot: 5, x: 165, y: 376, r: 264, b: 448 },
    { id: 'shoptab', slot: 6, x: 280, y: 376, r: 379, b: 448 },
    { id: 'decortab', slot: 7, x: 395, y: 376, r: 494, b: 448 },
    { id: 'profiletab', slot: 8, x: 508, y: 376, r: 607, b: 448 },
  ];

  // Safe content, in shell pixels. The header opening starts under the
  // Dynamic Island; the chin below the main opening clears the home indicator.
  const SAFE = { top: 60, bottom: 1330 };
  const HOLE = { x: 636, y: 38, r: 684, b: 86 };
  // The phone itself inside the picture: the transparent margin around it is not
  // part of the view, so this is what the fit is measured on.
  const BODY = { x: 67, y: 30, r: 700, b: 1340 };

  // Header readings: the stats column's distance in from the right of the opening,
  // its width, and the coin badge's size and gap beside the portrait, all in the
  // console's own units. The column is wide enough for the coins box to hold the
  // whole "coins" label inside its yellow, with room for a longer count.
  const STATS_INSET = 46;
  const STATS_WIDTH = 280;
  const COIN_BADGE_SIZE = 70;
  const COIN_BADGE_GAP = 18;

  // The five shells. Each colour is one of the new shell pictures, with its own
  // bezel colour and the lit flower for the days the bloom is ready to collect.
  // The ids are the save keys, so they keep their names even though the shells
  // they stand for are the new colours.
  const SHELLS = {
    lilac: { name: 'Purple', bezel: '#2b2c46', art: 'console_shell_purple.png', litFlower: 'flower_button_lavender.png' },
    'soft-ice': { name: 'Blue', bezel: '#222528', art: 'console_shell_blue.png', litFlower: 'flower_button_ice_blue.png' },
    'dusty-rose': { name: 'Pink', bezel: '#2e1f21', art: 'console_shell_pink.png', litFlower: 'flower_button_pink.png' },
    'mint-cream': { name: 'Mint Green', bezel: '#252b23', art: 'console_shell_mint_green.png', litFlower: 'flower_button_green.png' },
    buttercream: { name: 'Peach', bezel: '#32261e', art: 'console_shell_peach.png', litFlower: 'flower_button_buttercream.png' },
  };
  const SHELL_COLOUR_KEY = 'dreamlife.shellColour';

  // The volume housing and its thumb share one 189×512 canvas, as they always
  // have. These are the slot and the thumb measured on it. The slider hangs
  // just under the top of the bottom screen, on the rail beside it.
  const VOLUME_ART = { w: 189, h: 512, slotY: 65, slotH: 382, thumbY: 68, thumbH: 216 };
  // The slider and the coin slot sit out towards the edges of the plastic, clear
  // of the screen's bezel. The sound icon goes over the top of the slider and
  // the mute icon under its foot, so the three read as one column. The volume
  // slider and the coin slot run one more unit out, flush with the phone's own
  // edge (BODY), so neither reaches past the plastic.
  const RAIL_W = 59;
  const RAIL_TOP = MAIN.y;
  const VOLUME_BOX = { x: 67, y: RAIL_TOP, w: RAIL_W, h: Math.round(RAIL_W * 512 / 189) };
  // The sound and mute icons are a little smaller than they were, and centred on
  // the slider's own middle rather than on its left, so the column still reads
  // as one piece.
  const ICON = 38;
  const ICON_GAP = 6;
  const ICON_X = Math.round(VOLUME_BOX.x + (RAIL_W - ICON) / 2);
  const SOUND_BOX = { x: ICON_X, y: RAIL_TOP - ICON - ICON_GAP, w: ICON, h: ICON };
  const MUTE_BOX = { x: ICON_X, y: RAIL_TOP + VOLUME_BOX.h + ICON_GAP, w: ICON, h: ICON };
  const COIN_W = RAIL_W;
  const COIN_H = Math.round(COIN_W * 512 / 203);
  const COIN_BOX = {
    x: 641,
    y: RAIL_TOP,
    w: COIN_W,
    h: COIN_H,
  };

  // The coin run into that slot. The frames are 559 x 1001 with the coin spinning
  // in their middle-right, and game.js keeps only a 148 x 300 window of each one
  // (its MULTIPLIER_COIN_WINDOW) with the white it is painted on cleared away.
  // ax and ay are the middle of the coin in the last frames, within that window.
  // The dark slit in the slot art is x 80–114 and y 89–418 of its 203 x 512, and
  // that opening is what the coin lines up with: in its last frames the coin is a
  // sliver that sits inside the slit, right where it disappears.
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
  // The chin below the main opening holds the four round keys — back, save, the
  // flower and settings — a lot larger than they were and centred between the
  // foot of the display and the bottom edge of the shell.
  const CHIN = { top: MAIN.b, bottom: 1330 };
  // The four keys at the foot of the shell. The flower keeps the place it had,
  // and the other three tighten in around it: back and save to its left, the
  // settings key to its right, each a smaller step apart than before.
  const NAV_SIZE = 72;
  const NAV_GAP = 10;
  const NAV_FLOWER_CENTRE = 436;

  const shellRoot = document.getElementById('console-shell');
  const consoleEl = document.getElementById('console');
  const screenEl = document.getElementById('console-screen');
  const trayEl = document.getElementById('console-jar-tray');
  const headerSlot = document.getElementById('console-header-slot');
  const gearEl = document.getElementById('console-gear');
  const backEl = document.getElementById('console-back');
  const saveEl = document.getElementById('console-save');
  const chainEl = document.getElementById('console-keychain');
  const chainTopEl = document.getElementById('console-keychain-top');
  const coinRunFrame = document.getElementById('multiplier-coin-play-frame');
  if (!shellRoot || !consoleEl) return;

  const shellArt = document.createElement('img');
  shellArt.id = 'console-shell-art';
  shellArt.alt = '';
  shellArt.draggable = false;
  shellArt.width = CANVAS_W;
  shellArt.height = CANVAS_H;
  shellRoot.appendChild(shellArt);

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

  // The thumb's picture is drawn over the housing at the same size and moved
  // down the slot by its top, so the slider reads as one piece.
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
    // The slot on the right of the shell is the way to the multiplier coins: a
    // tap asks whether to spend one for the day.
    const coinSlot = document.createElement('button');
    coinSlot.type = 'button';
    coinSlot.className = 'console-coin-slot';
    coinSlot.setAttribute('aria-label', 'Multiplier coins');
    coinSlot.addEventListener('click', () => {
      if (typeof window.openMultiplierCoinPrompt === 'function') window.openMultiplierCoinPrompt();
    });
    consoleEl.appendChild(coinSlot);
    controls.coinSlot = coinSlot;

    // The volume slider is the housing with its dark slot, and the ridged thumb
    // laid over it. Dragging it up and down sets the console's volume.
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

    let dragging = false;
    const dragTo = (event) => {
      const rect = volume.getBoundingClientRect();
      const ratio = rect.height > 1 ? (event.clientY - rect.top) / rect.height : 1;
      setConsoleVolume((1 - Math.max(0, Math.min(1, ratio))) * 100);
      placeVolumeThumb();
    };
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

  // The header's readings. The stats column is pinned a fixed distance in from the
  // right of the opening and the multiplier coin sits beside the portrait with a
  // gap, both in the console's own units. They are placed here rather than in the
  // stylesheet because the browser build styles the same elements, and its rules
  // hold the column against the very edge, where the coins box was cut off.
  function placeHeaderReadings(s) {
    const stats = document.querySelector('#console #topbar .energybox');
    if (stats) {
      stats.style.position = 'absolute';
      stats.style.top = '50%';
      stats.style.bottom = 'auto';
      stats.style.transform = 'translateY(-50%)';
      stats.style.margin = '0';
      stats.style.right = Math.round(STATS_INSET * s) + 'px';
      stats.style.width = Math.round(STATS_WIDTH * s) + 'px';
    }
    // The coins box fills the column, border and padding included, so its right
    // edge cannot go past the column and be cut by the opening.
    const wallet = document.querySelector('#console #topbar .walletbox');
    if (wallet) {
      wallet.style.display = 'block';
      wallet.style.boxSizing = 'border-box';
      wallet.style.width = '100%';
    }
    const badge = document.getElementById('multiplier-coin-badge');
    if (badge) {
      const size = Math.round(COIN_BADGE_SIZE * s);
      badge.style.top = '50%';
      badge.style.bottom = 'auto';
      // The portrait fills the .who box, so 100% is its right-hand frame.
      badge.style.left = 'calc(100% + ' + Math.round(COIN_BADGE_GAP * s) + 'px)';
      badge.style.right = 'auto';
      badge.style.transform = 'translateY(-50%)';
      badge.style.width = size + 'px';
      badge.style.height = size + 'px';
    }
  }

  function placeConsoleControls() {
    if (!controls.flower) return;
    placeBox(controls.coinSlot, COIN_BOX);
    // The coin run's frames are lined up on the slot, so they follow its box.
    placeBox(coinRunFrame, COIN_RUN_BOX);
    placeBox(controls.volume, VOLUME_BOX);
    placeBox(controls.icons.sound, SOUND_BOX);
    placeBox(controls.icons.mute, MUTE_BOX);

    // The four keys are laid out around the flower's own centre, which stays
    // where it has always been.
    const step = NAV_SIZE + NAV_GAP;
    const rowMiddle = NAV_FLOWER_CENTRE - step / 2;
    [controls.icons.back, controls.icons.save, controls.flower, controls.icons.settings].forEach((el, index) => {
      placeBox(el, {
        x: rowMiddle + (index - 1.5) * step - NAV_SIZE / 2,
        y: CHIN.top + Math.round((CHIN.bottom - CHIN.top - NAV_SIZE) / 2) - 8,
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
    // The new shell pictures are one canvas of 768 x 1376, the size the openings
    // above are measured against.
    shellArt.src = 'assets/console/' + theme.art;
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
    // The shell picture carries a transparent margin around the phone, so the fit
    // is measured on the body itself and the body, not the canvas, meets the
    // view.
    const bodyW = BODY.r - BODY.x;
    const bodyH = BODY.b - BODY.y;
    let scale = Math.min(vw / bodyW, vh / bodyH);
    const consoleW = Math.round(CANVAS_W * scale);
    const consoleH = Math.round(CANVAS_H * scale);
    // The body, not the picture, is what is centred, so the transparent margin
    // around it hangs off the edge of the view instead of pushing the phone to
    // one side.
    return {
      s: scale,
      consoleW: consoleW,
      consoleH: consoleH,
      left: Math.round((vw - bodyW * scale) / 2 - BODY.x * scale),
      top: Math.round((vh - bodyH * scale) / 2 - BODY.y * scale),
    };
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
      // Each key sits inside its own socket, a couple of pixels in from the rim,
      // so it reads as a button set into the well rather than covering it.
      box(button, key.x + 2, key.y + 2, (key.r - key.x) - 4, (key.b - key.y) - 4);
      button.style.setProperty('--bw', Math.round((key.r - key.x) * s) + 'px');
    });

    box(headerSlot, HEADER.x - TUCK, HEADER.y - TUCK, (HEADER.r - HEADER.x) + TUCK * 2, (HEADER.b - HEADER.y) + TUCK * 2);
    const headerH = (HEADER.b - HEADER.y) * s;
    headerSlot.style.setProperty('--slot-h', headerH + 'px');
    // The island covers the top middle of this opening. The portrait and the
    // energy read sit in the clear bands either side of it.
    const islandOverlap = Math.max(0, SAFE.top - HEADER.y);
    headerSlot.style.setProperty('--island', (islandOverlap * s) + 'px');
    placeHeaderReadings(s);

    metrics.openLeft = MAIN.x;
    metrics.openTop = MAIN.y;
    metrics.openW = MAIN.r - MAIN.x;
    metrics.openH = MAIN.b - MAIN.y;

    if (chainEl) {
      // The chain art is a 1170×2532 crop drawn for the old 1179-wide canvas, so
      // all of its measurements are taken across to the new shell by one ratio.
      // The element's window starts at crop (959, 113) and is drawn at 1.051×;
      // the top ring sits near crop (1068, 125) and hooks onto the hole.
      const k = CANVAS_W / 1179;
      const chainScale = 1.051 * k;
      // The window is the crop at the scale the picture is drawn at, so the last
      // beads on its right and its foot are not shaved off by their own box.
      const elementW = 200.7 * chainScale;
      const elementH = 864 * chainScale;
      const ringX = (1068 - 959) * chainScale;
      const ringY = (125 - 113) * chainScale;
      // The chain's widest row reaches 184 canvas pixels in from the crop's left.
      const chainWide = 184 * chainScale;
      const holeX = (HOLE.x + HOLE.r) / 2;
      // Its top end hangs from the bottom of the hole in the shell's top right,
      // level with the hole's middle, so the beads run down from that edge.
      const holeY = HOLE.b - 4;
      // The chain hangs off the phone's own side, so the box stops where the body
      // does: the beads then run up to the edge of the screen rather than being
      // sliced by it.
      const cx = Math.min(holeX - ringX, BODY.r - chainWide);
      const cy = holeY - ringY;
      // The picture lives in its own clipped layer inside the chain's box: only
      // the picture is cut to the crop, so a charm hanging past the box stays
      // whole.
      const chainArt = chainEl.querySelector('.console-keychain-tap');
      box(chainEl, cx, cy, elementW, elementH);
      // The chain swings from its own top ring, not from a share of its box, so
      // the ring stays hooked on the hole whenever the box changes size.
      chainEl.style.transformOrigin = ((ringX / elementW) * 100).toFixed(2) + '% 0';
      if (chainArt) {
        chainArt.style.backgroundSize = (1170 * chainScale * s) + 'px ' + (2532 * chainScale * s) + 'px';
        chainArt.style.backgroundPosition = (-959 * chainScale * s) + 'px ' + (-113 * chainScale * s) + 'px';
      }
      if (chainTopEl) {
        // The metal balls are painted on the chain's own 1170×2532 canvas, so
        // that layer is drawn at the chain picture's exact size and offset: the
        // balls then sit on the links they belong to instead of a few pixels off
        // them. Both use the same scale the picture's background does.
        chainTopEl.style.left = Math.round(-959 * chainScale * s) + 'px';
        chainTopEl.style.top = Math.round(-113 * chainScale * s) + 'px';
        chainTopEl.style.width = Math.round(1170 * chainScale * s) + 'px';
        chainTopEl.style.height = Math.round(2532 * chainScale * s) + 'px';
      }
    }

    consoleEl.dataset.consoleScale = s.toFixed(4);
    placeScreens();
    placeConsoleControls();
    alignConsoleTheme();
    if (typeof resizeRoom === 'function') resizeRoom();
    if (typeof renderChainCharms === 'function') renderChainCharms();
  }

  // Which screen game.js has open. Before the game is running (the sign up
  // screens) the room is what the console shows, and the read is guarded so the
  // page can never stop on the binding while it is still loading.
  function activeScreen() {
    try {
      return typeof currentScreen === 'string' ? currentScreen : 'room';
    } catch (error) {
      return 'room';
    }
  }

  // The two screens, fixed in the shell. The room fills the main opening down to
  // the mood jars, and the jars fill the band under it. Every other tab is not a
  // room: the jars are put away and that tab takes the whole opening instead.
  // The divider that pulled the band over the room is gone, so neither moves.
  function placeScreens() {
    const s = metrics.s;
    const onRoom = activeScreen() === 'room';
    const bottom = onRoom ? JAR_BAND_TOP : MAIN.b;
    if (screenEl) {
      const x = MAIN.x - TUCK;
      const y = MAIN.y - TUCK;
      const w = (MAIN.r - MAIN.x) + TUCK * 2;
      const h = (bottom - MAIN.y) + TUCK * 2;
      screenEl.style.left = Math.round(x * s) + 'px';
      screenEl.style.top = Math.round(y * s) + 'px';
      screenEl.style.width = Math.max(0, Math.round(w * s)) + 'px';
      screenEl.style.height = Math.max(0, Math.round(h * s)) + 'px';
    }
    if (trayEl) {
      trayEl.style.left = Math.round((MAIN.x - TUCK) * s) + 'px';
      trayEl.style.top = Math.round((JAR_BAND_TOP - TUCK) * s) + 'px';
      trayEl.style.width = Math.max(0, Math.round(((MAIN.r - MAIN.x) + TUCK * 2) * s)) + 'px';
      trayEl.style.height = Math.max(0, Math.round((JAR_ROW + TUCK * 2) * s)) + 'px';
      // The jars belong to the room, so any other tab puts them away.
      trayEl.style.visibility = onRoom ? '' : 'hidden';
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

  if (gearEl) {
    gearEl.addEventListener('click', function () {
      if (typeof window.openGameSettings === 'function') return;
      const settingsButton = document.getElementById('settings-button');
      if (settingsButton) settingsButton.click();
    });
  }

  const roomKey = document.getElementById('roomtab');
  if (roomKey) {
    roomKey.addEventListener('click', function () {
      // The room key still opens the room from anywhere; the divider that used to
      // let it out is gone with the slider.
      if (typeof showScreen === 'function' && (typeof currentScreen !== 'string' || currentScreen !== 'room')) {
        showScreen('room');
      }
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
    // A screen change can bring the mood-jar band back or put it away, so the
    // console's screens are measured again and the theme sheet follows the
    // opening they leave.
    const wrapped = function (screen) {
      gameShowScreen(screen);
      placeScreens();
      alignConsoleTheme();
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
    // Moving to another tab changes what the lower screen holds (the mood jars
    // stay with the room), so the screens are fitted again straight away rather
    // than waiting for the next layout pass.
    refreshScreens: placeScreens,
    // The daily bloom is ready: light the flower button in the shell's own colour.
    setFlowerReady: setFlowerReady,
    getShellColour: function () { return shellId; },
    shells: SHELLS,
    metrics: function () {
      return {
        s: metrics.s,
        consoleW: metrics.consoleW,
        consoleH: metrics.consoleH,
        shell: shellId,
      };
    },
  };
})();
