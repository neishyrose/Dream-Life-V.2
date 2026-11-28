/* The diary: a four-dial lock on its cover, and a page for every day. The first
   visit picks a passcode, and after that the dials have to match it.

   The lock picture is 512 x 287 with four windows in it, measured off the art:
   x 24.0%, 37.5%, 51.9% and 65.4% (each 10.7% wide), running from y 23.7% to
   77% of the picture. A digit picture is a 234 x 343 canvas with the figure
   about 186 wide, so each window draws the digit a little wider than itself and
   the figure fills the window. */
(() => {
  'use strict';

  const DIGIT_COUNT = 10;
  const DIGIT_SRC = (n) => 'assets/Diary/digit_' + n + '-Photoroom.png';
  // The half-dial pictures are cut on the lock's own canvas — 1040 x 583 for the
  // 512 x 287 lock — with each drum already painted in its window, so one is
  // dropped over the whole lock and lines up without any measuring.
  const DIALS = [
    { left: 24.0, half: 'assets/Diary/dial_1_buttercream_half_rotated-Photoroom.png' },
    { left: 37.5, half: 'assets/Diary/dial_2_mint_half_rotated-Photoroom.png' },
    { left: 51.9, half: 'assets/Diary/dial_3_ice_blue_half_rotated-Photoroom.png' },
    { left: 65.4, half: 'assets/Diary/dial_4_buttercream_half_rotated-Photoroom.png' },
  ];
  const DIAL_WIDTH = 10.7;
  const DIAL_PAD = 0.9;
  // An arrow turns its dial one step per press; holding it down does not run
  // through the numbers.
  const FIGURE_WIDTH = 186;
  // The number sits well inside the drum rather than filling it edge to edge.
  const FIGURE_FILL = 0.55;
  const FIGURE_CANVAS = { w: 234, h: 343 };

  const digitImages = [];
  const dialCells = [];
  const el = {};
  let unlocked = false;
  let mode = 'set';
  let values = [0, 0, 0, 0];

  const gameState = () => (typeof S === 'undefined' ? null : S);

  // Everything the diary owns hangs off the save, so it is written with the rest
  // of the game. Missing or half-written pieces are put back into shape here.
  function diaryState() {
    const game = gameState();
    if (!game) return null;
    if (!game.diary || typeof game.diary !== 'object' || Array.isArray(game.diary)) {
      game.diary = { code: '', entries: {} };
    }
    const diary = game.diary;
    diary.code = typeof diary.code === 'string' ? diary.code.replace(/\D/g, '').slice(0, 4) : '';
    if (!diary.entries || typeof diary.entries !== 'object' || Array.isArray(diary.entries)) {
      diary.entries = {};
    }
    return diary;
  }

  function dayKey(date = new Date()) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0')
      + '-' + String(date.getDate()).padStart(2, '0');
  }

  function prettyDate(key) {
    const parts = String(key || '').split('-').map(Number);
    const date = new Date(parts[0] || 1970, (parts[1] || 1) - 1, parts[2] || 1);
    if (Number.isNaN(date.getTime())) return String(key || '');
    return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function sound(id) {
    if (window.GameAudio && typeof GameAudio.play === 'function') GameAudio.play(id);
  }

  function isOpen() {
    const screen = document.getElementById('diaryscreen');
    return !!screen && !screen.classList.contains('hidden');
  }

  /* ---------- the lock ---------- */

  function buildDials() {
    if (!el.art || el.art.dataset.built) return;
    el.art.dataset.built = '1';
    DIALS.forEach((dial, index) => {
      const cellWidth = DIAL_WIDTH + DIAL_PAD * 2;
      const cell = document.createElement('div');
      cell.className = 'diary-dial';
      cell.style.left = (dial.left - DIAL_PAD) + '%';
      cell.style.width = cellWidth + '%';

      const windowBox = document.createElement('div');
      windowBox.className = 'diary-dial-window';
      const canvas = document.createElement('canvas');
      canvas.width = 120;
      canvas.height = 334;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Dial ' + (index + 1));
      const half = document.createElement('img');
      half.className = 'diary-dial-half';
      half.src = dial.half;
      half.alt = '';
      half.draggable = false;
      // The picture covers the whole lock, so it is drawn at the width of the
      // lock (a column is only cellWidth of it) and pulled left by as far as the
      // column starts into that width.
      half.style.width = (100 / cellWidth * 100) + '%';
      half.style.left = (-(dial.left - DIAL_PAD) / cellWidth * 100) + '%';
      windowBox.append(canvas);

      const up = document.createElement('button');
      up.type = 'button';
      up.className = 'diary-dial-arrow up';
      up.setAttribute('aria-label', 'Turn dial ' + (index + 1) + ' up');
      const down = document.createElement('button');
      down.type = 'button';
      down.className = 'diary-dial-arrow down';
      down.setAttribute('aria-label', 'Turn dial ' + (index + 1) + ' down');
      bindArrow(up, cell, index, 1);
      bindArrow(down, cell, index, -1);

      // The drum goes first so it paints under the number and the arrows.
      cell.append(half, windowBox, up, down);
      el.art.appendChild(cell);
      dialCells.push({ cell, canvas, half });
      drawDial(index);
    });
  }

  function bindArrow(button, cell, index, step) {
    // One press, one step. The arrow is not a repeater: keeping a finger or a key
    // down leaves the dial where that single turn put it.
    const begin = (event) => {
      if (event && event.button != null && event.button !== 0) return;
      if (event) event.preventDefault();
      settleDrum(cell);
      cell.classList.add('is-turning');
      turnDial(index, step);
      if (event && button.setPointerCapture) {
        try { button.setPointerCapture(event.pointerId); } catch (error) {}
      }
    };
    const end = () => {
      // The drum goes the instant the finger lifts, so the number comes back with
      // it rather than waiting.
      settleDrum(cell);
    };
    button.addEventListener('pointerdown', begin);
    button.addEventListener('pointerup', end);
    button.addEventListener('pointercancel', end);
    button.addEventListener('pointerleave', () => {
      // A finger dragged off the arrow lets go of the dial.
      if (!cell.classList.contains('is-turning')) return;
      end();
    });
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      // A held key repeats, which would run through the numbers; only the first
      // press counts.
      if (event.repeat) return;
      turnDial(index, event.key === 'ArrowDown' ? -step : step);
    });
  }

  // Takes the drum away again. It is shown by adding the class and hidden here,
  // with no wait, so the number returns the moment the arrow is let go.
  function settleDrum(cell) {
    cell.classList.remove('is-turning');
  }

  function stopTurning() {
    dialCells.forEach((cell) => settleDrum(cell.cell));
  }

  function turnDial(index, step) {
    values[index] = (values[index] + step + DIGIT_COUNT) % DIGIT_COUNT;
    drawDial(index);
    sound('tick');
  }

  function drawDial(index) {
    const cell = dialCells[index];
    if (!cell) return;
    const context = cell.canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, cell.canvas.width, cell.canvas.height);
    context.imageSmoothingEnabled = false;
    const image = digitImages[values[index]];
    if (!image || !image.naturalWidth) return;
    const scale = (cell.canvas.width / FIGURE_WIDTH) * FIGURE_FILL;
    const width = FIGURE_CANVAS.w * scale;
    const height = FIGURE_CANVAS.h * scale;
    context.drawImage(image, (cell.canvas.width - width) / 2, (cell.canvas.height - height) / 2, width, height);
  }

  function renderDials() {
    for (let index = 0; index < DIALS.length; index += 1) drawDial(index);
  }

  function loadDigits() {
    for (let n = 0; n < DIGIT_COUNT; n += 1) {
      const image = new Image();
      image.addEventListener('load', () => { if (isOpen() && !unlocked) renderDials(); });
      image.src = DIGIT_SRC(n);
      digitImages[n] = image;
    }
  }

  function showLock(nextMode) {
    mode = nextMode;
    unlocked = false;
    values = [0, 0, 0, 0];
    stopTurning();
    el.lock.classList.remove('hidden');
    el.page.classList.add('hidden');
    el.read.classList.add('hidden');
    el.title.textContent = mode === 'set' ? 'Choose a passcode' : 'Enter your passcode';
    el.status.textContent = mode === 'set'
      ? 'Turn the four dials to a code you will remember.'
      : 'Turn the dials to the code you set.';
    el.submit.textContent = mode === 'set' ? 'Set passcode' : 'Unlock';
    renderDials();
  }

  function submit() {
    const diary = diaryState();
    if (!diary) return;
    const code = values.join('');
    if (mode === 'set') {
      diary.code = code;
      if (typeof save === 'function') save();
      if (typeof toast === 'function') toast('Diary passcode set.');
      showPage();
      return;
    }
    if (code === diary.code) {
      showPage();
      return;
    }
    el.status.textContent = 'That is not the passcode. Try again.';
    values = [0, 0, 0, 0];
    renderDials();
    el.art.classList.remove('diary-shake');
    void el.art.offsetWidth;
    el.art.classList.add('diary-shake');
    sound('error');
  }

  /* ---------- the page ---------- */

  function showPage() {
    unlocked = true;
    stopTurning();
    el.lock.classList.add('hidden');
    el.page.classList.remove('hidden');
    el.read.classList.add('hidden');
    renderPage();
  }

  function renderPage() {
    const diary = diaryState();
    if (!diary) return;
    const today = dayKey();
    el.date.textContent = prettyDate(today);
    const saved = diary.entries[today];
    // Only fill the box from the save; never overwrite what is being typed.
    if (document.activeElement !== el.entry) {
      el.entry.value = saved && typeof saved.text === 'string' ? saved.text : '';
    }
    renderPast();
  }

  function renderPast() {
    const diary = diaryState();
    if (!diary || !el.pastList) return;
    const keys = Object.keys(diary.entries)
      .filter((key) => {
        const entry = diary.entries[key];
        return entry && typeof entry.text === 'string' && entry.text.trim();
      })
      .sort((a, b) => (a < b ? 1 : -1));
    el.pastList.textContent = '';
    el.pastCount.textContent = keys.length ? keys.length + (keys.length === 1 ? ' page' : ' pages') : '';
    if (!keys.length) {
      const empty = document.createElement('p');
      empty.className = 'diary-empty';
      empty.textContent = 'No saved pages yet. Write today’s and save it.';
      el.pastList.appendChild(empty);
      return;
    }
    keys.forEach((key) => {
      const entry = diary.entries[key];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'diary-past-entry';
      const title = document.createElement('strong');
      title.textContent = prettyDate(key);
      const preview = document.createElement('span');
      preview.textContent = entry.text.replace(/\s+/g, ' ').trim().slice(0, 120);
      button.append(title, preview);
      button.addEventListener('click', () => openRead(key));
      el.pastList.appendChild(button);
    });
  }

  function openRead(key) {
    const diary = diaryState();
    if (!diary || !diary.entries[key]) return;
    el.readDate.textContent = prettyDate(key);
    el.readText.textContent = diary.entries[key].text;
    el.read.classList.remove('hidden');
  }

  function closeRead() {
    el.read.classList.add('hidden');
  }

  function saveEntry() {
    const diary = diaryState();
    if (!diary) return;
    const text = String(el.entry.value || '').trim();
    const today = dayKey();
    if (!text) {
      delete diary.entries[today];
      if (typeof save === 'function') save();
      renderPast();
      if (typeof toast === 'function') toast('Page cleared.');
      return;
    }
    diary.entries[today] = { text, savedAt: Date.now() };
    if (typeof save === 'function') save();
    renderPast();
    sound('confirm');
    if (typeof toast === 'function') toast('Diary page saved.');
  }

  /* ---------- opening and closing ---------- */

  function open() {
    const diary = diaryState();
    if (!diary || !el.lock) return;
    buildDials();
    if (!diary.code) {
      showLock('set');
      return;
    }
    if (unlocked) {
      showPage();
      return;
    }
    showLock('enter');
  }

  function close() {
    unlocked = false;
    stopTurning();
    if (el.read) el.read.classList.add('hidden');
  }

  function init() {
    el.screen = document.getElementById('diaryscreen');
    if (!el.screen) return;
    el.lock = document.getElementById('diary-lock');
    el.art = document.getElementById('diary-lock-art');
    el.title = document.getElementById('diary-lock-title');
    el.status = document.getElementById('diary-lock-status');
    el.submit = document.getElementById('diary-lock-submit');
    el.page = document.getElementById('diary-page');
    el.date = document.getElementById('diary-page-date');
    el.entry = document.getElementById('diary-entry');
    el.save = document.getElementById('diary-save-button');
    el.lockButton = document.getElementById('diary-lock-button');
    el.pastList = document.getElementById('diary-past-list');
    el.pastCount = document.getElementById('diary-past-count');
    el.read = document.getElementById('diary-read');
    el.readDate = document.getElementById('diary-read-date');
    el.readText = document.getElementById('diary-read-text');
    el.readClose = document.getElementById('diary-read-close');
    if (!el.lock || !el.page) return;

    if (el.submit) el.submit.addEventListener('click', submit);
    if (el.save) el.save.addEventListener('click', saveEntry);
    if (el.lockButton) {
      el.lockButton.addEventListener('click', () => {
        const diary = diaryState();
        showLock(diary && diary.code ? 'enter' : 'set');
      });
    }
    if (el.readClose) el.readClose.addEventListener('click', closeRead);
    if (el.read) el.read.addEventListener('click', (event) => { if (event.target === el.read) closeRead(); });

    buildDials();
    loadDigits();
    window.diaryPage = { open, close };
  }

  init();
})();
