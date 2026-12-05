/* Weekly habit streak setup and daily progress. */
(() => {
  'use strict';

  // The goals a streak can be made from. "Create your own goal" is not one of
  // them: it is the last card in the chooser, with its own picture.
  const GOALS = [
    { id: 'reading', name: 'Read More', type: 'reading', task: 'Read your chapters for today.', books: 1, chapters: 12, periodWeeks: 4 },
    { id: 'water', name: 'Drink more water', type: 'water', task: 'Drink your daily water goal.', target: 8, unit: 'glasses' },
    { id: 'curfew', name: 'Set a Digital Curfew', type: 'curfew', task: 'Keep your phone away after curfew.', curfewTime: '22:00' },
    { id: 'breathwork', name: 'Practise 3 Minutes of Daily Breathwork', type: 'breathwork', task: 'Complete 3 minutes of heart breathing.' },
    { id: 'gratitude', name: 'End the Day with Daily Gratitude', type: 'gratitude', task: 'Write three things you are thankful for.' },
  ];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  // One picture per goal, each cut to itself in assets/streaks.
  const GOAL_ICONS = {
    reading: './assets/streaks/reading goal icon.png',
    water: './assets/streaks/drinking_more_water-Photoroom.png',
    curfew: './assets/streaks/phone_off_before_bed-Photoroom.png',
    breathwork: './assets/streaks/breathing_exercises-Photoroom.png',
    gratitude: './assets/streaks/daily_gratitudes-Photoroom.png',
    custom: './assets/streaks/custom_goal-Photoroom.png',
  };
  const BREATH_SECONDS = 180;
  // The breathing loop: 192 pictures of the heart filling and emptying, all cut on
  // the same 512 x 512 canvas, shown at 12 frames a second.
  const BREATH_FRAME_DIR = './assets/streaks/Breathing Heart Animation Frames/';
  const BREATH_FRAME_COUNT = 192;
  const BREATH_FPS = 12;
  const breathFrames = [];
  let breathFramesLoading = false;
  let pageOpen = false;
  let setupDraft = null;
  let choosingGoal = false;
  let breathTimer = null;
  let breathAnimation = 0;
  let reminderTimer = null;
  let curfewTimer = null;
  let scheduledCurfewKey = '';
  let giftVideo = null;
  let giftStillImage = null;
  let giftAnimationFrame = 0;
  let giftVideoFailed = false;
  // Only show an action box for today's goal.
  const SHOW_ALL_DAY_BOXES = false;

  const state = () => (typeof S === 'undefined' ? null : S);
  const $ = (selector) => document.querySelector(selector);

  function todayKey(date = new Date()) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }

  function weekStartDate(date = new Date()) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    return start;
  }

  // The week runs Monday first, matching weekStartDate/dateForIndex.
  const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  function weekDayIndex(date = new Date()) {
    return (date.getDay() + 6) % 7;
  }

  function dateForIndex(index, date = new Date()) {
    const result = weekStartDate(date);
    result.setDate(result.getDate() + index);
    return result;
  }

  function getStreak() {
    const current = state();
    if (!current) return null;
    const start = todayKey(weekStartDate());
    let streak = current.habitStreak;
    if (!streak || typeof streak !== 'object' || Array.isArray(streak)) {
      streak = { goal: null, weekStart: start, days: {}, history: [] };
      current.habitStreak = streak;
    }
    streak.days = streak.days && typeof streak.days === 'object' && !Array.isArray(streak.days) ? streak.days : {};
    streak.history = Array.isArray(streak.history) ? streak.history : [];
    if (streak.weekStart !== start) {
      if (streak.weekStart) {
        const completed = Object.values(streak.days).filter((day) => day && day.status === 'complete').length;
        streak.history.push({ weekStart: streak.weekStart, completed, goalDays: streak.goal ? streak.goal.daysPerWeek : 0 });
        if (streak.history.length > 26) streak.history.shift();
      }
      streak.weekStart = start;
      streak.days = {};
    }
    // The protein and step-count streaks are no longer offered, so a save that
    // still holds one goes back to the chooser rather than carrying a goal that
    // cannot be picked.
    if (streak.goal && (streak.goal.id === 'protein' || streak.goal.type === 'protein' ||
        streak.goal.id === 'steps' || streak.goal.type === 'steps')) {
      streak.goal = null;
    }
    if (streak.goal && typeof streak.goal === 'object') {
      streak.goal.daysPerWeek = Math.max(3, Math.min(7, Math.floor(Number(streak.goal.daysPerWeek) || 3)));
      streak.goal.startDay = streak.goal.startDay || todayKey();
      if (streak.goal.type === 'reading') {
        streak.goal.books = Math.max(1, Math.min(99, Math.floor(Number(streak.goal.books) || 1)));
        streak.goal.chapters = Math.max(1, Math.min(9999, Math.floor(Number(streak.goal.chapters) || 1)));
        streak.goal.periodWeeks = Math.max(1, Math.min(52, Math.floor(Number(streak.goal.periodWeeks) || 1)));
        streak.goal.chaptersRead = Math.max(0, Math.min(streak.goal.chapters, Math.floor(Number(streak.goal.chaptersRead) || 0)));
        streak.goal.task = readingTaskText(streak.goal);
      }
    }
    return streak;
  }

  function dayRecord(streak, dateKey, create = false) {
    if (!streak || !streak.days) return null;
    if (!streak.days[dateKey] && create) streak.days[dateKey] = { status: 'pending', value: 0 };
    return streak.days[dateKey] || null;
  }

  function parseTime(value) {
    const parts = String(value || '22:00').split(':').map(Number);
    return (parts[0] || 0) * 60 + (parts[1] || 0);
  }

  function currentMinutes(date = new Date()) {
    return date.getHours() * 60 + date.getMinutes();
  }

  function completedCount(streak) {
    return Object.values(streak.days).filter((record) => record && record.status === 'complete').length;
  }

  const DAY_MS = 24 * 60 * 60 * 1000;

  // A saved day key ("2024-5-6") back to its date.
  function dateFromKey(key) {
    const parts = String(key || '').split('-').map(Number);
    if (parts.length < 3 || !parts[0]) return new Date();
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function startOfToday(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  /* ---------------- reading goal ---------------- */

  // A reading goal is a number of books, the chapters in all of them, and the
  // weeks to read them in. What is left of the chapters is shared between the
  // reading days still to come, so a day that is skipped hands its chapters to
  // the days after it rather than breaking the plan.

  function readingTotal(goal) {
    return Math.max(0, Math.floor(Number(goal && goal.chapters) || 0));
  }

  function readingRead(goal) {
    return Math.max(0, Math.floor(Number(goal && goal.chaptersRead) || 0));
  }

  function readingRemaining(goal) {
    return Math.max(0, readingTotal(goal) - readingRead(goal));
  }

  function readingBooks(goal) {
    return Math.max(1, Math.min(99, Math.floor(Number(goal && goal.books) || 1)));
  }

  function readingWeeks(goal) {
    return Math.max(1, Math.min(52, Math.floor(Number(goal && goal.periodWeeks) || 1)));
  }

  // The last day of the plan: the Sunday of its last week.
  function readingPlanEnd(goal) {
    const end = weekStartDate(dateFromKey(goal && goal.startDay));
    end.setDate(end.getDate() + readingWeeks(goal) * 7 - 1);
    return end;
  }

  // The weeks still to read in, this one included. A plan whose weeks have all
  // gone by runs on a week at a time until the chapters are finished.
  function readingWeeksLeft(goal, date = new Date()) {
    const weeks = Math.ceil((readingPlanEnd(goal) - startOfToday(date)) / DAY_MS / 7);
    return Math.max(1, weeks);
  }

  // The reading days still to come: the days a week asked for, for each week
  // left, less the days of this week that are already done or gone.
  function readingDaysLeft(goal, streak, date = new Date()) {
    const perWeek = Math.max(1, Math.min(7, Math.floor(Number(goal && goal.daysPerWeek) || 3)));
    const days = streak && streak.days ? Object.values(streak.days) : [];
    const used = days.filter((record) => record && (record.status === 'complete' || record.status === 'missed')).length;
    return Math.max(1, readingWeeksLeft(goal, date) * perWeek - used);
  }

  // How many chapters today asks for.
  function readingDailyQuota(goal, streak, date = new Date()) {
    const remaining = readingRemaining(goal);
    if (remaining <= 0) return 0;
    return Math.max(1, Math.min(remaining, Math.ceil(remaining / readingDaysLeft(goal, streak, date))));
  }

  // Which book and chapter the reader is on, from the chapters read so far.
  function readingPlace(goal) {
    const books = readingBooks(goal);
    const total = readingTotal(goal);
    const read = Math.min(total, readingRead(goal));
    const perBook = Math.max(1, Math.ceil(total / books));
    const book = Math.min(books, Math.floor(read / perBook) + 1);
    const chaptersInBook = Math.max(1, Math.min(perBook, total - (book - 1) * perBook));
    const chapter = Math.max(1, Math.min(chaptersInBook, read - (book - 1) * perBook + 1));
    return { book, books, chapter, chaptersInBook };
  }

  function readingTaskText(goal) {
    const books = readingBooks(goal);
    const chapters = Math.max(1, readingTotal(goal));
    const weeks = readingWeeks(goal);
    return 'Read ' + chapters + (chapters === 1 ? ' chapter' : ' chapters') + ' across ' + books +
      (books === 1 ? ' book' : ' books') + ' in ' + weeks + (weeks === 1 ? ' week' : ' weeks') + '.';
  }

  function saveState() {
    if (typeof save === 'function') save();
  }

  function processTransitions(showAlerts) {
    const streak = getStreak();
    if (!streak || !streak.goal) return;
    const goal = streak.goal;
    const currentDate = new Date();
    const currentIndex = weekDayIndex(currentDate);
    const yesterday = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
    yesterday.setDate(yesterday.getDate() - 1);
    let changed = false;

    for (let index = 0; index < currentIndex; index++) {
      const dateKey = todayKey(dateForIndex(index, currentDate));
      if (dateKey < goal.startDay) continue;
      let record = dayRecord(streak, dateKey);
      if (!record || record.status === 'pending') {
        record = record || { status: 'pending', value: 0 };
        if (goal.type === 'curfew' && dateKey === todayKey(yesterday)) {
          record.status = 'complete';
          record.completedAt = Date.now();
          record.giftPending = true;
          if (typeof grantPlayerXP === 'function') grantPlayerXP(10);
          syncHabitGoal(dateKey);
          if (typeof updateUI === 'function') updateUI();
        } else {
          record.status = 'missed';
        }
        streak.days[dateKey] = record;
        changed = true;
      }
    }

    const today = todayKey(currentDate);
    if (goal.type === 'curfew' && today >= goal.startDay) {
      const record = dayRecord(streak, today, true);
      if (record.status === 'pending' && currentMinutes(currentDate) >= parseTime(goal.curfewTime)) {
        record.status = 'missed';
        record.reason = 'curfew';
        record.missedAt = Date.now();
        changed = true;
        if (showAlerts && !record.curfewAlertShown) {
          record.curfewAlertShown = true;
          setTimeout(showCurfewFailure, 0);
        }
      }
    }

    if (changed) saveState();
  }

  function openPage() {
    if (!state() || state().work) return;
    if (typeof showScreen === 'function') showScreen('streaks');
    pageOpen = true;
    $('#weekly-streak-page').classList.remove('hidden');
    processTransitions(true);
    renderPage();
    showPendingGift();
    const streak = getStreak();
    if (streak && streak.goal && streak.goal.type === 'curfew') scheduleCurfewChecks();
  }

  function closePage(returnToRoom = true) {
    if (!pageOpen) return;
    pageOpen = false;
    $('#weekly-streak-page').classList.add('hidden');
    stopBreathAnimation();
    stopGiftAnimation();
    closeGiftModal();
    closeChangeGoalConfirm();
    if (returnToRoom && typeof currentScreen !== 'undefined' && currentScreen === 'streaks' && typeof showScreen === 'function') showScreen('room');
  }

  // Each goal's picture is fetched once and kept. Until it arrives the card stays
  // blank; the load handler redraws the chooser as soon as a picture is in.
  const goalIconImages = new Map();

  function goalIconImage(goalId) {
    const src = GOAL_ICONS[goalId];
    if (!src) return null;
    let entry = goalIconImages.get(goalId);
    if (!entry) {
      const image = new Image();
      entry = { image, state: 'loading' };
      image.addEventListener('load', () => {
        entry.state = 'ready';
        if (pageOpen && !setupDraft) renderPage();
      });
      image.addEventListener('error', () => { entry.state = 'missing'; });
      image.src = src;
      goalIconImages.set(goalId, entry);
    }
    return entry;
  }

  function drawContainedIcon(source, context, width, height) {
    const sourceWidth = source.naturalWidth || source.width;
    const sourceHeight = source.naturalHeight || source.height;
    if (!sourceWidth || !sourceHeight) return;
    const scale = Math.min(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    context.drawImage(source, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
  }

  function trimIconToOpaqueBounds(canvas, context) {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    let left = canvasWidth;
    let top = canvasHeight;
    let right = -1;
    let bottom = -1;
    for (let y = 0; y < canvasHeight; y++) {
      for (let x = 0; x < canvasWidth; x++) {
        if (data[(y * canvasWidth + x) * 4 + 3] < 8) continue;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
    if (right < left || bottom < top) return;
    const iconWidth = right - left + 1;
    const iconHeight = bottom - top + 1;
    if (iconWidth === canvasWidth && iconHeight === canvasHeight) return;
    const trimmed = document.createElement('canvas');
    trimmed.width = iconWidth;
    trimmed.height = iconHeight;
    const trimmedContext = trimmed.getContext('2d');
    if (!trimmedContext) return;
    trimmedContext.imageSmoothingEnabled = false;
    trimmedContext.drawImage(canvas, left, top, iconWidth, iconHeight, 0, 0, iconWidth, iconHeight);
    const scale = Math.min(canvasWidth / iconWidth, canvasHeight / iconHeight);
    const drawWidth = iconWidth * scale;
    const drawHeight = iconHeight * scale;
    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.imageSmoothingEnabled = false;
    context.drawImage(trimmed, (canvasWidth - drawWidth) / 2, (canvasHeight - drawHeight) / 2, drawWidth, drawHeight);
  }

  function cleanIconPixels(canvas, context, gentleEdge) {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    // Each streak icon is a cut-out with real alpha, so only a colour fringe
    // within a pixel or two of the edge is faded and the picture is trimmed to
    // what is actually painted. A file without alpha takes the key below.
    if (gentleEdge && typeof gentleChromaEdgePass === 'function') {
      gentleChromaEdgePass(data, canvas.width, canvas.height);
      context.putImageData(pixels, 0, 0);
      trimIconToOpaqueBounds(canvas, context);
      return;
    }
    for (let index = 0; index < data.length; index += 4) {
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const greenExcess = Math.min(green - red, green - blue);
      if (greenExcess > 24 && green > 60) {
        data[index + 3] = 0;
      } else if (greenExcess > 6 && green > 60) {
        data[index + 3] = Math.round(data[index + 3] * (1 - (greenExcess - 6) / 18));
        if (green > red && green > blue) data[index + 1] = Math.max(red, blue);
      }
    }
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const isWhitish = (offset) => {
      if (data[offset + 3] < 8) return false;
      const red = data[offset];
      const green = data[offset + 1];
      const blue = data[offset + 2];
      return Math.min(red, green, blue) > 196 && Math.max(red, green, blue) - Math.min(red, green, blue) < 40;
    };
    const stack = [];
    const visited = new Uint8Array(canvasWidth * canvasHeight);
    const push = (x, y) => {
      if (x < 0 || y < 0 || x >= canvasWidth || y >= canvasHeight) return;
      const index = y * canvasWidth + x;
      if (visited[index]) return;
      visited[index] = 1;
      stack.push(x, y);
    };
    for (let x = 0; x < canvasWidth; x++) { push(x, 0); push(x, canvasHeight - 1); }
    for (let y = 0; y < canvasHeight; y++) { push(0, y); push(canvasWidth - 1, y); }
    while (stack.length) {
      const y = stack.pop();
      const x = stack.pop();
      const offset = (y * canvasWidth + x) * 4;
      if (data[offset + 3] >= 8) {
        if (!isWhitish(offset)) continue;
        data[offset + 3] = 0;
      }
      push(x + 1, y);
      push(x - 1, y);
      push(x, y + 1);
      push(x, y - 1);
    }
    let left = canvasWidth;
    let top = canvasHeight;
    let right = -1;
    let bottom = -1;
    for (let y = 0; y < canvasHeight; y++) {
      for (let x = 0; x < canvasWidth; x++) {
        if (data[(y * canvasWidth + x) * 4 + 3] < 8) continue;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
    context.putImageData(pixels, 0, 0);
    if (right < left || bottom < top) return;
    const iconWidth = right - left + 1;
    const iconHeight = bottom - top + 1;
    if (iconWidth === canvasWidth && iconHeight === canvasHeight) return;
    const trimmed = document.createElement('canvas');
    trimmed.width = iconWidth;
    trimmed.height = iconHeight;
    const trimmedContext = trimmed.getContext('2d');
    if (!trimmedContext) return;
    trimmedContext.imageSmoothingEnabled = false;
    trimmedContext.drawImage(canvas, left, top, iconWidth, iconHeight, 0, 0, iconWidth, iconHeight);
    const scale = Math.min(canvasWidth / iconWidth, canvasHeight / iconHeight);
    const drawWidth = iconWidth * scale;
    const drawHeight = iconHeight * scale;
    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.imageSmoothingEnabled = false;
    context.drawImage(trimmed, (canvasWidth - drawWidth) / 2, (canvasHeight - drawHeight) / 2, drawWidth, drawHeight);
  }

  function drawGoalIcon(canvas, goalId) {
    if (!canvas) return;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = false;
    const entry = goalIconImage(goalId);
    if (!entry || entry.state !== 'ready' || !entry.image.naturalWidth) return;
    drawContainedIcon(entry.image, context, canvas.width, canvas.height);
    const gentle = typeof sourceImageHasRealAlpha === 'function' && sourceImageHasRealAlpha(entry.image);
    cleanIconPixels(canvas, context, gentle);
  }

  function renderPage() {
    const root = $('#weekly-streak-content');
    const streak = getStreak();
    if (!root || !streak) return;
    processTransitions(false);
    root.innerHTML = '';
    if (setupDraft) {
      renderSetup(root);
      return;
    }
    if (choosingGoal || !streak.goal) {
      renderGoalChoices(root);
      return;
    }
    // A reading goal ends by itself once its last chapter is read.
    if (streak.goal.type === 'reading' && readingRemaining(streak.goal) <= 0) {
      renderReadingFinished(root, streak);
      return;
    }
    renderWeeklyOverview(root, streak);
    scheduleCurfewChecks();
  }

  function renderGoalChoices(root) {
    if (!root) return;
    root.innerHTML = '';
    const heading = document.createElement('h2');
    heading.className = 'weekly-streak-heading';
    heading.textContent = 'Create a new habit streak!';
    const prompt = document.createElement('p');
    prompt.className = 'weekly-streak-copy';
    prompt.textContent = 'What would you like to work on?';
    const grid = document.createElement('div');
    grid.className = 'weekly-streak-goals';
    GOALS.forEach((goal) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'weekly-streak-goal-card';
      button.dataset.streakChoice = goal.id;
      button.setAttribute('aria-label', goal.name);
      const canvas = document.createElement('canvas');
      canvas.width = 120;
      canvas.height = 94;
      drawGoalIcon(canvas, goal.id);
      const label = document.createElement('span');
      label.textContent = goal.name;
      button.append(canvas, label);
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        choosingGoal = false;
        setupDraft = { ...goal, daysPerWeek: 3, custom: false };
        renderSetup(root);
      });
      grid.appendChild(button);
    });
    // The custom goal is the last card, with its own picture.
    const custom = document.createElement('button');
    custom.type = 'button';
    custom.className = 'weekly-streak-goal-card weekly-streak-custom-goal';
    custom.dataset.streakCustomGoal = 'true';
    custom.setAttribute('aria-label', 'Create your own goal');
    const customIcon = document.createElement('canvas');
    customIcon.width = 120;
    customIcon.height = 94;
    drawGoalIcon(customIcon, 'custom');
    const customLabel = document.createElement('span');
    customLabel.textContent = 'Create your own goal';
    custom.append(customIcon, customLabel);
    custom.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      choosingGoal = false;
      setupDraft = { id: 'custom', type: 'check', name: '', task: '', daysPerWeek: 3, target: 1, custom: true };
      renderSetup(root);
    });
    grid.appendChild(custom);
    root.append(heading, prompt, grid);
  }

  function makeField(labelText, input) {
    const label = document.createElement('label');
    label.appendChild(document.createTextNode(labelText));
    label.appendChild(input);
    return label;
  }

  function makeNumberStepper(value, min, max, name) {
    const stepper = document.createElement('div');
    stepper.className = 'weekly-streak-stepper';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.setAttribute('aria-label', 'Decrease ' + name);
    const input = document.createElement('input');
    input.type = 'number';
    input.name = name;
    input.min = String(min);
    input.max = String(max);
    input.step = '1';
    input.value = String(value);
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', 'Increase ' + name);
    const adjust = (amount) => {
      const current = Number(input.value) || min;
      input.value = String(Math.max(min, Math.min(max, current + amount)));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    };
    minus.addEventListener('click', () => adjust(-1));
    plus.addEventListener('click', () => adjust(1));
    stepper.append(minus, input, plus);
    return stepper;
  }


  function readDraft(form, draft) {
    const name = form.querySelector('[name="goalName"]');
    const task = form.querySelector('[name="dailyTask"]');
    const target = form.querySelector('[name="target"]');
    const unit = form.querySelector('[name="unit"]');
    const curfew = form.querySelector('[name="curfewTime"]');
    const days = form.querySelector('[name="daysPerWeek"]');
    const books = form.querySelector('[name="books"]');
    const chapters = form.querySelector('[name="chapters"]');
    const periodWeeks = form.querySelector('[name="periodWeeks"]');
    if (name) draft.name = name.value.trim();
    if (task) draft.task = task.value.trim();
    if (target) draft.target = Math.max(1, Number(target.value) || 1);
    if (unit) draft.unit = unit.value;
    if (curfew) draft.curfewTime = curfew.value || '22:00';
    if (days) draft.daysPerWeek = Math.max(3, Math.min(7, Number(days.value) || 3));
    if (books) draft.books = Math.max(1, Math.min(99, Math.floor(Number(books.value) || 1)));
    if (chapters) draft.chapters = Math.max(1, Math.min(9999, Math.floor(Number(chapters.value) || 1)));
    if (periodWeeks) draft.periodWeeks = Math.max(1, Math.min(52, Math.floor(Number(periodWeeks.value) || 1)));
    return draft;
  }

  function renderSetup(root) {
    const draft = setupDraft;
    if (!draft) return renderGoalChoices(root);
    root.innerHTML = '';
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'weekly-streak-back';
    back.dataset.streakBackToChoices = 'true';
    back.textContent = '← Choose a goal';
    back.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      setupDraft = null;
      choosingGoal = true;
      renderGoalChoices(root);
    });
    const heading = document.createElement('h2');
    heading.className = 'weekly-streak-heading';
    heading.textContent = draft.custom ? 'Create your own goal' : draft.name;
    const prompt = document.createElement('p');
    prompt.className = 'weekly-streak-copy';
    prompt.textContent = 'Choose how many days each week you want to work on this streak.';
    const form = document.createElement('form');
    form.className = 'weekly-streak-form';

    if (draft.custom) {
      const nameInput = document.createElement('input');
      nameInput.name = 'goalName'; nameInput.maxLength = 48; nameInput.required = true;
      nameInput.value = draft.name || '';
      form.appendChild(makeField('Goal name', nameInput));

      const typeSelect = document.createElement('select');
      typeSelect.name = 'customType';
      [['count', 'Number goal with counter'], ['write', 'Write a response'], ['check', 'Mark complete']].forEach(([value, label]) => {
        const option = document.createElement('option'); option.value = value; option.textContent = label;
        typeSelect.appendChild(option);
      });
      typeSelect.value = draft.type;
      form.appendChild(makeField('How should each day work?', typeSelect));

      const taskInput = document.createElement('textarea');
      taskInput.name = 'dailyTask'; taskInput.maxLength = 140; taskInput.required = true;
      taskInput.value = draft.task || '';
      form.appendChild(makeField('What will you do each day?', taskInput));

      const typeFields = document.createElement('div');
      typeFields.className = 'weekly-streak-type-fields';
      form.appendChild(typeFields);
      const drawTypeFields = () => {
        typeFields.innerHTML = '';
        if (draft.type === 'count') {
          typeFields.appendChild(makeField('Daily number goal', makeNumberStepper(draft.target || 1, 1, 999999, 'target')));
        }
      };
      drawTypeFields();
      typeSelect.addEventListener('change', () => {
        readDraft(form, draft);
        draft.type = typeSelect.value;
        drawTypeFields();
      });
    } else if (draft.type === 'reading') {
      // The plan: the books, every chapter in them, and the weeks to read them
      // in. The chapters are shared out a day at a time from there.
      form.appendChild(makeField('How many books', makeNumberStepper(draft.books || 1, 1, 99, 'books')));
      form.appendChild(makeField('Chapters in total', makeNumberStepper(draft.chapters || 12, 1, 999, 'chapters')));
      form.appendChild(makeField('Read them over (weeks)', makeNumberStepper(draft.periodWeeks || 4, 1, 52, 'periodWeeks')));
      const readingNote = document.createElement('p');
      readingNote.className = 'weekly-streak-note';
      form.appendChild(readingNote);
      const updateReadingNote = () => {
        readDraft(form, draft);
        const chapters = Math.max(1, Number(draft.chapters) || 1);
        const weeks = Math.max(1, Number(draft.periodWeeks) || 1);
        const perWeek = Math.max(1, Math.min(7, Number(draft.daysPerWeek) || 3));
        const perDay = Math.max(1, Math.ceil(chapters / (weeks * perWeek)));
        readingNote.textContent = 'About ' + perDay + (perDay === 1 ? ' chapter' : ' chapters') +
          ' on each of ' + perWeek + ' days a week, for ' + weeks + (weeks === 1 ? ' week' : ' weeks') + '.';
      };
      updateReadingNote();
      form.addEventListener('change', updateReadingNote);
    } else if (draft.type === 'water') {
      form.appendChild(makeField('Daily water goal', makeNumberStepper(draft.target || 8, 1, 100, 'target')));
      const unit = document.createElement('select'); unit.name = 'unit';
      [['glasses', 'Glasses'], ['bottles', 'Bottles'], ['litres', 'Litres']].forEach(([value, label]) => {
        const option = document.createElement('option'); option.value = value; option.textContent = label; unit.appendChild(option);
      });
      unit.value = draft.unit || 'glasses';
      form.appendChild(makeField('Measure water in', unit));
    } else if (draft.type === 'curfew') {
      const time = document.createElement('input'); time.type = 'time'; time.name = 'curfewTime'; time.value = draft.curfewTime || '22:00'; time.required = true;
      form.appendChild(makeField('Curfew time', time));
      const reminder = document.createElement('button');
      reminder.type = 'button';
      reminder.className = 'weekly-streak-reminder';
      reminder.textContent = 'Set a reminder';
      reminder.addEventListener('click', requestCurfewReminderPermission);
      form.appendChild(reminder);
    } else {
      const note = document.createElement('p'); note.className = 'weekly-streak-note';
      note.textContent = draft.type === 'breathwork' ? 'The daily breathing session lasts 3 minutes.' : 'Write three things you are thankful for each day.';
      form.appendChild(note);
    }

    const daysSelect = document.createElement('select');
    daysSelect.name = 'daysPerWeek';
    for (let days = 3; days <= 7; days++) {
      const option = document.createElement('option'); option.value = String(days); option.textContent = days + ' days per week';
      daysSelect.appendChild(option);
    }
    daysSelect.value = String(draft.daysPerWeek || 3);
    form.appendChild(makeField('Weekly target', daysSelect));

    const actions = document.createElement('div');
    actions.className = 'weekly-streak-form-actions';
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Cancel';
    cancel.addEventListener('click', () => { setupDraft = null; choosingGoal = true; renderGoalChoices(root); });
    const create = document.createElement('button'); create.type = 'submit'; create.className = 'primary'; create.textContent = 'Create streak';
    actions.append(cancel, create);
    form.appendChild(actions);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      readDraft(form, draft);
      if (draft.custom) draft.type = typeSelectValue(form);
      if (!draft.name || !draft.daysPerWeek) return;
      if (draft.custom && !draft.task) return;
      const current = getStreak();
      current.goal = {
        id: draft.id,
        type: draft.type,
        name: draft.name,
        task: draft.task || defaultTask(draft.type),
        target: Number(draft.target) || 0,
        unit: draft.unit || '',
        curfewTime: draft.curfewTime || '22:00',
        daysPerWeek: Math.max(3, Math.min(7, Number(draft.daysPerWeek) || 3)),
        startDay: todayKey(),
      };
      current.days = {};
      // The reading plan keeps its own counts, so they travel with the goal.
      if (current.goal.type === 'reading') {
        current.goal.books = Math.max(1, Math.min(99, Math.floor(Number(draft.books) || 1)));
        current.goal.chapters = Math.max(1, Math.min(9999, Math.floor(Number(draft.chapters) || 1)));
        current.goal.periodWeeks = Math.max(1, Math.min(52, Math.floor(Number(draft.periodWeeks) || 1)));
        current.goal.chaptersRead = 0;
        current.goal.finishedAt = 0;
        current.goal.task = readingTaskText(current.goal);
      }
      setupDraft = null;
      choosingGoal = false;
      saveState();
      if (current.goal.type === 'curfew') requestReminderPermission();
      processTransitions(true);
      scheduleCurfewChecks();
      renderPage();
    });
    root.append(back, heading, prompt, form);
  }

  function typeSelectValue(form) {
    const select = form.querySelector('[name="customType"]');
    return select ? select.value : 'check';
  }

  function defaultTask(type) {
    return ({
      count: 'Complete your daily number goal.', write: 'Write your daily response.', check: 'Complete this goal today.',
      water: 'Drink your daily water goal.', curfew: 'Keep your phone away after curfew.',
      reading: 'Read your chapters for today.',
      breathwork: 'Complete 3 minutes of heart breathing.', gratitude: 'Write three things you are thankful for.',
    })[type] || 'Complete your daily goal.';
  }

  function renderWeeklyOverview(root, streak) {
    const goal = streak.goal;
    const heading = document.createElement('h2');
    heading.className = 'weekly-streak-heading';
    heading.textContent = goal.name;
    const description = document.createElement('p');
    description.className = 'weekly-streak-copy';
    description.textContent = goal.task;
    const count = completedCount(streak);
    const progress = document.createElement('div');
    progress.className = 'weekly-streak-progress';
    const summary = document.createElement('strong');
    // A reading goal counts the chapters read; every other goal counts its days.
    summary.textContent = goal.type === 'reading'
      ? readingRead(goal) + ' / ' + readingTotal(goal) + ' chapters read'
      : count + ' / 7 days completed';
    const target = document.createElement('span');
    target.textContent = ' · Weekly aim: ' + goal.daysPerWeek + ' days' + (count >= goal.daysPerWeek ? ' · target reached!' : '');
    const change = document.createElement('button');
    change.type = 'button';
    change.className = 'weekly-streak-change';
    change.textContent = 'Change goal';
    change.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      showChangeGoalConfirm();
    });
    progress.append(summary, target);
    const days = document.createElement('div');
    days.className = 'weekly-streak-days';
    const today = new Date();
    const todayIndex = weekDayIndex(today);
    for (let index = 0; index < 7; index++) {
      const dayDate = dateForIndex(index, today);
      const dateKey = todayKey(dayDate);
      const record = dayRecord(streak, dateKey);
      const beforeStart = dateKey < goal.startDay;
      const isFuture = index > todayIndex;
      const status = beforeStart ? 'not-started' : isFuture ? 'locked' : record ? record.status : 'pending';
      const card = document.createElement('article');
      card.className = 'weekly-streak-day ' + (status === 'pending' && index === todayIndex ? 'today' : status);
      // The day's name leads each box, big and bold, with the date under it. The
      // pair stays at the top of the box while its contents scroll past.
      const head = document.createElement('div');
      head.className = 'weekly-streak-day-head';
      const dayName = document.createElement('span');
      dayName.className = 'weekly-streak-day-name';
      dayName.textContent = DAY_NAMES[index];
      const dayNumber = document.createElement('span'); dayNumber.className = 'weekly-streak-day-date'; dayNumber.textContent = String(dayDate.getDate());
      head.append(dayName, dayNumber);
      const mark = document.createElement('span'); mark.className = 'weekly-streak-day-mark';
      if (status === 'complete') {
        mark.classList.add('is-check');
        mark.setAttribute('aria-label', 'Completed');
      } else if (status === 'missed') {
        mark.classList.add('is-cross');
        mark.setAttribute('aria-label', 'Missed');
      } else {
        mark.textContent = status === 'not-started' ? '—' : '';
        if (status === 'locked') mark.setAttribute('aria-label', 'Future day');
      }
      card.append(head, mark);
      if (status === 'complete' || status === 'missed') {
        mark.classList.add('is-placeholder');
        const content = document.createElement('div');
        content.className = 'weekly-streak-day-content weekly-streak-result-content' + (goal.type === 'curfew' ? ' weekly-streak-curfew-content' : '');
        const result = document.createElement('span');
        result.className = 'weekly-streak-day-mark ' + (status === 'complete' ? 'is-check' : 'is-cross') + ' weekly-streak-result-mark';
        result.setAttribute('aria-label', status === 'complete' ? 'Completed' : 'Goal failed');
        content.appendChild(result);
        card.appendChild(content);
      } else if (SHOW_ALL_DAY_BOXES || (index === todayIndex && status === 'pending' && dateKey >= goal.startDay)) {
        const content = document.createElement('div');
        content.className = 'weekly-streak-day-content' + (goal.type === 'curfew' ? ' weekly-streak-curfew-content' : '');
        renderDailyAction(content, goal, record || dayRecord(streak, dateKey, true), dateKey);
        card.appendChild(content);
      }
      days.appendChild(card);
    }
    const board = document.createElement('div');
    board.className = 'weekly-streak-board';
    const frame = document.createElement('div');
    frame.className = 'weekly-streak-board-frame';
    frame.append(days);
    board.appendChild(frame);
    const note = document.createElement('p');
    note.className = 'weekly-streak-note';
    note.textContent = 'Complete your daily goal in today’s box. Future days unlock as the week goes on.';
    // Change goal sits at the foot of the page, on the right.
    const footer = document.createElement('div');
    footer.className = 'weekly-streak-footer';
    footer.appendChild(change);
    // Where the reading is up to, and what one day asks for.
    let readingLine = null;
    if (goal.type === 'reading') {
      const place = readingPlace(goal);
      const quota = readingDailyQuota(goal, streak);
      const weeksLeft = readingWeeksLeft(goal);
      readingLine = document.createElement('p');
      readingLine.className = 'weekly-streak-note';
      readingLine.textContent = 'Book ' + place.book + ' of ' + place.books + ' · chapter ' + place.chapter +
        ' of ' + place.chaptersInBook + ' · ' + quota + (quota === 1 ? ' chapter' : ' chapters') + ' a day · ' +
        weeksLeft + (weeksLeft === 1 ? ' week' : ' weeks') + ' left';
    }
    if (goal.type === 'water') root.append(heading, progress, board, note, footer);
    else if (readingLine) root.append(heading, description, progress, readingLine, board, note, footer);
    else root.append(heading, description, progress, board, note, footer);
  }

  // The last chapter read ends the reading streak. The page says so and offers
  // the chooser again, which is the only way this goal ever comes to an end.
  function renderReadingFinished(root, streak) {
    const goal = streak.goal;
    if (!goal.finishedAt) {
      goal.finishedAt = Date.now();
      saveState();
    }
    root.innerHTML = '';
    const heading = document.createElement('h2');
    heading.className = 'weekly-streak-heading';
    heading.textContent = 'You finished your books!';
    const description = document.createElement('p');
    description.className = 'weekly-streak-copy';
    description.textContent = readingTaskText(goal);
    const progress = document.createElement('div');
    progress.className = 'weekly-streak-progress';
    const summary = document.createElement('strong');
    summary.textContent = readingRead(goal) + ' / ' + readingTotal(goal) + ' chapters read';
    const target = document.createElement('span');
    target.textContent = ' · ' + completedCount(streak) + ' / 7 days this week';
    progress.append(summary, target);
    const note = document.createElement('p');
    note.className = 'weekly-streak-note';
    note.textContent = 'This reading streak is complete. Start a new one whenever you are ready.';
    const footer = document.createElement('div');
    footer.className = 'weekly-streak-footer';
    const start = document.createElement('button');
    start.type = 'button';
    start.className = 'weekly-streak-change';
    start.textContent = 'Start a new streak';
    start.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const current = getStreak();
      if (current) {
        current.goal = null;
        current.days = {};
      }
      setupDraft = null;
      choosingGoal = true;
      saveState();
      renderPage();
    });
    footer.appendChild(start);
    root.append(heading, description, progress, note, footer);
  }

  function appendText(parent, text, className) {
    const node = document.createElement('p');
    if (className) node.className = className;
    node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function syncHabitGoal(dateKey) {
    const streak = getStreak();
    if (!streak || !streak.goal || !window.lifeGoals || typeof window.lifeGoals.onHabitProgress !== 'function') return;
    const record = dayRecord(streak, dateKey, true);
    if (record) window.lifeGoals.onHabitProgress(streak.goal, record, dateKey);
  }

  function bindDayStepper(parent, record, field, min, max, dateKey) {
    const stepper = makeNumberStepper(Number(record[field]) || min, min, max, field);
    const input = stepper.querySelector('input');
    input.addEventListener('change', () => {
      record[field] = Math.max(min, Math.min(max, Number(input.value) || min));
      input.value = String(record[field]);
      saveState();
      if (dateKey) syncHabitGoal(dateKey);
    });
    parent.appendChild(stepper);
    return input;
  }

  function renderDailyAction(parent, goal, record, dateKey) {
    if (goal.type === 'reading') {
      // Today's chapters. What is left of the books is shared between the days
      // still to read in, so this number rises when a day is skipped.
      const quota = readingDailyQuota(goal, getStreak(), dateFromKey(dateKey));
      const place = readingPlace(goal);
      appendText(parent, 'Read ' + quota + (quota === 1 ? ' chapter' : ' chapters') + ' today', 'weekly-streak-day-prompt');
      appendText(parent, 'Book ' + place.book + ' of ' + place.books + ' · chapter ' + place.chapter + ' of ' + place.chaptersInBook);
      const status = appendText(parent, 'Chapters today: ' + (Number(record.chapters) || 0) + ' / ' + quota);
      const stepper = makeNumberStepper(Number(record.chapters) || 0, 0, 999, 'chapters');
      const input = stepper.querySelector('input');
      input.addEventListener('change', () => {
        const previous = Math.max(0, Math.floor(Number(record.chapters) || 0));
        const value = Math.max(0, Math.min(previous + readingRemaining(goal), Math.floor(Number(input.value) || 0)));
        record.chapters = value;
        input.value = String(value);
        goal.chaptersRead = Math.max(0, readingRead(goal) + value - previous);
        status.textContent = 'Chapters today: ' + value + ' / ' + quota;
        saveState();
        syncHabitGoal(dateKey);
      });
      parent.appendChild(stepper);
      const done = document.createElement('button');
      done.type = 'button';
      done.textContent = 'Done for the day';
      done.addEventListener('click', () => {
        if ((Number(record.chapters) || 0) >= quota) completeDay(dateKey);
        else if (typeof toast === 'function') toast('Read ' + quota + (quota === 1 ? ' chapter' : ' chapters') + ' first, or leave the rest for tomorrow.');
      });
      parent.appendChild(done);
      return;
    }
    if (goal.type === 'water') {
      const waterStatus = appendText(parent, 'Water: ' + (Number(record.value) || 0) + ' / ' + goal.target + ' ' + goal.unit);
      const waterInput = bindDayStepper(parent, record, 'value', 0, 100, dateKey);
      waterInput.addEventListener('change', () => { waterStatus.textContent = 'Water: ' + (Number(record.value) || 0) + ' / ' + goal.target + ' ' + goal.unit; });
      const done = document.createElement('button'); done.type = 'button'; done.textContent = 'Done for the day';
      done.addEventListener('click', () => {
        if ((Number(record.value) || 0) >= goal.target) completeDay(dateKey);
        else missDay(dateKey, 'You marked the day done before reaching your water goal.');
      });
      parent.appendChild(done);
      return;
    }
    if (goal.type === 'curfew') {
      appendText(parent, 'Digital curfew: ' + goal.curfewTime + '. Keep your screen break and sleep well.');
      appendText(parent, 'A reminder is scheduled 10 minutes beforehand when notifications are available.', 'weekly-streak-note');
      scheduleCurfewChecks();
      return;
    }
    if (goal.type === 'breathwork') {
      // The card is on screen a moment before Begin is pressed, so the pictures
      // are already coming down when the loop needs them.
      loadBreathFrames();
      appendText(parent, record.breathworkStartedAt ? 'Your breathing session is ready to resume.' : 'Take a calm 3-minute box-breathing break.');
      const begin = document.createElement('button'); begin.type = 'button'; begin.textContent = record.breathworkStartedAt ? 'Resume' : 'Begin';
      begin.addEventListener('click', () => startBreathwork(dateKey));
      parent.appendChild(begin);
      return;
    }
    if (goal.type === 'gratitude') {
      appendText(parent, 'Write 3 things you’re grateful for today', 'weekly-streak-day-prompt');
      const fields = [];
      for (let index = 0; index < 3; index++) {
        const input = document.createElement('textarea'); input.maxLength = 250; input.value = Array.isArray(record.entries) ? (record.entries[index] || '') : ''; input.setAttribute('aria-label', 'Gratitude entry ' + (index + 1));
        fields.push(input); parent.appendChild(input);
      }
      const submit = document.createElement('button'); submit.type = 'button'; submit.textContent = 'Submit gratitude';
      submit.addEventListener('click', () => {
        const entries = fields.map((field) => field.value.trim());
        if (entries.some((entry) => !entry)) { if (typeof toast === 'function') toast('Please write all three things first.'); return; }
        record.entries = entries; completeDay(dateKey);
      });
      parent.appendChild(submit);
      return;
    }
    appendText(parent, goal.task);
    if (goal.type === 'count') {
      const countStatus = appendText(parent, 'Count: ' + (Number(record.value) || 0) + ' / ' + goal.target);
      const countInput = bindDayStepper(parent, record, 'value', 0, 999999, dateKey);
      countInput.addEventListener('change', () => { countStatus.textContent = 'Count: ' + (Number(record.value) || 0) + ' / ' + goal.target; });
      const done = document.createElement('button'); done.type = 'button'; done.textContent = 'Done for the day';
      done.addEventListener('click', () => {
        if ((Number(record.value) || 0) >= goal.target) completeDay(dateKey);
        else missDay(dateKey, 'You marked the day done before reaching your number goal.');
      });
      parent.appendChild(done);
    } else if (goal.type === 'write') {
      const input = document.createElement('textarea'); input.maxLength = 1000; input.value = record.response || ''; input.setAttribute('aria-label', 'Daily written response');
      const submit = document.createElement('button'); submit.type = 'button'; submit.textContent = 'Submit';
      submit.addEventListener('click', () => {
        record.response = input.value.trim();
        if (!record.response) { if (typeof toast === 'function') toast('Write a response before submitting.'); return; }
        completeDay(dateKey);
      });
      parent.append(input, submit);
    } else {
      const done = document.createElement('button'); done.type = 'button'; done.textContent = 'Mark complete';
      done.addEventListener('click', () => completeDay(dateKey));
      parent.appendChild(done);
    }
  }

  function completeDay(dateKey) {
    const streak = getStreak();
    const record = dayRecord(streak, dateKey, true);
    if (!record || record.status !== 'pending') return;
    record.status = 'complete';
    record.completedAt = Date.now();
    record.giftPending = true;
    if (typeof grantPlayerXP === 'function') grantPlayerXP(10);
    syncHabitGoal(dateKey);
    if (typeof updateUI === 'function') updateUI();
    saveState();
    renderPage();
    showPendingGift();
  }

  function missDay(dateKey, message) {
    const streak = getStreak();
    const record = dayRecord(streak, dateKey, true);
    if (!record || record.status !== 'pending') return;
    record.status = 'missed';
    record.missedAt = Date.now();
    saveState();
    renderPage();
    if (typeof toast === 'function') toast(message);
  }

  function drawGiftFrame(source) {
    const canvas = $('#weekly-streak-gift-canvas');
    if (!source || !canvas || !canvas.getContext) return;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;
    const sourceWidth = source.videoWidth || source.naturalWidth || source.width;
    const sourceHeight = source.videoHeight || source.naturalHeight || source.height;
    if (!sourceWidth || !sourceHeight) return;
    const scale = Math.min(canvas.width / sourceWidth, canvas.height / sourceHeight);
    const width = sourceWidth * scale;
    const height = sourceHeight * scale;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = false;
    context.drawImage(source, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    // The gift still is a transparent PNG. The opening video stays fully keyed.
    if (!source.videoWidth && typeof sourceImageHasRealAlpha === 'function' &&
        sourceImageHasRealAlpha(source) && typeof gentleChromaEdgePass === 'function') {
      gentleChromaEdgePass(data, canvas.width, canvas.height);
    } else {
      for (let index = 0; index < data.length; index += 4) {
        const red = data[index];
        const green = data[index + 1];
        const blue = data[index + 2];
        const greenExcess = Math.min(green - red, green - blue);
        if (greenExcess > 24 && green > 65) data[index + 3] = 0;
        else if (greenExcess > 8 && green > 65) data[index + 3] = Math.round(data[index + 3] * (1 - (greenExcess - 8) / 16));
      }
    }
    context.putImageData(pixels, 0, 0);
  }

  function startGiftAnimation() {
    const backdrop = $('#weekly-streak-gift-backdrop');
    const canvas = $('#weekly-streak-gift-canvas');
    if (!backdrop || !canvas) return;
    if (!giftVideo) {
      giftVideo = $('#weekly-streak-gift-video');
      if (giftVideo) giftVideo.addEventListener('error', () => { giftVideoFailed = true; });
      else giftVideoFailed = true;
    }
    if (giftVideo && giftVideo.error) giftVideoFailed = true;
    if (!giftStillImage) {
      giftStillImage = new Image();
      giftStillImage.src = './assets/Gift box image still.png';
    }
    if (giftVideo) {
      try {
        giftVideo.currentTime = 0;
        const playing = giftVideo.play();
        if (playing && playing.catch) playing.catch(() => {});
      } catch (error) {}
    }
    if (giftAnimationFrame) cancelAnimationFrame(giftAnimationFrame);
    const paint = () => {
      if (backdrop.classList.contains('hidden')) { giftAnimationFrame = 0; return; }
      if (giftVideo && giftVideo.readyState >= 2) drawGiftFrame(giftVideo);
      else if (giftVideoFailed && giftStillImage && giftStillImage.complete && giftStillImage.naturalWidth) drawGiftFrame(giftStillImage);
      giftAnimationFrame = requestAnimationFrame(paint);
    };
    giftAnimationFrame = requestAnimationFrame(paint);
  }

  function stopGiftAnimation() {
    if (giftAnimationFrame) cancelAnimationFrame(giftAnimationFrame);
    giftAnimationFrame = 0;
    if (giftVideo) {
      try { giftVideo.pause(); giftVideo.currentTime = 0; } catch (error) {}
    }
  }

  function closeGiftModal() {
    $('#weekly-streak-gift-backdrop').classList.add('hidden');
    stopGiftAnimation();
  }

  function showPendingGift() {
    const streak = getStreak();
    if (!streak) return;
    const pending = Object.keys(streak.days).find((key) => streak.days[key] && streak.days[key].giftPending);
    if (!pending) return;
    const record = streak.days[pending];
    record.giftPending = false;
    saveState();
    const total = completedCount(streak);
    $('#weekly-streak-gift-title').textContent = total === 7 ? 'Seven-day streak complete!' : 'Daily goal complete!';
    $('#weekly-streak-gift-copy').textContent = total === 7
      ? 'You completed all 7 days! Your weekly prize will be added when its details are ready.'
      : 'Your gift box is ready. Keep going with your habit streak!';
    $('#weekly-streak-gift-backdrop').classList.remove('hidden');
    if (window.GameAudio) GameAudio.playGift();
    startGiftAnimation();
  }

  function drawCurfewFailureImage() {
    const canvas = $('#weekly-streak-curfew-image');
    const art = typeof ASSETS !== 'undefined' ? ASSETS['avatar-developers-oh-no-face'] : null;
    if (!canvas || !art || !art.width || !art.height) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = false;
    const scale = Math.min(canvas.width / art.width, canvas.height / art.height);
    const width = art.width * scale;
    const height = art.height * scale;
    context.save();
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(art, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    context.restore();
  }

  function showCurfewFailure() {
    drawCurfewFailureImage();
    $('#weekly-streak-curfew-backdrop').classList.remove('hidden');
  }

  function showChangeGoalConfirm() {
    const backdrop = $('#weekly-streak-change-backdrop');
    if (backdrop) backdrop.classList.remove('hidden');
  }

  function closeChangeGoalConfirm() {
    const backdrop = $('#weekly-streak-change-backdrop');
    if (backdrop) backdrop.classList.add('hidden');
  }

  function confirmChangeGoal() {
    closeChangeGoalConfirm();
    setupDraft = null;
    choosingGoal = true;
    if (pageOpen) {
      renderPage();
      return;
    }
    const content = $('#weekly-streak-content');
    if (content) renderGoalChoices(content);
  }

  function requestReminderPermission() {
    if (typeof Notification === 'undefined' || Notification.permission !== 'default') return;
    try { Promise.resolve(Notification.requestPermission()).catch(() => {}); } catch (error) {}
  }

  function requestCurfewReminderPermission() {
    const note = (message) => { if (typeof toast === 'function') toast(message); };
    if (typeof Notification === 'undefined') {
      note('This app cannot show reminders on this device. Enable notifications for it in your phone settings.');
      return;
    }
    let handled = false;
    const finish = (permission) => {
      if (handled) return;
      handled = true;
      if (permission === 'granted') {
        note('Reminder set. You will be reminded 10 minutes before your curfew.');
        scheduleCurfewChecks();
      } else if (permission === 'denied') {
        note('Reminders are blocked. Open your phone settings, allow notifications for this app, then try again.');
      } else {
        note('Reminders are off. Open your phone settings to allow notifications for this app, then tap Set a reminder again.');
      }
    };
    try {
      const request = Notification.requestPermission((permission) => finish(permission));
      if (request && typeof request.then === 'function') request.then((permission) => finish(permission)).catch(() => finish('default'));
    } catch (error) {
      finish('default');
    }
  }

  function notifyCurfewReminder() {
    const streak = getStreak();
    if (!streak || !streak.goal || streak.goal.type !== 'curfew') return;
    const record = dayRecord(streak, todayKey(), true);
    if (record.status !== 'pending' || record.reminderSent) return;
    record.reminderSent = true;
    saveState();
    if (window.GameAudio) GameAudio.play('notify');
    const message = 'It’s almost your digital Curfew time! Take a break from the screens and sleep well tonight <3';
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try { new Notification('Digital curfew reminder', { body: message }); } catch (error) { if (typeof toast === 'function') toast(message); }
    } else if (!document.hidden && typeof toast === 'function') toast(message);
  }

  function scheduleCurfewChecks() {
    const streak = getStreak();
    if (!streak || !streak.goal || streak.goal.type !== 'curfew') {
      clearTimeout(reminderTimer); clearTimeout(curfewTimer); scheduledCurfewKey = ''; return;
    }
    const key = todayKey() + ':' + streak.goal.curfewTime;
    if (scheduledCurfewKey === key) return;
    clearTimeout(reminderTimer); clearTimeout(curfewTimer);
    scheduledCurfewKey = key;
    const record = dayRecord(streak, todayKey(), true);
    if (record.status !== 'pending') return;
    const now = new Date();
    const curfew = new Date(now.getFullYear(), now.getMonth(), now.getDate(), ...String(streak.goal.curfewTime || '22:00').split(':').map(Number));
    const reminder = new Date(curfew.getTime() - 10 * 60 * 1000);
    if (!record.reminderSent && reminder.getTime() > now.getTime()) {
      reminderTimer = setTimeout(notifyCurfewReminder, reminder.getTime() - now.getTime());
    } else if (!record.reminderSent && reminder.getTime() <= now.getTime() && curfew.getTime() > now.getTime()) {
      notifyCurfewReminder();
    }
    if (curfew.getTime() > now.getTime()) {
      curfewTimer = setTimeout(() => {
        processTransitions(true);
        if (pageOpen) renderPage();
      }, curfew.getTime() - now.getTime());
    } else {
      processTransitions(true);
    }
  }

  function breathFrameUrl(index) {
    return BREATH_FRAME_DIR + 'heart_frame_' + String(index + 1).padStart(3, '0') + '.png';
  }

  // All 192 pictures are fetched up front, so the loop has no gaps in it once it
  // starts playing.
  function loadBreathFrames() {
    if (breathFramesLoading) return;
    breathFramesLoading = true;
    for (let index = 0; index < BREATH_FRAME_COUNT; index += 1) {
      const image = new Image();
      image.src = breathFrameUrl(index);
      breathFrames[index] = image;
    }
  }

  // Which picture to show comes from how long the card has been open, not from a
  // counter, so the loop keeps its 12 frames a second whatever the screen does.
  function drawBreathFrame(canvas, elapsed) {
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const index = Math.floor((elapsed / 1000) * BREATH_FPS) % BREATH_FRAME_COUNT;
    const image = breathFrames[index];
    if (!image || !image.naturalWidth) return;
    context.imageSmoothingEnabled = false;
    const scale = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }

  function openBreathModal(dateKey) {
    const backdrop = $('#weekly-streak-breath-backdrop');
    backdrop.dataset.date = dateKey;
    backdrop.classList.remove('hidden');
    stopBreathAnimation();
    loadBreathFrames();
    const canvas = $('#weekly-streak-breath-canvas');
    const started = performance.now();
    const paint = (now) => {
      if (backdrop.classList.contains('hidden')) { breathAnimation = 0; return; }
      drawBreathFrame(canvas, now - started);
      breathAnimation = requestAnimationFrame(paint);
    };
    breathAnimation = requestAnimationFrame(paint);
    updateBreathCountdown();
    if (breathTimer) clearInterval(breathTimer);
    breathTimer = setInterval(updateBreathCountdown, 500);
  }

  function updateBreathCountdown() {
    const dateKey = $('#weekly-streak-breath-backdrop').dataset.date;
    const streak = getStreak();
    const record = streak && dayRecord(streak, dateKey);
    if (!record || !record.breathworkStartedAt) return;
    const remaining = Math.max(0, BREATH_SECONDS - Math.floor((Date.now() - record.breathworkStartedAt) / 1000));
    const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
    const seconds = String(remaining % 60).padStart(2, '0');
    $('#weekly-streak-breath-countdown').textContent = minutes + ':' + seconds;
    const done = $('#weekly-streak-breath-done');
    done.disabled = remaining > 0;
    $('#weekly-streak-breath-status').textContent = remaining > 0 ? 'Breathe along with the heart.' : 'Three minutes complete. Press Done to finish your goal.';
    if (remaining === 0 && breathTimer) { clearInterval(breathTimer); breathTimer = null; }
  }

  function startBreathwork(dateKey) {
    const streak = getStreak();
    const record = dayRecord(streak, dateKey, true);
    if (!record.breathworkStartedAt) {
      record.breathworkStartedAt = Date.now();
      saveState();
    }
    openBreathModal(dateKey);
  }

  function stopBreathAnimation() {
    if (breathAnimation) cancelAnimationFrame(breathAnimation);
    breathAnimation = 0;
    if (breathTimer) clearInterval(breathTimer);
    breathTimer = null;
  }

  function cancelBreathwork() {
    const dateKey = $('#weekly-streak-breath-backdrop').dataset.date;
    const streak = getStreak();
    const record = streak && dayRecord(streak, dateKey);
    if (record) { record.breathworkStartedAt = 0; saveState(); }
    $('#weekly-streak-breath-backdrop').classList.add('hidden');
    stopBreathAnimation();
    if (pageOpen) renderPage();
  }

  function finishBreathwork() {
    const dateKey = $('#weekly-streak-breath-backdrop').dataset.date;
    const streak = getStreak();
    const record = streak && dayRecord(streak, dateKey);
    if (!record || !record.breathworkStartedAt || Date.now() - record.breathworkStartedAt < BREATH_SECONDS * 1000) return;
    $('#weekly-streak-breath-backdrop').classList.add('hidden');
    stopBreathAnimation();
    if (window.GameAudio) GameAudio.play('yoga', { volume: 0.7 });
    record.breathworkStartedAt = 0;
    completeDay(dateKey);
  }

  function renderBreathModalOnResume() {
    const streak = getStreak();
    if (!streak || !streak.goal || streak.goal.type !== 'breathwork') return;
    const dateKey = todayKey();
    const record = dayRecord(streak, dateKey);
    if (record && record.status === 'pending' && record.breathworkStartedAt) openBreathModal(dateKey);
  }

  function handleGoalNavigation(event) {
    const content = $('#weekly-streak-content');
    const target = event.target instanceof Element
      ? event.target.closest('[data-streak-choice], [data-streak-custom-goal], [data-streak-back-to-choices]')
      : null;
    if (!target || !content.contains(target)) return;
    event.preventDefault();
    event.stopPropagation();
    if (target.dataset.streakChoice) {
      const goal = GOALS.find((item) => item.id === target.dataset.streakChoice);
      if (!goal) return;
      choosingGoal = false;
      setupDraft = { ...goal, daysPerWeek: 3, custom: false };
      renderSetup(content);
    } else if (target.dataset.streakCustomGoal) {
      choosingGoal = false;
      setupDraft = { id: 'custom', type: 'check', name: '', task: '', daysPerWeek: 3, target: 1, custom: true };
      renderSetup(content);
    } else {
      setupDraft = null;
      choosingGoal = true;
      renderGoalChoices(content);
    }
  }

  function init() {
    const launch = $('#weekly-streak-button');
    if (!launch) return;
    launch.addEventListener('click', openPage);
    $('#weekly-streak-content').addEventListener('click', handleGoalNavigation);
    $('#weekly-streak-gift-close').addEventListener('click', closeGiftModal);
    $('#weekly-streak-gift-backdrop').addEventListener('click', (event) => { if (event.target.id === 'weekly-streak-gift-backdrop') closeGiftModal(); });
    $('#weekly-streak-curfew-close').addEventListener('click', () => $('#weekly-streak-curfew-backdrop').classList.add('hidden'));
    $('#weekly-streak-curfew-backdrop').addEventListener('click', (event) => { if (event.target.id === 'weekly-streak-curfew-backdrop') event.currentTarget.classList.add('hidden'); });
    $('#weekly-streak-change-yes').addEventListener('click', confirmChangeGoal);
    $('#weekly-streak-change-no').addEventListener('click', closeChangeGoalConfirm);
    $('#weekly-streak-change-backdrop').addEventListener('click', (event) => { if (event.target.id === 'weekly-streak-change-backdrop') closeChangeGoalConfirm(); });
    $('#weekly-streak-breath-cancel').addEventListener('click', cancelBreathwork);
    $('#weekly-streak-breath-done').addEventListener('click', finishBreathwork);
    $('#weekly-streak-breath-backdrop').addEventListener('click', (event) => { if (event.target.id === 'weekly-streak-breath-backdrop') cancelBreathwork(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state()) {
        processTransitions(true);
        if (pageOpen) { renderPage(); renderBreathModalOnResume(); showPendingGift(); }
        scheduleCurfewChecks();
      }
    });
    window.addEventListener('focus', () => {
      if (state()) { processTransitions(true); if (pageOpen) { renderPage(); showPendingGift(); } scheduleCurfewChecks(); }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (!$('#weekly-streak-breath-backdrop').classList.contains('hidden')) cancelBreathwork();
      else if (!$('#weekly-streak-change-backdrop').classList.contains('hidden')) closeChangeGoalConfirm();
      else if (!$('#weekly-streak-gift-backdrop').classList.contains('hidden')) closeGiftModal();
      else if (!$('#weekly-streak-curfew-backdrop').classList.contains('hidden')) $('#weekly-streak-curfew-backdrop').classList.add('hidden');
      else if (pageOpen) closePage();
    });
    if (state()) processTransitions(true);
  }

  window.weeklyHabitStreaks = {
    init,
    isOpen: () => pageOpen,
    close: closePage,
    refreshCurfewImage: drawCurfewFailureImage,
  };
  init();
})();
