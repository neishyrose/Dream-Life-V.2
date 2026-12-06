/* A keyboard for the game, drawn with the puffy pastel art in
   assets/Button Icons/Keyboard iphone*.png.

   It is not a system keyboard: iOS does not let an app replace its own, and a
   keyboard extension has to be installed and switched to by the player. This is
   the game's own keyboard, which slides up whenever one of the game's text boxes
   is focused and writes straight into it.

   The artwork is one flat picture per layer, so each drawn key is a transparent
   hit area laid exactly over it. The numbers were measured off the 2400×1340
   sheets (see KEY_ROWS) in percentages of the picture, so the targets stay on the
   drawn keys at any size. */
(function () {
  'use strict';

  const LAYERS = {
    letters: 'assets/Button Icons/Keyboard iphone.png',
    numbers: 'assets/Button Icons/Keyboard iphone numbers.png',
    emoji: 'assets/Button Icons/Keyboard iphone emojis.png',
  };

  // Key boxes, as percentages of the artwork. Every layer shares this geometry,
  // because the three pictures are the same board with different glyphs.
  const ROW_TOP = [20.821, 39.403, 58.060, 75.896];
  const ROW_HEIGHT = [17.164, 17.164, 16.418, 16.418];

  // Row 0: ten keys across.
  const ROW0_X = [6.875, 15.625, 24.375, 33.083, 41.833, 50.542, 59.250, 68.000, 76.750, 85.458];
  // Row 1: nine keys, indented half a key.
  const ROW1_X = [11.458, 20.208, 28.958, 37.667, 46.375, 54.708, 63.417, 72.167, 80.875];
  // Row 2: shift, seven letters, delete.
  const ROW2_X = [7.417, 20.208, 28.958, 37.667, 46.375, 55.125, 63.833, 72.542, 83.208];
  const ROW2_W = [9.917, 7.875, 7.875, 7.875, 7.875, 7.875, 7.500, 7.500, 8.958];
  // Row 3: layer key, comma, emoji, space, full stop, return.
  const ROW3_X = [7.375, 18.125, 26.458, 36.375, 74.667, 84.167];
  const ROW3_W = [9.458, 7.042, 9.000, 37.417, 7.458, 7.958];

  const DEFAULT_W = 7.917;

  function key(x, top, width, height, options) {
    return Object.assign({ x: x, y: top, w: width, h: height }, options);
  }

  function row0(keys) {
    return keys.map((options, index) => key(ROW0_X[index], ROW_TOP[0], DEFAULT_W, ROW_HEIGHT[0], options));
  }

  function row1(keys) {
    return keys.map((options, index) => key(ROW1_X[index], ROW_TOP[1], DEFAULT_W, ROW_HEIGHT[1], options));
  }

  function row2(keys) {
    return keys.map((options, index) => key(ROW2_X[index], ROW_TOP[2], ROW2_W[index], ROW_HEIGHT[2], options));
  }

  function row3(keys) {
    return keys.map((options, index) => key(ROW3_X[index], ROW_TOP[3], ROW3_W[index], ROW_HEIGHT[3], options));
  }

  const LETTERS = 'qwertyuiop';
  const LETTERS_MID = 'asdfghjkl';
  const LETTERS_LOW = 'zxcvbnm';

  function letterKeys(letters) {
    return letters.split('').map((letter) => ({ type: 'char', text: letter, alt: letter.toUpperCase() }));
  }

  function digits(keys) {
    return keys.split('').map((item) => ({ type: 'char', text: item }));
  }

  // Row 0 and 1 of the numbers picture are the same glyphs as the letters one,
  // so the labels only matter for the keys whose art differs.
  const LAYOUT = {
    letters: [
      row0(letterKeys(LETTERS)),
      row1(letterKeys(LETTERS_MID)),
      row2([
        { type: 'shift', label: 'Shift' },
        ...letterKeys(LETTERS_LOW),
        { type: 'delete', label: 'Delete' },
      ]),
      row3([
        { type: 'layer', layer: 'numbers', label: 'Numbers' },
        { type: 'char', text: ',' },
        { type: 'layer', layer: 'emoji', label: 'Emoji' },
        { type: 'space', label: 'Space' },
        { type: 'char', text: '.' },
        { type: 'return', label: 'Return' },
      ]),
    ],
    numbers: [
      row0(digits('1234567890')),
      row1(digits('@#$%&*+()')),
      row2([
        { type: 'layer', layer: 'letters', label: 'Letters' },
        { type: 'char', text: '!' },
        { type: 'char', text: '"' },
        { type: 'char', text: "'" },
        { type: 'char', text: ':' },
        { type: 'char', text: ';' },
        { type: 'char', text: '/' },
        { type: 'char', text: '?' },
        { type: 'delete', label: 'Delete' },
      ]),
      row3([
        { type: 'layer', layer: 'letters', label: 'Letters' },
        { type: 'char', text: ',' },
        { type: 'layer', layer: 'emoji', label: 'Emoji' },
        { type: 'space', label: 'Space' },
        { type: 'char', text: '.' },
        { type: 'return', label: 'Return' },
      ]),
    ],
    emoji: [
      row0(['😀', '😂', '😍', '😭', '😋', '🤔', '👍', '🔥', '❤️', '✨'].map((item) => ({ type: 'char', text: item }))),
      row1(['🙂', '😜', '👀', '🙏', '💀', '💅', '💖', '💔', '😎'].map((item) => ({ type: 'char', text: item }))),
      row2([
        { type: 'layer', layer: 'letters', label: 'Letters' },
        '💩', '🙌', '💯', '😢', '😮', '🌟', '🐾',
      ].map((item) => (typeof item === 'string' ? { type: 'char', text: item } : item))
        .concat([{ type: 'delete', label: 'Delete' }])),
      row3([
        { type: 'layer', layer: 'letters', label: 'Letters' },
        { type: 'none', label: 'Search' },
        { type: 'char', text: '🐱' },
        { type: 'space', label: 'Space' },
        { type: 'char', text: '.' },
        { type: 'return', label: 'Return' },
      ]),
    ],
  };

  // Fields the game's own keyboard takes over. The log-in and sign-up screen
  // keeps the iOS keyboard, so usernames and passwords behave the way people
  // expect and password managers still fill them; numbers and times keep it too,
  // because those want a picker or a numeric pad.
  function takesOver(field) {
    if (!field || field.disabled || field.readOnly) return false;
    const tag = field.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') return false;
    if (field.closest && field.closest('#auth')) return false;
    // The settings sheet keeps iOS's own keyboard: it is opened rarely, its
    // fields (wake-up time, gift codes) sit in a scrolling panel, and a code the
    // player cannot type would leave the whole gift feature unreachable.
    if (field.closest && field.closest('#settings-panel')) return false;
    if (tag === 'TEXTAREA') return true;
    const type = String(field.getAttribute('type') || 'text').toLowerCase();
    return ['text', 'search', 'email', 'url', 'tel', ''].includes(type);
  }

  // The game's text box under a tapped element, if there is one.
  function fieldFrom(target) {
    if (!(target instanceof Element)) return null;
    const field = target.closest('input, textarea');
    return field && takesOver(field) ? field : null;
  }

  // The height of the screen the console is laid out against. Deliberately the
  // layout viewport and not visualViewport: iOS shrinks the visual viewport when
  // a keyboard opens, and measuring that made the console squash up.
  function layoutHeight() {
    const root = document.documentElement;
    return Math.max(1, Math.round(root.clientHeight || window.innerHeight));
  }

  const state = {
    ready: false,
    layer: 'letters',
    shifted: false,
    field: null,
    caret: null,
    board: null,
    photo: null,
    keys: null,
  };

  function markup() {
    // The picture is decoration; the buttons over it carry the names, so a screen
    // reader gets real keys rather than one image.
    return '<div id="game-keyboard" class="hidden">' +
      '<div id="game-keyboard-board" class="game-keyboard-board">' +
        '<img id="game-keyboard-photo" class="game-keyboard-photo" alt="" aria-hidden="true" draggable="false">' +
        '<div id="game-keyboard-keys" class="game-keyboard-keys" role="group" aria-label="Keyboard"></div>' +
      '</div>' +
    '</div>';
  }

  function build() {
    if (!document.getElementById('game-keyboard')) {
      const host = document.createElement('div');
      host.innerHTML = markup();
      document.body.appendChild(host.firstChild);
    }
    // The references are taken every time, so a second call — or an element that
    // was already in the page — still leaves the module with its handles.
    state.board = document.getElementById('game-keyboard-board');
    state.photo = document.getElementById('game-keyboard-photo');
    state.keys = document.getElementById('game-keyboard-keys');
  }

  function render() {
    if (!state.keys) return;
    state.photo.src = LAYERS[state.layer] || LAYERS.letters;
    state.keys.textContent = '';
    LAYOUT[state.layer].forEach((row) => {
      row.forEach((item) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'game-key game-key-' + item.type;
        button.style.left = item.x + '%';
        button.style.top = item.y + '%';
        button.style.width = item.w + '%';
        button.style.height = item.h + '%';
        let label = item.label || item.text || '';
        if (item.type === 'char' && state.layer === 'letters' && state.shifted && item.alt) {
          label = item.alt;
        }
        button.setAttribute('aria-label', label);
        const glow = document.createElement('span');
        glow.className = 'game-key-glow';
        glow.setAttribute('aria-hidden', 'true');
        button.appendChild(glow);
        button.dataset.type = item.type;
        if (item.text) button.dataset.text = item.text;
        if (item.alt) button.dataset.alt = item.alt;
        if (item.layer) button.dataset.layer = item.layer;
        button.addEventListener('pointerdown', onKeyDown);
        state.keys.appendChild(button);
      });
    });
    const host = document.getElementById('game-keyboard');
    if (host) host.classList.toggle('is-shifted', state.shifted && state.layer === 'letters');
  }

  function onKeyDown(event) {
    // Keep the caret in the field: preventing the default press stops the button
    // taking focus and blurring the box being typed into.
    event.preventDefault();
    const button = event.currentTarget;
    // A prevented press may not get :active from the browser, so the lit state is
    // put on and taken off by hand.
    button.classList.add('is-down');
    const release = () => button.classList.remove('is-down');
    button.addEventListener('pointerup', release, { once: true });
    button.addEventListener('pointercancel', release, { once: true });
    button.addEventListener('pointerleave', release, { once: true });
    command({
      type: button.dataset.type,
      text: button.dataset.text,
      alt: button.dataset.alt,
      layer: button.dataset.layer,
    });
  }

  function command(item) {
    switch (item.type) {
      case 'char': {
        const text = (state.layer === 'letters' && state.shifted && item.alt) ? item.alt : item.text;
        insert(text);
        if (state.shifted && state.layer === 'letters' && item.alt) {
          state.shifted = false;
          render();
        }
        return;
      }
      case 'space':
        insert(' ');
        return;
      case 'return':
        submit();
        return;
      case 'delete':
        backspace();
        return;
      case 'shift':
        state.shifted = !state.shifted;
        render();
        return;
      case 'layer':
        state.layer = item.layer || 'letters';
        render();
        return;
      default:
        return;
    }
  }

  // Return on the task title dismisses the keyboard without submitting the task.
  function submit() {
    const field = state.field;
    if (!field) return;
    if (field.tagName === 'TEXTAREA') {
      insert('\n');
      return;
    }
    if (field.closest && field.closest('#taskform')) {
      hide();
      return;
    }
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    field.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    const form = field.form || (field.closest && field.closest('form'));
    if (form) {
      if (typeof form.requestSubmit === 'function') form.requestSubmit();
      else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    } else {
      field.blur();
    }
  }

  function insert(text) {
    const field = state.field;
    if (!field || !text) return;
    const caret = caretPosition(field);
    if (field.maxLength > 0) {
      const room = field.maxLength - field.value.length;
      if (room <= 0) return;
      text = text.slice(0, room);
    }
    field.value = field.value.slice(0, caret) + text + field.value.slice(caret);
    state.caret = caret + text.length;
    try { field.setSelectionRange(state.caret, state.caret); } catch (error) {}
    announce(field);
  }

  // Where the next character goes. The field is read-only while this keyboard is
  // in charge, and a read-only field's selection is not dependable, so the caret
  // is kept here instead: it starts at the end of the text and moves with every
  // key that is pressed.
  function caretPosition(field) {
    const length = field.value.length;
    if (Number.isFinite(state.caret)) return Math.max(0, Math.min(state.caret, length));
    return length;
  }

  function backspace() {
    const field = state.field;
    if (!field) return;
    const caret = caretPosition(field);
    if (!caret) return;
    // Remove one whole character before the caret. Array.from walks code points,
    // so an emoji goes in a single press rather than half of one.
    const before = Array.from(field.value.slice(0, caret));
    before.pop();
    const kept = before.join('');
    field.value = kept + field.value.slice(caret);
    state.caret = kept.length;
    try { field.setSelectionRange(state.caret, state.caret); } catch (error) {}
    announce(field);
  }

  // Typing has to look like typing to the rest of the game: the input event is
  // what the autosaves, the validation and the mood-bar guesses listen for.
  function announce(field) {
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function show(field) {
    build();
    state.field = field;
    state.caret = field.value.length;
    const host = document.getElementById('game-keyboard');
    if (!host) return;
    document.body.classList.add('keyboard-open');
    host.classList.remove('hidden');
    // The slide-up has to start from the hidden position. Reading the layout and
    // then adding the class in the same tick guarantees that start; waiting for
    // requestAnimationFrame left the board parked below the screen whenever the
    // frame callback was deferred, which is exactly how it looked like it never
    // appeared at all.
    void host.offsetHeight;
    host.classList.add('is-up');
    render();
    keepFieldVisible(field);
  }

  function hide() {
    const host = document.getElementById('game-keyboard');
    if (!host) return;
    host.classList.remove('is-up');
    document.body.classList.remove('keyboard-open');
    state.field = null;
    state.caret = null;
    setTimeout(() => {
      if (!state.field) host.classList.add('hidden');
    }, 220);
  }

  // The keyboard covers the bottom of the screen, so the box being typed into is
  // scrolled up inside whatever panel holds it until it clears the board. The
  // console itself is never resized or moved — only the panel's own scroll moves.
  function keepFieldVisible(field) {
    if (!field) return;
    // A timer rather than requestAnimationFrame: the board has just been revealed
    // and its height is only dependable once that has been laid out.
    setTimeout(() => {
      if (state.field !== field) return;
      const host = document.getElementById('game-keyboard');
      const boardHeight = host ? host.getBoundingClientRect().height : 0;
      const limit = layoutHeight() - boardHeight - 12;
      let node = field.parentElement;
      while (node && node !== document.body) {
        const style = window.getComputedStyle(node);
        const scrollable = /(auto|scroll)/.test(style.overflowY) &&
          node.scrollHeight > node.clientHeight + 2;
        if (scrollable) {
          const fieldRect = field.getBoundingClientRect();
          const panelRect = node.getBoundingClientRect();
          // How far the field's bottom hangs below the lower of the keyboard and
          // the panel's own bottom edge.
          const roomBottom = Math.min(limit, panelRect.bottom) - 10;
          const overflow = fieldRect.bottom - roomBottom;
          if (overflow > 0) node.scrollTop += overflow;
          return;
        }
        node = node.parentElement;
      }
      // Nothing scrollable between the field and the page: nudge the page.
      const rect = field.getBoundingClientRect();
      if (rect.bottom > limit) {
        window.scrollBy({ top: rect.bottom - limit, behavior: 'smooth' });
      }
    }, 40);
  }

  // Pressing a key must not steal the focus, and tapping the board's empty edges
  // should not either, so the whole keyboard swallows the press.
  function guard() {
    const host = document.getElementById('game-keyboard');
    if (!host) return;
    host.addEventListener('pointerdown', (event) => event.preventDefault());
    host.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  function attach() {
    // A tap on one of the game's text boxes opens this keyboard, and nothing else
    // happens. The press's default action is cancelled so the box never takes
    // focus — and with no focus iOS has no reason to raise its own keyboard. That
    // is the whole trick: focus was the thing making this unreliable, because the
    // attributes that are supposed to hold iOS's keyboard back are read as it
    // opens and are ignored outright for textareas.
    document.addEventListener('pointerdown', (event) => {
      const field = fieldFrom(event.target);
      if (!field) return;
      event.preventDefault();
      if (state.field !== field) show(field);
    }, true);

    // Something can still focus a box without a tap — the game calls .focus()
    // when it opens a form. Show the keyboard then too, so the player is never
    // left with only iOS's.
    document.addEventListener('focusin', (event) => {
      const field = fieldFrom(event.target);
      if (field && state.field !== field) show(field);
    }, true);

    document.addEventListener('keydown', (event) => {
      const field = state.field || document.activeElement;
      if (event.key !== 'Enter' || !(field instanceof Element) || field.tagName === 'TEXTAREA' ||
          !field.closest || !field.closest('#taskform')) return;
      event.preventDefault();
      hide();
    }, true);

    // A tap anywhere else puts it away, which is what a phone does.
    document.addEventListener('pointerdown', (event) => {
      const host = document.getElementById('game-keyboard');
      if (!host || host.classList.contains('hidden')) return;
      if (event.target instanceof Element && event.target.closest('#game-keyboard')) return;
      if (fieldFrom(event.target)) return;
      hide();
    }, true);
  }

  // Fields built later — the cleaning, pet and friend forms — only need the soft
  // attributes up front; the press is what opens this keyboard.
  function suppressAll() {
    const soften = (field) => {
      if (!takesOver(field)) return;
      field.setAttribute('inputmode', 'none');
      field.setAttribute('autocorrect', 'off');
      field.setAttribute('autocapitalize', 'none');
      field.setAttribute('spellcheck', 'false');
    };
    document.querySelectorAll('input, textarea').forEach(soften);
    if (typeof MutationObserver !== 'function') return;
    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches('input, textarea')) soften(node);
          node.querySelectorAll('input, textarea').forEach(soften);
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // Insurance only: the fields are read-only while this keyboard is up, so iOS
  // should never raise its own. If it somehow does, the board is lifted clear of
  // it rather than hidden behind it. The gap is measured against the layout
  // height, not window.innerHeight — innerHeight shrinks along with the visual
  // viewport, which would make the two cancel out and the lift come to nothing.
  function sitAboveNativeKeyboard() {
    const host = document.getElementById('game-keyboard');
    if (!host) return;
    const viewport = window.visualViewport;
    if (!viewport) {
      host.style.bottom = '0px';
      return;
    }
    const covered = Math.max(0, Math.round(
      layoutHeight() - (viewport.height + viewport.offsetTop)
    ));
    host.style.bottom = covered + 'px';
  }

  // What the keyboard thinks is going on, for when it does not appear.
  function diagnose() {
    const host = document.getElementById('game-keyboard');
    const field = state.field || document.activeElement;
    const rect = host ? host.getBoundingClientRect() : null;
    return {
      loaded: true,
      built: !!host,
      hidden: host ? host.classList.contains('hidden') : null,
      up: host ? host.classList.contains('is-up') : null,
      zIndex: host ? getComputedStyle(host).zIndex : null,
      box: rect ? { top: Math.round(rect.top), height: Math.round(rect.height) } : null,
      windowHeight: window.innerHeight,
      visualHeight: window.visualViewport ? Math.round(window.visualViewport.height) : null,
      field: field ? (field.id || field.tagName) : null,
      fieldInputMode: field ? field.getAttribute('inputmode') : null,
      takesOver: field ? takesOver(field) : null,
      keys: state.keys ? state.keys.children.length : 0,
    };
  }

  function init() {
    build();
    // The API and the listeners are set up whatever the state of the DOM, so a
    // missing element can never leave the game with no keyboard at all.
    window.gameKeyboard = {
      show,
      hide,
      isOpen: () => !!state.field,
      diagnose,
    };
    if (!state.photo || !state.keys) return;
    // All three layers are warmed up front, so switching to numbers or emoji is
    // instant instead of showing an empty board while the picture arrives.
    Object.keys(LAYERS).forEach((name) => {
      const warm = new Image();
      warm.src = LAYERS[name];
    });
    state.photo.addEventListener('load', () => {
      const host = document.getElementById('game-keyboard');
      if (host) host.classList.add('is-ready');
    });
    render();
    guard();
    attach();
    state.ready = true;
    suppressAll();
    sitAboveNativeKeyboard();
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', sitAboveNativeKeyboard);
      window.visualViewport.addEventListener('scroll', sitAboveNativeKeyboard);
    }
    window.addEventListener('resize', sitAboveNativeKeyboard);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
