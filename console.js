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
  const GRIP_THROW = 26;
  const DRAG_THRESHOLD = 12;
  const DRAG_TRAVEL = 72;
  const JAR_DESIGN = 248;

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
  const gearEl = document.getElementById('console-gear');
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

  KEYS.forEach((key) => {
    const button = document.getElementById(key.id);
    if (!button) return;
    const face = button.querySelector('.console-key-face');
    if (face) face.style.setProperty('background-image', 'url("assets/console/button-' + key.slot + '.png")', 'important');
    bindPress(button);
  });
  if (gearEl) bindPress(gearEl);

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
    const vv = window.visualViewport;
    const width = vv && vv.width ? vv.width : window.innerWidth;
    const height = vv && vv.height ? vv.height : window.innerHeight;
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
    const scaleX = w / srcW;
    const scaleY = h / srcH;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.backgroundSize = (CANVAS_W * scaleX) + 'px ' + (CANVAS_H * scaleY) + 'px';
    el.style.backgroundPosition = (-srcX * scaleX) + 'px ' + (-srcY * scaleY) + 'px';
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

    const screenLeft = Math.round(160 * fit.s);
    const screenRight = fit.consoleW - Math.round((CANVAS_W - 1011) * fit.s);
    const screenTop = Math.round(900 * fit.s);
    const screenBottom = Math.round((2183 + fit.extraY) * fit.s);
    metrics.screen = {
      x: screenLeft,
      y: screenTop,
      w: Math.max(0, screenRight - screenLeft),
      h: Math.max(0, screenBottom - screenTop),
    };
    screenEl.style.left = metrics.screen.x + 'px';
    screenEl.style.top = metrics.screen.y + 'px';
    screenEl.style.width = metrics.screen.w + 'px';
    screenEl.style.height = metrics.screen.h + 'px';
    metrics.openTray = Math.min(
      Math.round(JAR_DESIGN * fit.s),
      Math.round(metrics.screen.h * 0.34)
    );

    const centerShift = fit.extraX / 2;
    metrics.gripW = Math.max(1, Math.round(159 * fit.s));
    metrics.gripH = Math.max(1, Math.round(46 * fit.s));
    metrics.gripX = Math.round((508 + centerShift) * fit.s);
    metrics.gripShownY = Math.round((2196 + fit.extraY) * fit.s);
    metrics.gripTravel = GRIP_THROW * fit.s;
    placeCrop(gripEl, 508, 2196, 159, 46, metrics.gripX, metrics.gripShownY, metrics.gripW, metrics.gripH);

    if (gearEl) {
      const gx = Math.round((510 + centerShift) * fit.s);
      const gy = Math.round((2283 + fit.extraY) * fit.s);
      const gw = Math.max(1, Math.round(148 * fit.s));
      const gh = Math.max(1, Math.round(147 * fit.s));
      gearEl.style.left = gx + 'px';
      gearEl.style.top = gy + 'px';
      gearEl.style.width = gw + 'px';
      gearEl.style.height = gh + 'px';
    }

    if (chainEl) {
      const cw = Math.max(1, Math.round(169 * fit.s));
      const ch = Math.max(1, Math.round(639 * fit.s));
      const cx = fit.consoleW - Math.round((CANVAS_W - 992) * fit.s);
      const cy = Math.round(111 * fit.s);
      placeCrop(chainEl, 992, 111, 169, 639, cx, cy, cw, ch);
    }

    consoleEl.dataset.consoleScale = fit.s.toFixed(4);
    consoleEl.dataset.extraX = String(Math.round(fit.extraX));
    consoleEl.dataset.extraY = String(Math.round(fit.extraY));
    applySlider();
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

  function applySlider() {
    const clamped = Math.max(0, Math.min(1.12, jarAmount));
    const tray = Math.max(0, Math.min(metrics.screen.h - 28, metrics.openTray * Math.max(0, clamped)));
    if (trayEl) trayEl.style.height = tray + 'px';
    if (gripEl) {
      const shown = Math.max(0, Math.min(1, jarAmount));
      const shift = (1 - shown) * metrics.gripTravel + gripJolt;
      gripEl.style.transform = 'translateY(' + shift.toFixed(2) + 'px)';
      const open = jarAmount >= 0.5;
      gripEl.setAttribute('aria-valuenow', open ? '1' : '0');
      gripEl.setAttribute('aria-valuetext', open ? 'Mood jars shown' : 'Mood jars hidden');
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

  function onScreenChanged() {
    const screen = (typeof currentScreen === 'string') ? currentScreen : 'room';
    // updateUI calls showScreen on the current tab every tick. Only a real
    // tab change should move the jars; a drag on Room stays where it was set.
    if (screen === lastScreen) return;
    lastScreen = screen;
    dragging = false;
    dragSnapped = false;
    const want = screen === 'room' ? 1 : 0;
    jarTarget = want;
    settleTo(want, true);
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

  if (gripEl) {
    gripEl.addEventListener('pointerdown', function (event) {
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
      gripEl.classList.add('is-down');
      try { gripEl.setPointerCapture(event.pointerId); } catch (error) {}
      try {
        if (window.GameAudio && typeof window.GameAudio.unlock === 'function') window.GameAudio.unlock();
      } catch (error) {}
      event.preventDefault();
    });
    gripEl.addEventListener('pointermove', function (event) {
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
      gripEl.classList.remove('is-down');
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
    gripEl.addEventListener('pointerup', endDrag);
    gripEl.addEventListener('pointercancel', endDrag);
    gripEl.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'End') {
        jarTarget = 0;
        settleTo(0, true);
        event.preventDefault();
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowRight' || event.key === 'Home') {
        jarTarget = 1;
        settleTo(1, true);
        event.preventDefault();
      }
    });
  }

  if (gearEl) {
    gearEl.addEventListener('click', function () {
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

  layout();
  window.addEventListener('resize', layout);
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
