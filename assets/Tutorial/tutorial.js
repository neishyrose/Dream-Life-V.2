// Neish's first-launch tutorial: 32 lines of dialogue that walk a new player
// through the dress up, the room, a focus shift, a task and the daily flower.
//
// The whole thing is a list of steps shown over the game's own screens. A step
// is a line of dialogue, and either tapping it or doing what it asks moves on.
// Steps that ask for something lock the rest of the screen (so nothing gets
// pressed by accident), mark what to tap with the hand cursor, and open the
// next step once that is done. The step is kept on the save, so closing the app
// halfway only picks up where it left off.
const Tutorial = (() => {
  const PORTRAITS = {
    happy: 'assets/Avatars/Happy Face.png',
    armsCrossed: 'assets/Avatars/Developer Pleased Face.JPG',
    explaining: 'assets/Avatars/avatar_explaining_open_palm.png',
    thinking: 'assets/Avatars/Developer avatar thinking.JPG',
    shocked: 'assets/Avatars/Shocked Developer Pic.png',
    relieved: 'assets/Avatars/Relieved Developer Face.png',
    wave: 'assets/Avatars/Wave goodbye Developer pic.png',
  };
  // The six frames of the hand that shows what to tap. Played one after the
  // other, they are the tap itself; for a scroll the whole hand also travels
  // across the row from right to left.
  const HAND_FRAMES = [
    'assets/Animation frames/hand_tap_frame_01.png',
    'assets/Animation frames/hand_tap_frame_02.png',
    'assets/Animation frames/hand_tap_frame_03.png',
    'assets/Animation frames/hand_tap_frame_04.png',
    'assets/Animation frames/hand_tap_frame_05.png',
    'assets/Animation frames/hand_tap_frame_06.png',
  ];
  const HAND_FRAME_MS = 110;

  // Every step. `wait` is the action that moves on; without one, a tap on the
  // dialogue does. `tapAdvance` steps dismiss the dialogue and then wait, so
  // the player can work on the screen without it in the way.
  const STEPS = [
    // ---- Phase 1: character creation ----
    { p: 'wave', text: "Hi! I'm Neish, the developer of this game. Welcome to your pocket life! I'm so happy you're here!", reply: 'Me too!' },
    { p: 'happy', text: "I know you want to get started, so I'll just take you through the absolute basics.", reply: 'Good. I hate tutorials.' },
    { p: 'explaining', text: "First, I'll let you make your character. Don't worry, you'll be unlocking more items, and you can always change your design later.", reply: 'Ok!' },
    {
      // The wardrobe stays open while this is asked: every category can be
      // picked and the picker scrolled, so the hand shows the scrolling rather
      // than a box being drawn around the Hair key.
      p: 'explaining', text: "For now, let's pick a hairstyle!",
      cursor: { mode: 'slide', selector: '#dressitems' },
      wait: 'hair',
      // The player can say they have picked one and move on, or pick and let
      // the step do it for them.
      reply: 'I did!',
    },
    {
      p: 'explaining', text: 'Scroll through to choose your style.',
      cursor: { mode: 'slide', selector: '#dressitems' },
      target: '#dressitems',
      wait: 'hairstyle',
      reply: 'I did!',
      skip: true,
    },
    {
      p: 'happy', text: "Great choice! Now I'll let you finish your avatar, and don't forget to hit Save when you're done.",
      cursor: { mode: 'tap', selector: '#onboarding-save-avatar' },
      // The hairstyle is picked by now, so the player answers this one.
      tapAdvance: true, wait: 'avatar-saved', lock: true, reply: "Ok! Don't rush me.",
    },
    // ---- Phase 2: the pocket room ----
    {
      p: 'happy', text: "I love it!! I can't wait to see what you come up with once your wardrobe expands!",
      screen: 'room',
      reply: 'Thanks',
    },
    {
      p: 'explaining', text: "Now we're in your pocket room. It's looking a little... rustic at the moment, but I'm sure you'll brighten the place up in no time!",
      screen: 'room',
      reply: 'Eww. I hope so.',
    },
    {
      p: 'explaining', text: 'Tap a piece of furniture to interact with it.',
      cursor: { mode: 'tap', room: 'bookshelf' },
      wait: 'bookshelf', lock: true,
    },
    {
      // The three things this bookshelf offers are shown, but not pressed: the
      // menu stays put and the dialogue moves on.
      p: 'explaining', text: "Here, you can boost your in-game mood by using energy you've earned from completing tasks.",
      highlightPopup: 'Read for fun', lock: true,
      reply: 'Got it!',
    },
    {
      p: 'explaining', text: 'You can also boost one of your skills by studying up. This will help you level up in your career, depending on what skills you need.',
      highlightPopup: 'Study writing techniques', lock: true,
      reply: 'I understand.',
    },
    {
      p: 'explaining', text: 'You can restore furniture with coins you earn by working, completing tasks, or hitting your streak goals.',
      highlightPopup: 'Restore', closePopup: true, lock: true,
      reply: 'Coins?',
    },
    // ---- Phase 3: the work shift ----
    {
      p: 'armsCrossed', text: 'Speaking of working, try tapping the door to start your work shift.',
      cursor: { mode: 'tap', room: 'door' },
      wait: 'door', lock: true,
    },
    {
      p: 'happy', text: "You can set a timer and try not to 'End Shift' until it's over. This feature is here to encourage you to put your phone down and focus on either resting or completing tasks. Don't worry, you'll be rewarded for every minute!",
      screen: 'tasks',
      reply: 'Good!',
    },
    {
      p: 'thinking', text: "For the sake of this tutorial, let's pretend you've completed your shift...",
      simulateShift: true,
      cursor: { mode: 'tap', selector: '#leavework' },
      target: '#leavework',
      wait: 'shift-end', lock: true, hideDone: true, reply: 'Nice!',
    },
    // ---- Phase 4: tasks ----
    {
      p: 'explaining', text: 'Another way to earn coins is by completing tasks you set for yourself. Try adding a task now!',
      screen: 'room',
      cursor: { mode: 'tap', selector: '#tasktab' },
      target: '#tasktab',
      wait: 'tasks-tab', lock: true,
    },
    {
      p: 'explaining', text: 'Try adding a new task now—call it whatever you want!',
      cursor: { mode: 'tap', selector: '#addtask' },
      target: '#addtask',
      wait: 'add-task', lock: true,
    },
    {
      p: 'explaining', text: 'You can select how much energy this task requires...',
      cursor: { mode: 'tap', selector: '#taskenergy' },
      target: '#taskenergy', lock: true,
    },
    {
      p: 'explaining', text: '...and how often you want this task to reappear.',
      cursor: { mode: 'tap', selector: '#taskrepeat' },
      target: '#taskrepeat', lock: true,
    },
    {
      p: 'explaining', text: 'If the task seems overwhelming, you can break it down into smaller steps to tick off one by one.',
      cursor: { mode: 'tap', selector: '#tasksubtasks' },
      target: '#tasksubtasks', lock: true,
    },
    {
      p: 'explaining', text: "Take your time and press Save Task when you're done.",
      tapAdvance: true, wait: 'save-task', unlock: true,
    },
    {
      p: 'armsCrossed', text: "Before you go crazy with your to-do list, don't forget there's a separate tab for Cleaning and caring for your real-life pets (if you have any!).",
      highlight: '#cleaning-task-category',
      reply: 'Ok. Got it.',
    },
    {
      p: 'explaining', text: "You can select your preferences, and it'll give you lots of suggestions for tasks—but don't feel pressured to add them all!",
      reply: 'Ok.',
    },
    {
      p: 'explaining', text: "There's just one more thing I want to show you before I let you go explore for yourself.",
      screen: 'room',
    },
    // ---- Phase 5: mood bars and the daily flower ----
    {
      p: 'explaining', text: 'Remember when I said you need to earn energy by completing tasks to interact with objects?',
      moods: true,
      reply: 'Kinda?',
    },
    {
      p: 'shocked', text: 'NO?!?! What do you mean?! Have you even been paying attention?!',
      moods: true,
      reply: 'Of course I have :)',
    },
    {
      p: 'relieved', text: 'Oh, you were listening? Oh, good. So just to be clear: when you interact with an object, it boosts your Comfort, Fun, Social, or Hygiene.',
      moods: true,
    },
    {
      p: 'explaining', text: 'So in short: real-life tasks = dream life in-game!',
      moods: true,
      reply: 'Got it!',
    },
    {
      p: 'happy', text: "Once you've made your in-game character satisfied for the day, you'll grow a unique flower. You can view your daily flower's progress here.",
      moods: true,
      cursor: { mode: 'tap', selector: '#console-flower' },
      target: '#console-flower',
      wait: 'flowers', lock: true,
    },
    {
      p: 'happy', text: "Every day you'll grow a different flower, and you can add it to your collection! Grow more flowers for more rewards and rare items!",
      screen: 'collection',
      reply: 'Sweet!',
    },
    // ---- Phase 6: outro ----
    {
      p: 'explaining', text: "OK! That's enough from me—I'm sure you can work the rest out!",
      screen: 'room',
      reply: "Yeah, I'll be fine!",
    },
    {
      p: 'wave', text: 'Have fun exploring and enjoy your new pocket life!',
      finish: true,
      reply: 'Bye!',
    },
  ];

  const game = {
    startOnboardingDressUp: window.startOnboardingDressUp,
    enterApp: window.enterApp,
    chooseOnboardingItem: window.chooseOnboardingItem,
    finishOnboardingAvatar: window.finishOnboardingAvatar,
    openPopup: window.openPopup,
    startWork: window.startWork,
    completeWork: window.completeWork,
    showWorkPayout: window.showWorkPayout,
    maybeShowEnergyCheckIn: window.maybeShowEnergyCheckIn,
  };

  let step = -1;          // the step on screen, -1 when the tutorial is closed
  let waiting = false;    // an action is pending before the next step
  let overlay = null;
  let card = null;
  let portrait = null;
  let textEl = null;
  let doneEl = null;       // the key inside the dialogue that moves it on
  let cursorEl = null;
  let cursorMode = '';
  let handFrame = 0;
  let handTimer = null;
  let cursorSpec = null;   // what the hand is pointing at, re-measured as it moves
  let cursorTimer = null;
  let marked = [];        // elements the cursor or highlight is on
  let highlighted = [];   // boxes only being pointed out, never tapped
  let shiftEndPressed = false; // the player pressed End Shift themselves
  let payoutPending = false;
  let awaitingCollect = false;
  let collectWatch = null;
  let textCrawlTimer = null;
  let textCrawlToken = 0;

  const on = (el, type, handler, capture) => {
    if (el) el.addEventListener(type, handler, !!capture);
  };

  function isRunning() {
    return step >= 0 && step < STEPS.length;
  }

  function active() {
    return typeof S === 'object' && S && isRunning();
  }

  function ws() {
    // A guest preview starts as a new player too, so the tutorial runs there
    // as well: that is how the first launch is tested.
    return typeof S === 'object' && S ? S : null;
  }

  function shouldStart() {
    return ws() && S.tutorialCompleted === false && S.tutorialStep == null;
  }

  function shouldResume() {
    return ws() && S.tutorialCompleted === false && typeof S.tutorialStep === 'number' &&
      S.tutorialStep >= 0 && S.tutorialStep < STEPS.length;
  }

  /* ---------------- the dialogue and the cursor ---------------- */

  function build() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = 'tutorial';
    overlay.className = 'hidden';
    card = document.createElement('button');
    card.id = 'tutorial-card';
    card.className = 'tutorial-card';
    card.type = 'button';
    card.setAttribute('aria-live', 'polite');
    portrait = document.createElement('img');
    portrait.id = 'tutorial-portrait';
    portrait.className = 'tutorial-portrait';
    portrait.alt = '';
    portrait.draggable = false;
    const body = document.createElement('div');
    body.className = 'tutorial-dialogue';
    const name = document.createElement('strong');
    name.className = 'tutorial-name';
    name.textContent = 'Neish';
    textEl = document.createElement('p');
    textEl.id = 'tutorial-text';
    body.append(name, textEl);
    // The key that moves the walkthrough on sits in the dialogue itself, so a
    // line is never left waiting on a tap nobody knows to give.
    doneEl = document.createElement('span');
    doneEl.id = 'tutorial-done';
    doneEl.className = 'tutorial-done hidden';
    doneEl.textContent = '';
    doneEl.addEventListener('click', (event) => {
      // The dialogue is the button; this key is pressed once, not twice.
      event.stopPropagation();
      donePressed();
    });
    card.append(portrait, body, doneEl);
    cursorEl = document.createElement('div');
    cursorEl.id = 'tutorial-cursor';
    cursorEl.className = 'tutorial-cursor hidden';
    cursorEl.setAttribute('aria-hidden', 'true');
    const hand = document.createElement('img');
    hand.className = 'tutorial-hand';
    hand.alt = '';
    hand.draggable = false;
    hand.src = HAND_FRAMES[0];
    cursorEl.appendChild(hand);
    overlay.append(card, cursorEl);
    document.body.appendChild(overlay);
    card.addEventListener('click', onDialogueTap);
    // A line that only wants a tap takes one from anywhere on the screen, not
    // just the dialogue itself.
    overlay.addEventListener('click', (event) => {
      if (!isRunning() || !S) return;
      if (card && card.contains(event.target)) return;
      const s = STEPS[step];
      if (s.wait && !s.tapAdvance) return;
      onDialogueTap();
    });
  }

  // The hand's own frames are the tap: playing them one after another makes
  // the finger press and lift.
  function startHand() {
    if (handTimer !== null) return;
    const hand = cursorEl && cursorEl.querySelector('.tutorial-hand');
    if (!hand) return;
    handFrame = 0;
    hand.src = HAND_FRAMES[0];
    handTimer = setInterval(() => {
      handFrame = (handFrame + 1) % HAND_FRAMES.length;
      hand.src = HAND_FRAMES[handFrame];
    }, HAND_FRAME_MS);
  }

  function stopHand() {
    if (handTimer === null) return;
    clearInterval(handTimer);
    handTimer = null;
  }

  function stopTextCrawl() {
    textCrawlToken += 1;
    if (textCrawlTimer !== null) {
      clearTimeout(textCrawlTimer);
      textCrawlTimer = null;
    }
  }

  function startTextCrawl(text) {
    stopTextCrawl();
    const token = textCrawlToken;
    const chars = Array.from(text || '');
    let index = 0;
    textEl.textContent = '';
    textEl.setAttribute('aria-label', text || '');
    const reveal = () => {
      if (token !== textCrawlToken || !textEl) return;
      if (index >= chars.length) {
        textCrawlTimer = null;
        return;
      }
      textEl.textContent += chars[index++];
      const last = chars[index - 1] || '';
      const next = chars[index] || '';
      let delay = 29;
      if (/[.!?]/.test(last)) delay = 165;
      else if (/[,;:]/.test(last)) delay = 92;
      else if (last === '—' || (last === '-' && next === '-')) delay = 75;
      textCrawlTimer = setTimeout(reveal, delay);
    };
    reveal();
  }

  function showCard(s) {
    build();
    overlay.classList.remove('hidden');
    portrait.src = PORTRAITS[s.p] || PORTRAITS.explaining;
    startTextCrawl(s.text);
    // A line with nothing to show or ask for fills the middle of the screen;
    // one that points something out or waits on a tap steps down to the foot
    // so whatever it is talking about stays in view. The mood lines keep the
    // big box too, but it is set in the space above the jars rather than over
    // them (see placeAboveMoods).
    const compact = !!(s.cursor || s.highlight || s.highlightPopup || s.wait);
    card.classList.toggle('is-centred', !compact);
    card.classList.toggle('is-waiting', !!s.wait && !s.tapAdvance);
    card.classList.toggle('above-moods', !!s.moods);
    card.classList.toggle('is-bookshelf-popup', !!s.highlightPopup);
    // The key is the player's own reply to the line. A line they wrote no
    // reply for has no key at all, and the shift is ended with End Shift,
    // never from the dialogue.
    if (doneEl) {
      doneEl.textContent = s.reply || '';
      doneEl.classList.toggle('hidden', !s.reply || !!s.hideDone);
    }
    if (s.moods) placeAboveMoods();
    else clearAboveMoods();
    if (s.highlightPopup) placeUnderPopup();
    else if (!s.moods) {
      card.style.removeProperty('top');
      card.style.removeProperty('bottom');
    }
    // Every line that only wants a tap can be answered by tapping anywhere.
    // The save line can be dismissed the same way, so the avatar can be
    // finished at leisure; Save still moves it on when it is pressed.
    overlay.classList.toggle('tap-anywhere', !s.wait || !!s.tapAdvance);
  }

  // While the bookshelf's menu is open the dialogue sits under it, so the three
  // things it is talking about are never covered.
  function placeUnderPopup() {
    const popup = document.getElementById('popup');
    const backdrop = document.getElementById('popupback');
    if (!popup || !backdrop || backdrop.classList.contains('hidden')) return;
    const rect = popup.getBoundingClientRect();
    if (!rect.height) return;
    card.style.bottom = 'auto';
    const height = card.getBoundingClientRect().height || 120;
    const maxTop = window.innerHeight - height - 8;
    card.style.top = Math.max(8, Math.min(maxTop, rect.bottom + 8)) + 'px';
  }

  function hideCard() {
    if (!overlay) return;
    stopTextCrawl();
    overlay.classList.add('hidden');
    clearAboveMoods();
  }

  function clearAboveMoods() {
    card.style.removeProperty('top');
    card.style.removeProperty('bottom');
    card.style.removeProperty('max-height');
  }

  // The jar tray at the foot of the console is where the mood bars live. The
  // big box is held in the middle of the room above them rather than in the
  // middle of the whole screen, so it never sits on top of the bars, and its
  // height is capped at that space so it cannot grow down into them either.
  function placeAboveMoods() {
    const tray = document.getElementById('console-jar-tray');
    const needs = document.getElementById('needs');
    const jars = tray && tray.getBoundingClientRect().height ? tray : needs;
    if (!jars) {
      clearAboveMoods();
      return;
    }
    const rect = jars.getBoundingClientRect();
    const limit = Math.round(rect.top - 8);
    if (!rect.height || limit < 80) {
      clearAboveMoods();
      return;
    }
    const gap = Math.round(window.innerHeight - limit);
    // The strip at the foot keeps its own height and only lifts above the bars;
    // the big box is held in the middle of the space that is left.
    if (!card.classList.contains('is-centred')) {
      card.style.removeProperty('top');
      card.style.removeProperty('max-height');
      card.style.bottom = gap + 'px';
      return;
    }
    card.style.top = '8px';
    card.style.bottom = gap + 'px';
    card.style.maxHeight = Math.max(72, limit - 16) + 'px';
  }

  function hideCursor() {
    if (cursorEl) cursorEl.classList.add('hidden');
    stopHand();
    stopCursorWatch();
    marked.forEach((el) => el.classList.remove('tutorial-target'));
    marked = [];
    highlighted.forEach((el) => el.classList.remove('tutorial-highlight'));
    highlighted = [];
    cursorMode = '';
  }

  function mark(el) {
    if (!el) return;
    el.classList.add('tutorial-target');
    marked.push(el);
  }

  // A box that is only being talked about is outlined without being made
  // tappable: the tutorial points it out, and nothing happens when it is
  // pressed.
  function markHighlight(el) {
    if (!el) return;
    el.classList.add('tutorial-highlight');
    highlighted.push(el);
  }

  function stopCursorWatch() {
    if (cursorTimer === null) return;
    clearInterval(cursorTimer);
    cursorTimer = null;
  }

  // The room is redrawn as it is measured, so the spot under the hand is
  // worked out again a few times a second while the prompt is up: the hand sits
  // on the bookcase or the door itself, not where it was a moment before.
  function startCursorWatch(spec) {
    stopCursorWatch();
    cursorSpec = spec;
    if (!spec) return;
    cursorTimer = setInterval(() => {
      if (!isRunning() || !cursorEl || cursorEl.classList.contains('hidden')) return;
      const point = pointOf(cursorSpec);
      if (point) placeAt(point.x, point.y, cursorSpec.mode);
    }, 200);
  }

  function placeAt(x, y, mode) {
    if (!cursorEl) return;
    cursorEl.classList.remove('hidden');
    if (cursorMode !== mode) {
      cursorEl.classList.toggle('is-sliding', mode === 'slide');
      cursorMode = mode;
    }
    cursorEl.style.left = Math.round(x) + 'px';
    cursorEl.style.top = Math.round(y) + 'px';
    startHand();
  }

  function centreOf(el) {
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width && !rect.height) return null;
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function popupOption(label) {
    const buttons = document.querySelectorAll('#popup .pact');
    for (const button of buttons) {
      const title = button.querySelector('span');
      if (title && title.textContent === label) return button;
    }
    return null;
  }

  // The tutorial points to the measured centre of the painted room objects, not
  // the hit boxes generated by furniture. These fractions stay correct while the
  // room canvas scales from its 384px reference to the live console size.
  const ROOM_TUTORIAL_POINTS = {
    door: { x: 0.3556, y: 0.3852 },
    bookshelf: { x: 0.6143, y: 0.3766 },
  };

  // The screen spot of a piece of furniture standing in the room, worked out
  // from the canvas the room is drawn on.
  function roomItemPoint(kind) {
    if (typeof cv === 'undefined' || !cv) return null;
    const rect = cv.getBoundingClientRect();
    const measured = ROOM_TUTORIAL_POINTS[kind];
    if (measured && rect.width && rect.height) {
      return {
        x: rect.left + measured.x * rect.width,
        y: rect.top + measured.y * rect.height,
      };
    }
    const centre = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    if (typeof HIT === 'undefined' || !HIT || typeof getRoomItems !== 'function') return centre;
    const items = getRoomItems();
    const item = items.find((entry) => {
      const id = String(entry.catalogId || entry.id || '');
      return kind === 'door' ? id === 'door' : /bookcase|bookshelf|book.?shelf/.test(id);
    });
    const id = item ? item.id : (kind === 'door' ? 'door' : null);
    const hit = id ? HIT.find((entry) => entry.id === id) : null;
    if (!hit) {
      // The door is painted on the room's own picture, so it is worked out
      // from the door's place in that picture.
      if (kind === 'door' && typeof geo === 'object' && geo && geo.door) {
        return {
          x: rect.left + (geo.door.x + geo.door.w / 2) * rect.width,
          y: rect.top + (geo.door.y + geo.door.h / 2) * rect.height,
        };
      }
      return centre;
    }
    if (!rect.width || !cv.width || !rect.height || !cv.height) return centre;
    // A piece's picture is drawn inside its box with a margin of its own, so the
    // middle of the picture is used rather than the middle of the box: the hand
    // then rests on the piece itself.
    let point = { x: hit.x + hit.w / 2, y: hit.y + hit.h / 2 };
    if (item && kind !== 'door') {
      const meta = furnitureArtMeta(item);
      if (meta) {
        const cx = meta.mx + meta.mw / 2;
        const cy = meta.my + meta.mh / 2;
        point = {
          x: hit.x + ((item.rotation || 0) % 2 ? 1 - cx : cx) * hit.w,
          y: hit.y + cy * hit.h,
        };
      }
    }
    return {
      x: rect.left + (point.x / cv.width) * rect.width,
      y: rect.top + (point.y / cv.height) * rect.height,
    };
  }

  // Where a piece's art sits inside its own picture, worked out the same way the
  // room works it out before drawing the piece.
  function furnitureArtMeta(item) {
    if (typeof ASSETS === 'undefined' || !ASSETS) return null;
    const id = item.catalogId || item.id;
    let art = ASSETS[item.sprite] || ASSETS[id];
    if (typeof furnitureAngleArt === 'function') {
      try {
        art = furnitureAngleArt(id, item.rotation || 0, art) || art;
      } catch (error) {}
    }
    return art && art._cropMeta ? art._cropMeta : null;
  }

  function pointOf(spec) {
    if (!spec) return null;
    if (spec.room) return roomItemPoint(spec.room);
    if (spec.popup) return centreOf(popupOption(spec.popup));
    return centreOf(document.querySelector(spec.selector));
  }

  // The console's screens scroll, and the task form is taller than the screen
  // it sits in: a control a step asks for is scrolled to the middle of that
  // screen, so it is never half under the edge or hidden behind the dialogue.
  function centreTarget(s) {
    const selector = s.target || (s.cursor && s.cursor.selector) || '';
    if (!selector) return;
    const el = document.querySelector(selector);
    if (!el) return;
    let box = el.parentElement;
    while (box && box !== document.body) {
      const style = window.getComputedStyle(box);
      const scrolls = /(auto|scroll)/.test(style.overflowY || '');
      if (scrolls && box.scrollHeight > box.clientHeight + 4) break;
      box = box.parentElement;
    }
    if (!box || box === document.body) return;
    const boxRect = box.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    // A control that is already fully on show stays where it is; only one that
    // is cut off or hidden is brought up, so no screen is scrolled for nothing.
    if (rect.top >= boxRect.top + 8 && rect.bottom <= boxRect.top + box.clientHeight - 8) return;
    const middle = boxRect.top + box.clientHeight / 2;
    const delta = (rect.top + rect.height / 2) - middle;
    if (Math.abs(delta) < 6) return;
    box.scrollTop += delta;
  }

  function showCursor(s) {
    hideCursor();
    if (s.target) mark(document.querySelector(s.target));
    if (s.highlight) mark(document.querySelector(s.highlight));
    if (s.highlightPopup) markHighlight(popupOption(s.highlightPopup));
    if (s.cursor) {
      if (s.cursor.mode === 'slide' && cursorEl) {
        // The scroll prompt travels across the row: the hand covers a good
        // part of it, which is how far the row itself scrolls.
        const row = document.querySelector(s.cursor.selector);
        const width = row ? row.getBoundingClientRect().width : 120;
        const travel = Math.round(Math.min(120, Math.max(30, width * 0.35)));
        cursorEl.style.setProperty('--tutorial-slide', travel + 'px');
      }
      const point = pointOf(s.cursor);
      if (point) placeAt(point.x, point.y, s.cursor.mode);
      startCursorWatch(s.cursor);
    }
    if (s.cursor && s.cursor.popup) mark(popupOption(s.cursor.popup));
  }

  /* ---------------- locking ---------------- */

  function lock() {
    document.body.classList.add('tutorial-locked');
  }

  function unlock() {
    document.body.classList.remove('tutorial-locked');
    document.body.classList.remove('tutorial-keep-nav');
  }

  /* ---------------- moving through the steps ---------------- */

  function screenForStep(index) {
    if (index <= 5) return 'dressup';
    if (index <= 12) return 'room';
    if (index <= 22) return 'tasks';
    if (index <= 27) return 'room';
    if (index <= 29) return 'collection';
    return 'room';
  }

  function showStep(index) {
    if (!S) return;
    step = Math.max(0, Math.min(STEPS.length - 1, index));
    while (STEPS[step] && STEPS[step].skip && step < STEPS.length - 1) step += 1;
    waiting = !!STEPS[step].wait;
    S.tutorialStep = step;
    hideCursor();
    const s = STEPS[step];
    if (s.screen) {
      if (s.screen === 'collection') {
        showScreen('collection');
        selectCollectionTab('flowers');
        renderCollectionScreen();
      } else {
        showScreen(s.screen);
      }
    }
    // The pretend shift is only made up while the focus screen is up, and the
    // work screen is the one that shows it; without a shift there is nothing
    // to end, so that line is skipped instead of hanging over the room.
    if (s.simulateShift) {
      if (S.work) {
        if (currentScreen !== 'tasks') showScreen('tasks');
        simulateShift();
      } else {
        setTimeout(() => showStep(step + 1), 0);
        return;
      }
    }
    showCard(s);
    if (s.lock) lock();
    else unlock();
    // The row of room keys is how the player reaches the task screen, so it is
    // never faded while the task screens are up: only its presses are held.
    document.body.classList.toggle('tutorial-keep-nav', currentScreen === 'tasks');
    setTimeout(() => {
      if (step < 0 || STEPS[step] !== s) return;
      // A control a step asks for is brought to the middle of its own
      // scrolling screen first, so the hand points at it where it is on show.
      centreTarget(s);
      showCursor(s);
      if (s.highlightPopup) placeUnderPopup();
    }, 120);
    if (typeof S === 'object' && S) save();
  }

  // Every step is shown in the same breath as the tap: only the screen behind
  // the card is changed first, so the new line is up straight away rather than
  // the box sliding about and then changing its words.
  function showNext() {
    const index = step + 1;
    const following = STEPS[index];
    if (following && following.screen && following.screen !== currentScreen) {
      if (following.screen === 'collection') {
        showScreen('collection');
        selectCollectionTab('flowers');
        renderCollectionScreen();
      } else {
        showScreen(following.screen);
      }
    }
    showStep(index);
  }

  function next() {
    if (step < 0) return;
    if (step + 1 >= STEPS.length) {
      finish();
      return;
    }
    showNext();
  }

  function onDialogueTap() {
    if (!isRunning() || !S) return;
    const s = STEPS[step];
    if (s.wait) {
      if (!s.tapAdvance) return;
      // The dialogue steps aside so the screen can be used freely; the next
      // step opens once the action it is waiting for is done.
      hideCursor();
      hideCard();
      if (s.closePopup && typeof closePopup === 'function') closePopup();
      unlock();
      waiting = true;
      return;
    }
    if (s.closePopup && typeof closePopup === 'function') closePopup();
    next();
  }

  // Done moves the walkthrough on from the dialogue itself, so a line that is
  // waiting on something can always be let go rather than holding the player
  // there. The Save line still steps aside for its own save, exactly as a tap
  // on the dialogue does, because the avatar has to be finished first.
  function donePressed() {
    if (!isRunning() || !S) return;
    const s = STEPS[step];
    if (s.wait && s.tapAdvance) {
      onDialogueTap();
      return;
    }
    hideCursor();
    if (s.closePopup && typeof closePopup === 'function') closePopup();
    waiting = false;
    next();
  }

  function actionDone(key) {
    if (!isRunning() || !S) return;
    const s = STEPS[step];
    if (!s.wait || s.wait !== key) return;
    hideCursor();
    if (s.closePopup && typeof closePopup === 'function') closePopup();
    // The next line is up as soon as the action lands.
    next();
  }

  /* ---------------- the simulated shift ---------------- */

  function simulateShift() {
    if (!S || !S.work) return;
    S.work.startedAt = S.work.startedAt || Date.now() - 60000;
    // The shift is only pretended to be over: the timer reads 00:00 straight
    // away, but the game's own tick is not allowed to end it, so the player
    // still chooses to press End Shift.
    S.work.endsAt = Date.now() - 1;
    save();
    const leave = document.getElementById('leavework');
    if (leave) leave.textContent = 'End Shift';
    renderWorkView(Date.now());
  }

  function registerShiftPayout() {
    // Collecting the paycheck: wait for the dialog to close, then carry on in
    // the room.
    on(document, 'click', (event) => {
      if (!awaitingCollect) return;
      const target = event.target instanceof Element ? event.target : null;
      const button = target ? target.closest('#work-payout-button') : null;
      if (!button || button.dataset.phase !== 'collect') return;
      awaitingCollect = false;
      clearInterval(collectWatch);
      collectWatch = setInterval(() => {
        const backdrop = document.getElementById('work-payout-backdrop');
        if (!backdrop || backdrop.classList.contains('hidden')) {
          clearInterval(collectWatch);
          collectWatch = null;
          showStep(step + 1);
        }
      }, 120);
    });
  }

  /* ---------------- hooks into the game ---------------- */

  function hookActions() {
    // Picking a hairstyle: the cursor goes as soon as one is chosen.
    on(document.getElementById('dressitems'), 'scroll', () => {
      if (isRunning() && STEPS[step].wait === 'hairstyle') hideCursor();
    }, true);

    // The Hair key in the dress up's own row of categories.
    on(document, 'click', (event) => {
      if (!isRunning() || STEPS[step].wait !== 'hair') return;
      const target = event.target instanceof Element ? event.target : null;
      const key = target ? target.closest('.screen-tab') : null;
      if (!key || key.getAttribute('data-dress-category') !== 'hair') return;
      setTimeout(() => {
        hideCursor();
        waiting = false;
        actionDone('hair');
      }, 60);
    }, true);

    // The Tasks key.
    on(document, 'click', (event) => {
      if (!isRunning() || STEPS[step].wait !== 'tasks-tab') return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest('#tasktab')) return;
      setTimeout(() => actionDone('tasks-tab'), 40);
    }, true);

    // The + Task key.
    on(document, 'click', (event) => {
      if (!isRunning() || STEPS[step].wait !== 'add-task') return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest('#addtask')) return;
      setTimeout(() => actionDone('add-task'), 40);
    }, true);

    // Return dismisses the keyboard and advances one prompt, not the form.
    // Only Save Task can finish this part, and subtasks keep their newlines.
    on(document.getElementById('tasktitle'), 'keydown', (event) => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      if (event.repeat) return;
      window.gameKeyboard?.hide();
      event.target.blur();
      if (!isRunning() || currentScreen !== 'tasks') return;
      const current = STEPS[step];
      if (current.wait === 'save-task') showCard(current);
      else if (current.wait === 'add-task' || ['#taskenergy', '#taskrepeat', '#tasksubtasks'].includes(current.target)) next();
    });

    // Saving the task closes the form and puts the list back.
    on(document.getElementById('taskform'), 'submit', () => {
      if (!isRunning() || STEPS[step].wait !== 'save-task') return;
      setTimeout(() => actionDone('save-task'), 60);
    }, true);

    // The shell's flower button opens the daily flower screen.
    on(document, 'click', (event) => {
      if (!isRunning() || STEPS[step].wait !== 'flowers') return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest('#console-flower')) return;
      setTimeout(() => actionDone('flowers'), 60);
    }, true);

    // Ending the shift is the player's own press. The capture listener marks
    // it before the button does its work, so the game is allowed to finish the
    // shift this once; nothing else can.
    on(document, 'click', (event) => {
      if (!isRunning() || STEPS[step].wait !== 'shift-end') return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest('#leavework')) return;
      shiftEndPressed = true;
      payoutPending = true;
    }, true);
    on(document, 'click', (event) => {
      if (!isRunning() || STEPS[step].wait !== 'shift-end') return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest('#leavework')) return;
      hideCursor();
      hideCard();
      unlock();
      awaitingCollect = true;
      payoutPending = false;
    });

    registerShiftPayout();

    // Logging out puts the walkthrough away; the next new player starts it
    // again from the first line.
    on(document, 'click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest('#settings-logout')) return;
      if (!isRunning()) return;
      step = -1;
      hideCursor();
      hideCard();
      unlock();
    }, true);
  }

  function wrapGame() {
    if (typeof game.startOnboardingDressUp === 'function') {
      window.startOnboardingDressUp = function () {
        game.startOnboardingDressUp.apply(this, arguments);
        if (shouldStart()) setTimeout(start, 350);
      };
    }
    if (typeof game.enterApp === 'function') {
      window.enterApp = function () {
        game.enterApp.apply(this, arguments);
        setTimeout(resume, 500);
      };
    }
    if (typeof game.chooseOnboardingItem === 'function') {
      window.chooseOnboardingItem = function (item) {
        game.chooseOnboardingItem.apply(this, arguments);
        if (isRunning() && STEPS[step].wait === 'hairstyle' &&
            typeof dressItemSlot === 'function' && dressItemSlot(item) === 'hair') {
          hideCursor();
          actionDone('hairstyle');
        }
      };
    }
    if (typeof game.finishOnboardingAvatar === 'function') {
      window.finishOnboardingAvatar = function () {
        game.finishOnboardingAvatar.apply(this, arguments);
        if (isRunning() && STEPS[step].wait === 'avatar-saved') {
          setTimeout(() => actionDone('avatar-saved'), 150);
        }
      };
    }
    if (typeof game.openPopup === 'function') {
      window.openPopup = function (id) {
        game.openPopup.apply(this, arguments);
        if (!isRunning()) return;
        const s = STEPS[step];
        if (s.wait === 'bookshelf' && popupOption('Read for fun')) {
          // The bookshelf menu is open, so the next two steps point at it.
          setTimeout(() => actionDone('bookshelf'), 60);
          return;
        }
        if (s.wait === 'door' && id === 'door') {
          // The door opens the focus form; the shortest focus is started for
          // the player, so the door leads straight to the work screen as the
          // tutorial promises.
          setTimeout(() => {
            if (!S || S.work) return;
            const minutes = (typeof LIFE_BALANCE === 'object' && LIFE_BALANCE &&
              LIFE_BALANCE.shiftMinMinutes) || 5;
            if (typeof startWork === 'function') startWork(minutes, false, 'gentle');
          }, 80);
        }
      };
    }
    if (typeof game.startWork === 'function') {
      window.startWork = function () {
        const shifted = game.startWork.apply(this, arguments);
        if (isRunning() && STEPS[step].wait === 'door' && S && S.work) {
          setTimeout(() => actionDone('door'), 120);
        }
        return shifted;
      };
    }
    if (typeof game.completeWork === 'function') {
      // While the pretend shift waits on End Shift, nothing else can finish it:
      // not the game's own tick, and not any other path. Only the player's own
      // press of End Shift ends the shift.
      window.completeWork = function () {
        if (isRunning() && STEPS[step].wait === 'shift-end' && !shiftEndPressed) return 0;
        shiftEndPressed = false;
        return game.completeWork.apply(this, arguments);
      };
    }
    if (typeof game.showWorkPayout === 'function') {
      window.showWorkPayout = function () {
        if (payoutPending && S && S.pendingWorkPayout) {
          // The pretend shift pays a fixed 100 coins.
          S.pendingWorkPayout = { coins: 100, baseCoins: 100, coinAwards: [], xp: 0 };
        }
        return game.showWorkPayout.apply(this, arguments);
      };
    }
    if (typeof game.maybeShowEnergyCheckIn === 'function') {
      // The morning check in belongs after the tutorial, not over it.
      window.maybeShowEnergyCheckIn = function () {
        if (isRunning()) return false;
        return game.maybeShowEnergyCheckIn.apply(this, arguments);
      };
    }
  }

  /* ---------------- start, resume and finish ---------------- */

  function start() {
    if (!shouldStart()) return;
    // A new save can start while an old run is still on screen (a log out and
    // sign up in the same page), so the old run is dropped first.
    if (isRunning()) {
      step = -1;
      hideCursor();
      hideCard();
      unlock();
    }
    showStep(0);
  }

  function resume() {
    if (!shouldResume() || isRunning()) return;
    let index = Math.floor(S.tutorialStep);
    if (index <= 5 && S.onboardingComplete === true) index = 6;
    if ((index === 13 || index === 14) && !S.work) index = 15;
    if (index <= 5) {
      // The sign up form is opened again so the outfit can still be picked.
      if (typeof game.startOnboardingDressUp === 'function') game.startOnboardingDressUp();
      setTimeout(() => showStep(index), 400);
      return;
    }
    showScreen(screenForStep(index));
    if (index >= 28 && index <= 29) {
      if (typeof selectCollectionTab === 'function') selectCollectionTab('flowers');
      renderCollectionScreen();
    }
    setTimeout(() => showStep(index), 500);
  }

  function finish() {
    if (S) {
      S.tutorialCompleted = true;
      delete S.tutorialStep;
      save();
    }
    step = -1;
    waiting = false;
    hideCursor();
    hideCard();
    unlock();
    if (overlay) overlay.classList.add('hidden');
  }

  function install() {
    // The frames are fetched now, so the very first tap shows the drawn hand
    // rather than a blank picture while they load.
    HAND_FRAMES.forEach((src) => {
      const image = new Image();
      image.src = src;
    });
    wrapGame();
    hookActions();
    // A new player's dress up may have been opened by the game's own boot,
    // before this script was loaded: the first line is started here too, so a
    // fresh guest still gets the walkthrough.
    setTimeout(() => {
      if (!shouldStart()) return;
      if (typeof currentScreen === 'string' && currentScreen === 'dressup') start();
    }, 500);
  }

  return { start, resume, finish, install, steps: STEPS };
})();

Tutorial.install();
