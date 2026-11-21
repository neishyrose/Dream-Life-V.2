/* ============================================================
   life-balance.js — daily goals and the economy Venetia can tweak

   Every number that pays, fills a bar, or limits farming lives in
   LIFE_BALANCE below. The rest of the game reads this object; it does
   not keep a second copy of the payout table.

   Daily goals only ever fill. They reset at the player's wake-up time
   and nothing about a low bar drains energy or blocks a real task.
   ============================================================ */
'use strict';

const LIFE_BALANCE = {
  // Gift codes (unlimitedcoins, unlockall, …) are on again, redeemable from
  // Settings and from the profile panel.
  developerCodes: true,

  // Bars reset at this local time until the player picks another.
  // 6 * 60 = 6:00 in the morning.
  defaultWakeMinutes: 6 * 60,

  // How a finished real task fills its bar, by effort (1 low, 2 medium, 3 high).
  // A bar holds 100. Two medium tasks, or one high and a small one, finish it.
  barFill: { 1: 25, 2: 40, 3: 60 },

  // Habit days fill the matching bar. Water and steps fill in proportion
  // as the player logs progress, up to this amount when the goal is met.
  habitFill: {
    water: 70,
    steps: 70,
    breathwork: 45,
    curfew: 45,
    protein: 40,
    gratitude: 40,
    default: 35,
  },

  // Which bar a weekly habit moves. A task can override this with its own
  // saved mood bar. Gratitude sits with Comfort, next to rest and breathwork.
  habitCategories: {
    water: 'health',
    steps: 'health',
    protein: 'health',
    breathwork: 'comfort',
    curfew: 'comfort',
    gratitude: 'comfort',
  },

  // Personal tasks with no saved bar use the first matching words in the title.
  // Cleaning stays Hygiene, and pet and friend tasks stay Social, unless the
  // player picks something else.
  taskCategoryKeywords: {
    health: ['water', 'step', 'protein', 'meal', 'walk', 'gym', 'food', 'exercise', 'workout', 'run'],
    comfort: ['breath', 'curfew', 'screen', 'rest', 'self-care', 'self care', 'hobby', 'gratitude', 'nap', 'sleep', 'relax'],
    social: ['friend', 'pet', 'call', 'text', 'visit'],
    hygiene: ['clean', 'tidy', 'shower', 'bath', 'laundry', 'hygiene', 'wash'],
  },

  // Coins, XP, and energy for one finished task. Subtasks split the coins
  // (and, for cleaning steps, the whole reward) in proportion.
  // Each effort can roll multiplierChance for one multiplier coin.
  rewards: {
    1: { coins: 8, energy: 2, xp: 10, multiplierChance: 0.03 },
    2: { coins: 12, energy: 0, xp: 20, multiplierChance: 0.05 },
    3: { coins: 18, energy: 0, xp: 35, multiplierChance: 0.08 },
  },

  // Unused multiplier coins kept for another day. A save that already
  // holds more keeps them. No new coin is offered until the pile is under this.
  multiplierStashCap: 3,

  // The first this-many finished tasks each wake-day pay the table above.
  // Later ones pay laterRewardScale (half).
  fullRewardCompletions: 10,
  laterRewardScale: 0.5,

  // A repeating task cannot be ready again sooner than this.
  minRepeatMs: 4 * 60 * 60 * 1000,

  // A task created just now pays nothing until this long has passed.
  // Ticking it is still allowed. Untick and tick again once the wait is over.
  newTaskPayoutDelayMs: 2 * 60 * 1000,

  // Three finished tasks in the wake-day.
  comboTaskCount: 3,
  comboTaskCoins: 15,

  // Three different bars touched in the wake-day.
  comboCategoryCount: 3,
  comboVarietyEnergy: 1,

  // About one finished task in five also drops a few extra coins.
  // The variety combo always includes one of these, and the cap is shared.
  surpriseChance: 0.2,
  surpriseMin: 5,
  surpriseMax: 20,
  surpriseDailyCap: 40,

  // Focus timers (the old work shifts).
  shiftMinMinutes: 25,
  shiftMaxMinutes: 90,
  shiftCoinsPerMinute: 0.5,
  shiftXpPerMinute: 0.5,
  shiftDailyCoinCap: 120,
  shiftTaskBonus: 1.5,

  // Energy comes back on its own and is only spent on in-room hobbies.
  energyRegenMs: 15 * 60 * 1000,

  // In-room practice. These actions do not fill daily bars.
  hobbyEnergyCost: 4,
  hobbySkillXp: 25,
  roomActionEnergyCost: 2,

  // Task streak milestones. After day 14 the +100 coin gift repeats every 7 days.
  streakMilestones: [
    { days: 3, coins: 25, energy: 5 },
    { days: 7, coins: 75, energy: 10 },
    { days: 14, coins: 150, energy: 20 },
  ],
  streakRepeatAfter: 14,
  streakRepeatEvery: 7,
  streakRepeatCoins: 100,

  // One automatic streak save per calendar week (Monday to Sunday).
  // It covers a single missed day.
  restTokensPerWeek: 1,

  // Meeting the weekly habit target (the days-per-week the player chose).
  weeklyHabitBonusCoins: 50,

  // Coming back after this long away.
  welcomeAwayMs: 3 * 24 * 60 * 60 * 1000,
  welcomeCoins: 30,

  // Morning energy check-in. Once per wake-up day, after the bars reset.
  // Low is a short gentle list, Medium a steady one, High a long one
  // (at least 6, and more when that many matching tasks are waiting, up to max).
  // taskEnergy is the tag the plan prefers: low, medium, or high.
  energyPlan: {
    low: { min: 2, max: 3, taskEnergy: 'low' },
    medium: { min: 4, max: 5, taskEnergy: 'medium' },
    high: { min: 6, max: 8, taskEnergy: 'high' },
  },

  // Same gift whatever the morning energy was. Paid once per wake-day,
  // when the plan itself is finished. Opening the star jar is a separate gift.
  // Unticking and ticking again does not pay them a second time.
  planCompleteCoins: 30,
  surprisedYourselfCoins: 12,
  // Cork-pop when a full star jar is opened. Not the plan-complete gift.
  starJarPopCoins: 30,

  // How many mood-jar steps fill the daily star jar, by morning energy.
  // No check-in uses the medium count. A mood jar moves half, then full,
  // so two linked tasks fill it and a third does not pour into the star jar.
  // These counts sit inside the day's plan (2–3, 4–5, 6–8) so finishing
  // the plan can pop the jar. One extra step past full pays
  // surprisedYourselfCoins once. Doing less never costs anything.
  starJarSteps: { low: 3, medium: 5, high: 7 },

  // Paid once on a Low-energy day, the first time a real task is finished.
  // Unticking that task gives the coins back.
  lowDayComfortBonus: 15,
  lowDayComfortMessage: 'A gentle day. +{coins} coins, and that is plenty.',
  // A Low day can stand in for the weekly rest-day token and keep a streak safe.
  lowDayProtectsStreak: true,

  // Words that mark a task as rest, even if its mood bar is not Comfort.
  restTaskKeywords: ['rest', 'nap', 'sleep', 'relax', 'breathe', 'breath', 'self-care', 'self care'],

  // Shown once the player has chosen, and again if they open the game later that morning.
  morningWelcome: 'Good morning. Yesterday is saved for your diary, and today starts at not yet.',
  lowDayWelcome: 'Gentle morning. Do what you can manage, and that is plenty.',

  // Bump this if the goal migration below needs to run again.
  // 2 is the four bars: Health, Comfort, Social, Hygiene.
  // 3 stores each one as a jar: 0 empty, 50 half, 100 full.
  goalsSaveVersion: 3,

  // Diary entries kept for a future diary screen.
  dayHistoryLimit: 45,
};

const GOAL_BARS = [
  ['health', 'Health', '#E2A3B3'],
  ['comfort', 'Comfort', '#B49CCA'],
  ['social', 'Social', '#88BED9'],
  ['hygiene', 'Hygiene', '#589E75'],
];

// Older bars, including the first five daily goals, fold into the four above.
const LEGACY_GOAL = {
  hunger: 'health',
  hydration: 'health',
  active: 'health',
  fun: 'comfort',
  cosy: 'comfort',
  comfort: 'comfort',
  heart: 'social',
  social: 'social',
  tidy: 'hygiene',
  hygiene: 'hygiene',
  health: 'health',
};

const GOAL_IDS = GOAL_BARS.map(([id]) => id);

function balanceDateKey(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

function balanceParseDateKey(key) {
  const parts = String(key || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function calendarDaysBetween(fromKey, toKey) {
  const from = balanceParseDateKey(fromKey);
  const to = balanceParseDateKey(toKey);
  if (!from || !to) return 0;
  return Math.round((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000));
}

function calendarWeekKey(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return balanceDateKey(start);
}

function wakeMinutes() {
  const value = Number(S && S.wakeMinutes);
  if (!Number.isFinite(value)) return LIFE_BALANCE.defaultWakeMinutes;
  return Math.max(0, Math.min(23 * 60 + 59, Math.floor(value)));
}

function wakeDayStart(date = new Date()) {
  const minutes = wakeMinutes();
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(minutes / 60), minutes % 60, 0, 0);
  if (date < start) start.setDate(start.getDate() - 1);
  return start;
}

function wakeDayKey(date = new Date()) {
  return balanceDateKey(wakeDayStart(date));
}

function emptyGoalBars() {
  return { health: 0, comfort: 0, social: 0, hygiene: 0 };
}

function freshDailyGoals() {
  return { tasksDone: 0, categoryCounts: {}, comboTasksClaimed: false, comboVarietyClaimed: false };
}

function freshEnergyCheckIn(day) {
  return {
    day: day || wakeDayKey(),
    level: '',
    plan: [],
    completedKeys: [],
    planCompleteClaimed: false,
    surprisedClaimed: false,
    planCompleteCoins: 0,
    surprisedCoins: 0,
    lowDayComfortClaimed: false,
    lowDayComfortCoins: 0,
  };
}

const ENERGY_CHECK_LEVELS = ['low', 'medium', 'high'];

// Older mornings stored okay and full. Tasks may store those words or the
// numbers 1, 2 and 3. Everything loads as low, medium, or high.
function taskEnergyTag(value) {
  const text = String(value == null ? '' : value).trim().toLowerCase();
  if (text === 'medium' || text === 'okay' || text === '2') return 'medium';
  if (text === 'high' || text === 'full' || text === '3') return 'high';
  if (text === 'low' || text === '1') return 'low';
  const number = Math.floor(Number(value));
  if (number === 2) return 'medium';
  if (number >= 3) return 'high';
  return 'low';
}

function taskEnergyRank(value) {
  const tag = taskEnergyTag(value);
  if (tag === 'high') return 3;
  if (tag === 'medium') return 2;
  return 1;
}

function migrateDayEnergyLevel(value) {
  if (value === 'okay') return 'medium';
  if (value === 'full') return 'high';
  if (value === 'low' || value === 'medium' || value === 'high') return value;
  return '';
}

function energyLevelLabel(value) {
  const tag = migrateDayEnergyLevel(value) || taskEnergyTag(value);
  if (tag === 'high') return 'High';
  if (tag === 'medium') return 'Medium';
  return 'Low';
}

function roundBalance(value) {
  const number = Number(value) || 0;
  if (!number) return 0;
  return Math.round(number);
}

function goalCategory(value, fallback = 'comfort') {
  if (GOAL_IDS.includes(value)) return value;
  if (value && LEGACY_GOAL[value]) return LEGACY_GOAL[value];
  return fallback;
}

function categoryForHabit(goal) {
  const type = goal && goal.type;
  return goalCategory(LIFE_BALANCE.habitCategories[type], 'comfort');
}

function defaultGoalCategory(task, kind) {
  if (kind === 'cleaning') return 'hygiene';
  if (kind === 'pets' || kind === 'friends') return 'social';
  if (kind === 'habit') return categoryForHabit(task);
  const title = String((task && (task.title || task.name)) || '').toLowerCase();
  const keywords = LIFE_BALANCE.taskCategoryKeywords || {};
  const match = ['hygiene', 'health', 'social', 'comfort'].find((id) =>
    (keywords[id] || []).some((word) => title.includes(word)));
  return match || 'comfort';
}

// A saved choice wins. Otherwise use the built-in default for that kind of task.
function resolvedGoalCategory(task, kind) {
  const saved = task && task.goalCategory;
  if (GOAL_IDS.includes(saved)) return saved;
  if (saved && LEGACY_GOAL[saved]) return LEGACY_GOAL[saved];
  return defaultGoalCategory(task, kind);
}

function categoryForPersonalTask(task) {
  return resolvedGoalCategory(task, 'personal');
}

function foldGoalBars(source) {
  const read = (key) => clampNeedValue(source && source[key]);
  return {
    health: Math.max(read('health'), read('hunger'), read('hydration'), read('active')),
    comfort: Math.max(read('comfort'), read('cosy'), read('fun')),
    social: Math.max(read('social'), read('heart')),
    hygiene: Math.max(read('hygiene'), read('tidy')),
  };
}

function foldCategoryCounts(counts) {
  const next = {};
  Object.entries(counts || {}).forEach(([key, count]) => {
    const mapped = GOAL_IDS.includes(key) ? key : LEGACY_GOAL[key];
    if (!mapped) return;
    next[mapped] = (next[mapped] || 0) + Math.max(0, Number(count) || 0);
  });
  return next;
}

function assignGoalCategories() {
  if (!S) return;
  (Array.isArray(S.tasks) ? S.tasks : []).forEach((task) => {
    if (task && typeof task === 'object') task.goalCategory = resolvedGoalCategory(task, 'personal');
  });
  const cleaning = S.cleaningSetup && S.cleaningSetup.tasks;
  if (Array.isArray(cleaning)) cleaning.forEach((task) => {
    if (task) task.goalCategory = resolvedGoalCategory(task, 'cleaning');
  });
  const pets = S.petSetup && S.petSetup.tasks;
  if (Array.isArray(pets)) pets.forEach((task) => {
    if (task) task.goalCategory = resolvedGoalCategory(task, 'pets');
  });
  (Array.isArray(S.friends) ? S.friends : []).forEach((friend) => {
    (friend && Array.isArray(friend.tasks) ? friend.tasks : []).forEach((task) => {
      if (task) task.goalCategory = resolvedGoalCategory(task, 'friends');
    });
  });
}

function makeGoalBarSelect(value, kind, title) {
  const select = document.createElement('select');
  select.className = 'goal-bar-select';
  select.setAttribute('aria-label', 'Mood bar');
  GOAL_BARS.forEach(([id, label]) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = label;
    select.appendChild(option);
  });
  select.value = resolvedGoalCategory({ goalCategory: value, title: title || '' }, kind || 'personal');
  return select;
}

function clampNeedValue(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, number));
}

// A mood jar has three stages. 0 is empty, 50 is half, 100 is full.
function moodJarValue(value) {
  const number = clampNeedValue(value);
  if (number >= 100) return 100;
  if (number > 0) return 50;
  return 0;
}

function moodJarValueFromCount(count) {
  const tasks = Math.max(0, Math.floor(Number(count) || 0));
  if (tasks >= 2) return 100;
  if (tasks >= 1) return 50;
  return 0;
}

function stepMoodJarBack(key) {
  if (!S || !GOAL_IDS.includes(key)) return;
  const before = clampNeedValue(S.needs && S.needs[key]);
  S.needs[key] = before >= 100 ? 50 : 0;
}

// Today's habit progress was already poured into the old point bar.
// Mark it so reopening the game does not step the jar a second time.
function preserveHabitJarCredit() {
  const days = S && S.habitStreak && S.habitStreak.days;
  if (!days || typeof days !== 'object') return;
  Object.values(days).forEach((record) => {
    if (!record || typeof record !== 'object') return;
    if (record.status === 'complete' || Number(record.goalApplied) > 0) record.moodJarApplied = true;
  });
}

function ensureGoalShape() {
  const incoming = S.needs && typeof S.needs === 'object' ? S.needs : {};
  const needs = emptyGoalBars();
  GOAL_IDS.forEach((key) => { needs[key] = moodJarValue(incoming[key]); });
  S.needs = needs;
  if (!Array.isArray(S.dayHistory)) S.dayHistory = [];
  if (!Number.isFinite(Number(S.wakeMinutes))) S.wakeMinutes = LIFE_BALANCE.defaultWakeMinutes;
  if (!S.dailyGoals || typeof S.dailyGoals !== 'object') S.dailyGoals = freshDailyGoals();
}

// Old saves used hunger, fun, comfort, social and hygiene. The first daily-goal
// version used hydration, tidy, cosy, active and heart. Both fold into the
// four bars, keeping the higher number when several land on one bar.
function migrateGoalSave() {
  if (!S) return;
  const version = Number(S.goalsSaveVersion) || 0;
  if (version < LIFE_BALANCE.goalsSaveVersion) {
    S.needs = foldGoalBars(S.needs);
    if (S.dailyGoals && typeof S.dailyGoals === 'object') {
      S.dailyGoals.categoryCounts = foldCategoryCounts(S.dailyGoals.categoryCounts);
    }
    const counts = S.dailyGoals && S.dailyGoals.categoryCounts;
    GOAL_IDS.forEach((key) => {
      // Two finished tasks already mean a full jar, even if the old
      // point bar had not quite reached 100. Any other progress is half.
      S.needs[key] = Math.max(moodJarValue(S.needs[key]), moodJarValueFromCount(counts && counts[key]));
    });
    S.dayHistory = (Array.isArray(S.dayHistory) ? S.dayHistory : []).map((entry) => {
      if (!entry || typeof entry !== 'object') return entry;
      const categories = Array.isArray(entry.categories)
        ? Array.from(new Set(entry.categories.map((key) => GOAL_IDS.includes(key) ? key : LEGACY_GOAL[key]).filter(Boolean)))
        : [];
      const bars = foldGoalBars(entry.bars);
      GOAL_IDS.forEach((key) => { bars[key] = moodJarValue(bars[key]); });
      return { ...entry, bars, categories };
    });
    preserveHabitJarCredit();
    assignGoalCategories();
    S.goalsSaveVersion = LIFE_BALANCE.goalsSaveVersion;
  }
  ensureGoalShape();
  ensureRewardLedger();
  ensureRestToken();
  // goalsDay is left alone when it is missing, so this first morning keeps
  // the converted bars instead of wiping them as a reset.
  ensureGoalDay();
  migrateEnergyNames();
  ensureEnergyCheckIn();
}

function ensureRewardLedger() {
  const today = wakeDayKey();
  const ledger = S.rewardLedger;
  if (!ledger || ledger.day !== today) {
    S.rewardLedger = { day: today, completions: 0, surpriseCoins: 0, shiftCoins: 0 };
  } else {
    S.rewardLedger.completions = Math.max(0, Math.floor(Number(ledger.completions) || 0));
    S.rewardLedger.surpriseCoins = Math.max(0, Number(ledger.surpriseCoins) || 0);
    S.rewardLedger.shiftCoins = Math.max(0, Number(ledger.shiftCoins) || 0);
  }
  return S.rewardLedger;
}

function ensureRestToken(date = new Date()) {
  const week = calendarWeekKey(date);
  if (!S.restDay || S.restDay.week !== week) {
    S.restDay = { week, available: LIFE_BALANCE.restTokensPerWeek > 0 };
  } else {
    S.restDay.available = !!S.restDay.available;
  }
  return S.restDay;
}

// Old tasks with no energy tag become Low. Built-in cleaning, pet and friend
// tasks already carry a sensible low, medium, or high tag (older saves used
// 1, 2, 3, or the words okay and full). Nothing else on the task is touched.
function ensureTaskEnergyTags() {
  if (!S) return;
  (Array.isArray(S.tasks) ? S.tasks : []).forEach((task) => {
    if (!task || typeof task !== 'object') return;
    const saved = task.energyLevel != null && task.energyLevel !== '' ? task.energyLevel : task.difficulty;
    task.energyLevel = taskEnergyTag(saved);
  });
  const cleaning = S.cleaningSetup && S.cleaningSetup.tasks;
  (Array.isArray(cleaning) ? cleaning : []).forEach((task) => {
    if (task && typeof task === 'object') task.energy = taskEnergyTag(task.energy);
  });
  const pets = S.petSetup && S.petSetup.tasks;
  (Array.isArray(pets) ? pets : []).forEach((task) => {
    if (task && typeof task === 'object') task.energy = taskEnergyTag(task.energy);
  });
  (Array.isArray(S.friends) ? S.friends : []).forEach((friend) => {
    (friend && Array.isArray(friend.tasks) ? friend.tasks : []).forEach((task) => {
      if (task && typeof task === 'object') task.energy = taskEnergyTag(task.energy);
    });
  });
}

function migrateEnergyNames() {
  if (!S) return;
  if (S.energyCheckIn && typeof S.energyCheckIn === 'object' && !Array.isArray(S.energyCheckIn)) {
    S.energyCheckIn.level = migrateDayEnergyLevel(S.energyCheckIn.level);
  }
  (Array.isArray(S.dayHistory) ? S.dayHistory : []).forEach((entry) => {
    if (!entry || typeof entry !== 'object' || typeof entry.energy !== 'string') return;
    entry.energy = migrateDayEnergyLevel(entry.energy);
  });
  ensureTaskEnergyTags();
}

function ensureEnergyCheckIn() {
  if (!S) return null;
  const today = wakeDayKey();
  const current = S.energyCheckIn;
  if (!current || typeof current !== 'object' || Array.isArray(current)) {
    S.energyCheckIn = freshEnergyCheckIn(today);
  } else if (current.day !== today) {
    // Wake time moved backward during this morning. Keep the choice.
    if (current.day > today) current.day = today;
    else S.energyCheckIn = freshEnergyCheckIn(today);
  }
  const day = S.energyCheckIn;
  day.level = migrateDayEnergyLevel(day.level);
  if (!ENERGY_CHECK_LEVELS.includes(day.level)) day.level = '';
  day.plan = (Array.isArray(day.plan) ? day.plan : []).filter((item) => item && typeof item.key === 'string' && item.key);
  day.plan.forEach((item) => {
    const kind = String(item.key).split(':')[0];
    item.kind = ['personal', 'cleaning', 'pets', 'friends'].includes(item.kind) ? item.kind : kind;
    item.id = typeof item.id === 'string' ? item.id : '';
    if (item.kind !== 'friends') delete item.friendId;
    else if (typeof item.friendId !== 'string') item.friendId = '';
  });
  day.completedKeys = (Array.isArray(day.completedKeys) ? day.completedKeys : []).filter((key) => typeof key === 'string');
  day.planCompleteClaimed = !!day.planCompleteClaimed;
  day.surprisedClaimed = !!day.surprisedClaimed;
  day.planCompleteCoins = Math.max(0, Number(day.planCompleteCoins) || 0);
  day.surprisedCoins = Math.max(0, Number(day.surprisedCoins) || 0);
  day.lowDayComfortClaimed = !!day.lowDayComfortClaimed;
  day.lowDayComfortCoins = Math.max(0, Number(day.lowDayComfortCoins) || 0);
  if (!S.lowEnergyDays || typeof S.lowEnergyDays !== 'object' || Array.isArray(S.lowEnergyDays)) S.lowEnergyDays = {};
  return day;
}

function isLowEnergyDay() {
  const day = S && S.energyCheckIn;
  return !!(day && day.level === 'low' && day.day === wakeDayKey());
}

function markLowEnergyDay(date = new Date()) {
  if (!S) return;
  if (!S.lowEnergyDays || typeof S.lowEnergyDays !== 'object' || Array.isArray(S.lowEnergyDays)) S.lowEnergyDays = {};
  S.lowEnergyDays[balanceDateKey(date)] = true;
  const cutoff = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 45);
  const cutoffKey = balanceDateKey(cutoff);
  Object.keys(S.lowEnergyDays).forEach((key) => {
    if (key < cutoffKey) delete S.lowEnergyDays[key];
  });
}

function missedDayWasLowEnergy(lastDay, today) {
  if (!LIFE_BALANCE.lowDayProtectsStreak) return false;
  if (calendarDaysBetween(lastDay, today) !== 2) return false;
  const missed = balanceParseDateKey(today);
  if (!missed) return false;
  missed.setDate(missed.getDate() - 1);
  return !!(S && S.lowEnergyDays && S.lowEnergyDays[balanceDateKey(missed)]);
}

function energyWelcomeMessage() {
  if (isLowEnergyDay()) return LIFE_BALANCE.lowDayWelcome;
  return LIFE_BALANCE.morningWelcome;
}

function personalTaskOpen(task, now) {
  if (!task || !task.completed) return true;
  return !!(task.repeatMs && now >= (Number(task.nextAt) || 0));
}

function listOpenPlanTasks(now) {
  now = now || Date.now();
  const items = [];
  (Array.isArray(S.tasks) ? S.tasks : []).forEach((task) => {
    if (!task || !task.id || !personalTaskOpen(task, now)) return;
    items.push({
      key: 'personal:' + task.id,
      kind: 'personal',
      id: task.id,
      energy: taskEnergyTag(task.energyLevel),
      category: resolvedGoalCategory(task, 'personal'),
    });
  });
  const cleaning = S.cleaningSetup && S.cleaningSetup.tasks;
  (Array.isArray(cleaning) ? cleaning : []).forEach((task) => {
    if (!task || !task.id) return;
    if (Number.isFinite(task.nextAt) && task.nextAt > now) return;
    items.push({
      key: 'cleaning:' + task.id,
      kind: 'cleaning',
      id: task.id,
      energy: taskEnergyTag(task.energy),
      category: resolvedGoalCategory(task, 'cleaning'),
    });
  });
  const pets = S.petSetup && S.petSetup.tasks;
  (Array.isArray(pets) ? pets : []).forEach((task) => {
    if (!task || !task.id) return;
    if (task.completed && (!task.nextAt || task.nextAt > now)) return;
    items.push({
      key: 'pets:' + task.id,
      kind: 'pets',
      id: task.id,
      energy: taskEnergyTag(task.energy),
      category: resolvedGoalCategory(task, 'pets'),
    });
  });
  (Array.isArray(S.friends) ? S.friends : []).forEach((friend) => {
    if (!friend || !friend.id) return;
    (Array.isArray(friend.tasks) ? friend.tasks : []).forEach((task) => {
      if (!task || !task.id || task.completed) return;
      items.push({
        key: 'friends:' + friend.id + ':' + task.id,
        kind: 'friends',
        id: task.id,
        friendId: friend.id,
        energy: taskEnergyTag(task.energy),
        category: resolvedGoalCategory(task, 'friends'),
      });
    });
  });
  return items;
}

// A mood jar fills halfway on the first linked task and the rest of the way
// on the second. A third task on that mood does not pour into the star jar,
// so a plan keeps at most two tasks on each mood.
function addVariedPlanTasks(picked, pool, count) {
  const cap = 2;
  const seen = new Set(picked.map((item) => item.key));
  const counts = {};
  picked.forEach((item) => { counts[item.category] = (counts[item.category] || 0) + 1; });
  const roomFor = (item) => item && !seen.has(item.key) && (counts[item.category] || 0) < cap;
  GOAL_IDS.forEach((category) => {
    if (picked.length >= count) return;
    const next = pool.find((item) => item.category === category && roomFor(item));
    if (!next) return;
    seen.add(next.key);
    counts[category] = (counts[category] || 0) + 1;
    picked.push(next);
  });
  pool.forEach((item) => {
    if (picked.length >= count || !roomFor(item)) return;
    seen.add(item.key);
    counts[item.category] = (counts[item.category] || 0) + 1;
    picked.push(item);
  });
  return picked;
}

function planRecordFromTask(item) {
  const record = { key: item.key, kind: item.kind, id: item.id };
  if (item.kind === 'friends') record.friendId = item.friendId || '';
  return record;
}

function planRecordFromKey(key) {
  const parts = String(key || '').split(':');
  const kind = parts[0];
  if (kind === 'friends') {
    return { key: String(key), kind, friendId: parts[1] || '', id: parts.slice(2).join(':') };
  }
  return { key: String(key), kind: kind || 'personal', id: parts.slice(1).join(':') };
}

// Matching energy first, then the closest other tags if the gentle/steady/full
// list would otherwise be shorter than its minimum. Unfinished only.
// One task from each mood bar comes first, then a second on a mood that
// still has room. The list is long enough to fill the star jar when the
// house has the tasks for it.
function suggestEnergyPlan(level) {
  const spec = LIFE_BALANCE.energyPlan[level];
  if (!spec || !S) return [];
  const open = listOpenPlanTasks();
  const taskEnergy = taskEnergyTag(spec.taskEnergy);
  const taskRank = taskEnergyRank(taskEnergy);
  const matching = open.filter((item) => taskEnergyTag(item.energy) === taskEnergy);
  const rest = open.filter((item) => taskEnergyTag(item.energy) !== taskEnergy).sort((a, b) =>
    Math.abs(taskEnergyRank(a.energy) - taskRank) - Math.abs(taskEnergyRank(b.energy) - taskRank) || taskEnergyRank(a.energy) - taskEnergyRank(b.energy));
  const pool = matching.concat(rest);
  const min = Math.max(0, Math.floor(Number(spec.min) || 0));
  const max = Math.max(min, Math.floor(Number(spec.max) || min));
  const jarSteps = starJarNeededForLevel(level);
  const picked = [];
  if (matching.length >= min) {
    // Stay on the matching tag up to the day's maximum. If those tasks
    // are too few, or too many share one mood, borrow just enough other
    // tags for the star jar.
    addVariedPlanTasks(picked, matching, Math.min(max, matching.length));
    if (picked.length < jarSteps) addVariedPlanTasks(picked, rest, jarSteps);
  } else {
    addVariedPlanTasks(picked, pool, Math.min(max, Math.max(min, jarSteps)));
  }
  return picked.map(planRecordFromTask);
}

function isEnergyPlanned(key) {
  const day = S && S.energyCheckIn;
  if (!day || !Array.isArray(day.plan)) return false;
  return day.plan.some((item) => item && item.key === key);
}

function planKeyForTask(task) {
  if (!task || !S || !task.id) return '';
  if (Array.isArray(S.tasks) && S.tasks.includes(task)) return 'personal:' + task.id;
  const cleaning = S.cleaningSetup && S.cleaningSetup.tasks;
  if (Array.isArray(cleaning) && cleaning.includes(task)) return 'cleaning:' + task.id;
  const pets = S.petSetup && S.petSetup.tasks;
  if (Array.isArray(pets) && pets.includes(task)) return 'pets:' + task.id;
  const friends = Array.isArray(S.friends) ? S.friends : [];
  for (let index = 0; index < friends.length; index++) {
    const friend = friends[index];
    if (friend && Array.isArray(friend.tasks) && friend.tasks.includes(task)) {
      return 'friends:' + friend.id + ':' + task.id;
    }
  }
  return '';
}

function toggleEnergyPlan(key) {
  const day = ensureEnergyCheckIn();
  if (!day || !day.level || !key) return false;
  const index = day.plan.findIndex((item) => item && item.key === key);
  if (index >= 0) day.plan.splice(index, 1);
  else day.plan.push(planRecordFromKey(key));
  considerPlanBonuses();
  return true;
}

// Completed keys only grow. The two gifts are claimed once per wake-day,
// so unticking a task and ticking it again cannot farm them.
function considerPlanBonuses() {
  const day = S && S.energyCheckIn;
  if (!day || !day.level) return;
  const planKeys = (Array.isArray(day.plan) ? day.plan : []).map((item) => item && item.key).filter(Boolean);
  if (!planKeys.length) return;
  const done = new Set(day.completedKeys || []);
  const plannedDone = planKeys.filter((key) => done.has(key)).length;
  let planJustCompleted = false;
  if (!day.planCompleteClaimed && plannedDone >= planKeys.length) {
    day.planCompleteClaimed = true;
    planJustCompleted = true;
    if (typeof awardDailyCoins === 'function') {
      const award = awardDailyCoins(LIFE_BALANCE.planCompleteCoins);
      day.planCompleteCoins = award.coins;
      if (typeof toast === 'function') toast('Plan complete. +' + award.coins + ' coins');
    }
    if (window.GameAudio) GameAudio.play('plan', { musical: true });
  }
  // Past the plan, once. The star jar's extra step uses this same gift,
  // so whichever happens first is the only one that pays.
  if (!day.surprisedClaimed && done.size > planKeys.length) {
    const jar = S.starJar;
    if (jar && jar.day === day.day && jar.surprisedClaimed) {
      day.surprisedClaimed = true;
    } else {
      day.surprisedClaimed = true;
      if (jar && jar.day === day.day) jar.surprisedClaimed = true;
      if (typeof awardDailyCoins === 'function') {
        const award = awardDailyCoins(LIFE_BALANCE.surprisedYourselfCoins);
        day.surprisedCoins = award.coins;
        if (typeof toast === 'function') toast('You surprised yourself. +' + award.coins + ' coins');
      }
      if (window.GameAudio) GameAudio.play('surprise', { musical: true, delay: planJustCompleted ? 420 : 0 });
    }
  }
}

function noteEnergyPlanProgress(task) {
  if (!task || task.delegated) return;
  const day = ensureEnergyCheckIn();
  if (!day || !day.level) return;
  const key = planKeyForTask(task);
  if (!key) return;
  if (!day.completedKeys.includes(key)) day.completedKeys.push(key);
  considerPlanBonuses();
}

function taskGetsLowDayComfort(task, category) {
  if (category === 'comfort') return true;
  const title = String((task && (task.title || task.name)) || '').toLowerCase();
  const words = LIFE_BALANCE.restTaskKeywords || [];
  return words.some((word) => word && title.includes(String(word).toLowerCase()));
}

function energyHistorySnapshot(previousKey) {
  const day = S && S.energyCheckIn;
  const matches = !!(day && day.day === previousKey);
  const plan = matches && Array.isArray(day.plan) ? day.plan : [];
  const completed = matches && Array.isArray(day.completedKeys) ? day.completedKeys : [];
  const planKeys = plan.map((item) => item && item.key).filter(Boolean);
  return {
    energy: matches ? (day.level || '') : '',
    planSize: planKeys.length,
    planCompleted: planKeys.filter((key) => completed.includes(key)).length,
    planComplete: !!(matches && day.planCompleteClaimed),
    surprisedYourself: !!(matches && day.surprisedClaimed),
    planTaskKeys: planKeys,
  };
}

function archiveGoalDay(previousKey) {
  const bars = emptyGoalBars();
  GOAL_IDS.forEach((key) => { bars[key] = clampNeedValue(S.needs && S.needs[key]); });
  const goals = S.dailyGoals && typeof S.dailyGoals === 'object' ? S.dailyGoals : freshDailyGoals();
  const categories = Object.keys(goals.categoryCounts || {}).filter((key) => goals.categoryCounts[key] > 0);
  S.dayHistory.push({
    day: previousKey,
    bars,
    tasksDone: Math.max(0, Math.floor(Number(goals.tasksDone) || 0)),
    categories,
    savedAt: Date.now(),
    ...energyHistorySnapshot(previousKey),
    starJar: starJarHistorySnapshot(previousKey),
  });
  if (S.dayHistory.length > LIFE_BALANCE.dayHistoryLimit) {
    S.dayHistory.splice(0, S.dayHistory.length - LIFE_BALANCE.dayHistoryLimit);
  }
}

function ensureGoalDay() {
  if (!S) return null;
  ensureGoalShape();
  const today = wakeDayKey();
  if (!S.goalsDay) {
    S.goalsDay = today;
    if (!S.dailyGoals || typeof S.dailyGoals !== 'object') S.dailyGoals = freshDailyGoals();
    if (!S.energyCheckIn || S.energyCheckIn.day !== today) S.energyCheckIn = freshEnergyCheckIn(today);
    if (!S.starJar || S.starJar.day !== today) S.starJar = freshStarJar(today);
    return S.dailyGoals;
  }
  if (S.goalsDay === today) {
    if (!S.starJar || S.starJar.day !== today) S.starJar = freshStarJar(today);
    return S.dailyGoals;
  }
  // Wake time moved backwards (the player set a later morning). Keep the
  // bars they have already filled today, and the energy choice too.
  if (S.goalsDay > today) {
    S.goalsDay = today;
    if (S.energyCheckIn && S.energyCheckIn.day > today) S.energyCheckIn.day = today;
    if (S.starJar && S.starJar.day > today) S.starJar.day = today;
    return S.dailyGoals;
  }
  archiveGoalDay(S.goalsDay);
  S.needs = emptyGoalBars();
  S.dailyGoals = freshDailyGoals();
  S.goalsDay = today;
  S.rewardLedger = { day: today, completions: 0, surpriseCoins: 0, shiftCoins: 0 };
  S.energyCheckIn = freshEnergyCheckIn(today);
  S.starJar = freshStarJar(today);
  S.pendingGoalMorning = true;
  return S.dailyGoals;
}

function freshStarJar(day) {
  return {
    day: day || wakeDayKey(),
    fills: 0,
    claimed: false,
    surprisedClaimed: false,
    rewardCoins: 0,
    surprisedCoins: 0,
    // Which flower grows in the pot today; game.js picks it from the day.
    flower: '',
  };
}

function starJarNeededForLevel(level) {
  const steps = LIFE_BALANCE.starJarSteps || {};
  if (level === 'low') return steps.low || 3;
  if (level === 'high') return steps.high || 7;
  return steps.medium || 5;
}

function starJarNeeded() {
  const day = S && S.energyCheckIn;
  const level = day && day.day === wakeDayKey() ? day.level : '';
  return starJarNeededForLevel(level);
}

// The daily jar became a flower pot: -1 is an empty pot with only soil, and 0
// through 7 are the flower's eight growth stages, from a sprout to full bloom.
// The last step of the day is always the fullest flower, on a short morning and
// a long one.
function starJarImageLevel(fills, needed) {
  const done = Math.max(0, Math.floor(Number(fills) || 0));
  const goal = Math.max(1, Math.floor(Number(needed) || 6));
  if (done <= 0) return -1;
  if (done >= goal) return 7;
  return Math.max(0, Math.min(7, Math.round(8 * done / goal) - 1));
}

function ensureStarJar() {
  if (!S) return null;
  ensureGoalDay();
  const today = wakeDayKey();
  const jar = S.starJar;
  if (!jar || typeof jar !== 'object' || Array.isArray(jar) || jar.day !== today) {
    S.starJar = freshStarJar(today);
  } else {
    S.starJar.fills = Math.max(0, Math.floor(Number(jar.fills) || 0));
    S.starJar.claimed = !!jar.claimed;
    S.starJar.surprisedClaimed = !!jar.surprisedClaimed;
    S.starJar.rewardCoins = Math.max(0, Number(jar.rewardCoins) || 0);
    S.starJar.surprisedCoins = Math.max(0, Number(jar.surprisedCoins) || 0);
    S.starJar.flower = typeof jar.flower === 'string' ? jar.flower : '';
  }
  return S.starJar;
}

function starJarHistorySnapshot(previousKey) {
  const jar = S && S.starJar;
  const sameDay = !!(jar && jar.day === previousKey);
  const energy = S && S.energyCheckIn && S.energyCheckIn.day === previousKey ? S.energyCheckIn.level : '';
  const needed = starJarNeededForLevel(sameDay ? energy : '');
  const fills = sameDay ? Math.max(0, Math.floor(Number(jar.fills) || 0)) : 0;
  return {
    fills,
    needed,
    level: starJarImageLevel(fills, needed),
    claimed: !!(sameDay && jar.claimed),
    surprised: !!(sameDay && jar.surprisedClaimed),
  };
}

// One mood-jar step (empty to half, or half to full) pours a little in.
// The star jar only ever fills. Morning is what sets it down again.
function noteStarJarFill() {
  const jar = ensureStarJar();
  if (!jar) return;
  jar.fills += 1;
  syncStarJarSurprise();
}

// Past a full jar, once: a small bonus. The same gift is paid for going
// past the day's plan, and only the first of those two pays.
// Stopping early never takes coins away.
function syncStarJarSurprise() {
  const jar = ensureStarJar();
  if (!jar || jar.surprisedClaimed) return false;
  const day = S && S.energyCheckIn;
  if (day && day.day === jar.day && day.surprisedClaimed) {
    jar.surprisedClaimed = true;
    return false;
  }
  const needed = starJarNeeded();
  if (!(jar.fills > needed)) return false;
  jar.surprisedClaimed = true;
  if (day && day.day === jar.day) day.surprisedClaimed = true;
  let coins = LIFE_BALANCE.surprisedYourselfCoins;
  if (typeof awardDailyCoins === 'function') {
    const award = awardDailyCoins(LIFE_BALANCE.surprisedYourselfCoins);
    coins = award.coins;
  }
  jar.surprisedCoins = coins;
  if (day && day.day === jar.day) day.surprisedCoins = coins;
  if (typeof toast === 'function') toast('You surprised yourself. +' + coins + ' coins');
  if (window.GameAudio) GameAudio.play('surprise', { musical: true, delay: 280 });
  return true;
}

// Opening a full jar. Its own gift, separate from finishing the plan, once.
function claimStarJarReward() {
  const jar = ensureStarJar();
  if (!jar || jar.claimed || jar.fills < starJarNeeded()) return null;
  jar.claimed = true;
  let coins = LIFE_BALANCE.starJarPopCoins;
  if (typeof awardDailyCoins === 'function') {
    const award = awardDailyCoins(LIFE_BALANCE.starJarPopCoins);
    coins = award.coins;
  }
  jar.rewardCoins = coins;
  return coins;
}

function noteGoalMorning() {
  if (!S || !S.pendingGoalMorning) return;
  S.pendingGoalMorning = false;
  if (window.GameAudio) GameAudio.play('wakeup', { musical: true, volume: 0.85 });
  const showed = typeof maybeShowEnergyCheckIn === 'function' && maybeShowEnergyCheckIn();
  if (window.GameAudio) GameAudio.play('wakeup', { musical: true, volume: 0.85 });
  if (showed) return;
  if (typeof toast === 'function') toast(energyWelcomeMessage());
}

function fillGoalBar(category, amount) {
  const key = goalCategory(category, '');
  if (!key || !(amount > 0) || !S) return 0;
  ensureGoalDay();
  const before = moodJarValue(S.needs[key]);
  // Any real fill moves one stage: empty to half, half to full.
  // A jar that is already full stays full and does not chime again.
  const after = before >= 100 ? 100 : before >= 50 ? 100 : 50;
  S.needs[key] = after;
  const filled = after - before;
  if (filled > 0 && window.GameAudio) {
    if (after >= 100) GameAudio.play('mood-full', { musical: true });
    else GameAudio.play('mood-rise', { volume: 0.78 });
  }
  if (filled > 0) noteStarJarFill();
  return filled;
}

function taskBarFill(energyLevel) {
  const level = taskEnergyRank(energyLevel);
  return LIFE_BALANCE.barFill[level] || LIFE_BALANCE.barFill[1];
}

function nextRepeatAt(intervalMs) {
  const requested = Number(intervalMs) || 0;
  if (requested <= 0) return 0;
  return Date.now() + Math.max(LIFE_BALANCE.minRepeatMs, requested);
}

function clampRepeatMs(repeatMs) {
  const requested = Number(repeatMs) || 0;
  if (requested <= 0) return 0;
  return Math.max(LIFE_BALANCE.minRepeatMs, requested);
}

// The first time a task pays (or is refused because it is brand new), the
// scale sticks to the task so its steps and its completion agree.
// 0 = no payout yet. 1 = full. 0.5 = past the daily full-reward count.
function lockPayoutScale(task) {
  if (!task || typeof task !== 'object') return 1;
  if (Number.isFinite(Number(task.payoutScale))) return Number(task.payoutScale);
  const created = Number(task.createdAt) || 0;
  if (created && Date.now() - created < LIFE_BALANCE.newTaskPayoutDelayMs) {
    task.payoutScale = 0;
    task.payoutCounted = false;
    task.payoutDay = wakeDayKey();
    if (!task.payoutWarned && typeof toast === 'function') {
      task.payoutWarned = true;
      toast('This task can pay out 2 minutes after you add it. Tick it again then to collect.');
      if (window.GameAudio) GameAudio.play('notify', { volume: 0.7 });
    }
    return 0;
  }
  const ledger = ensureRewardLedger();
  ledger.completions += 1;
  const scale = ledger.completions > LIFE_BALANCE.fullRewardCompletions ? LIFE_BALANCE.laterRewardScale : 1;
  task.payoutScale = scale;
  task.payoutCounted = true;
  task.payoutDay = ledger.day;
  return scale;
}

function releasePayoutScale(task) {
  if (!task || !Number.isFinite(Number(task.payoutScale))) return;
  if (task.payoutCounted) {
    const ledger = ensureRewardLedger();
    if (task.payoutDay === ledger.day) ledger.completions = Math.max(0, ledger.completions - 1);
  }
  delete task.payoutScale;
  delete task.payoutCounted;
  delete task.payoutDay;
  delete task.payoutWarned;
  task.goalCredit = false;
}

function releasePayoutIfIdle(task) {
  if (!task) return;
  const steps = task.subtasks || task.steps || [];
  const rewarded = !!task.completionRewarded || !!task.rewarded || steps.some((step) => step && step.rewarded);
  if (!rewarded) releasePayoutScale(task);
}

function noteRealTaskTick() {
  if (S && S.work) S.work.realTaskDuringShift = true;
}

function grantSurpriseCoins(ledger, guaranteed) {
  if (!guaranteed && Math.random() >= LIFE_BALANCE.surpriseChance) return null;
  const room = LIFE_BALANCE.surpriseDailyCap - (Number(ledger.surpriseCoins) || 0);
  if (room < LIFE_BALANCE.surpriseMin) return null;
  const span = LIFE_BALANCE.surpriseMax - LIFE_BALANCE.surpriseMin;
  let amount = LIFE_BALANCE.surpriseMin + Math.floor(Math.random() * (span + 1));
  amount = Math.min(room, amount);
  if (amount < LIFE_BALANCE.surpriseMin && !guaranteed) return null;
  if (amount <= 0) return null;
  const award = awardDailyCoins(amount);
  award.surprise = true;
  ledger.surpriseCoins += amount;
  return award;
}

// Called once when a real task actually finishes. Fills the bar, then
// pays combo and surprise coins onto the same snapshot so untick can revoke them.
function noteFullTaskCompletion(task, category, snapshot) {
  if (!S || !snapshot) return snapshot;
  const goals = ensureGoalDay();
  const key = goalCategory(category, 'heart');
  const scale = task && Number.isFinite(Number(task.payoutScale)) ? Number(task.payoutScale) : 1;
  noteRealTaskTick();
  if (task && task.goalCredit && task.goalCreditDay === S.goalsDay) return snapshot;

  // One completed task linked to this mood. The old point table still
  // decides that the fill is real; the jar only has empty, half, and full.
  let filled = fillGoalBar(key, taskBarFill(task && (task.energyLevel || task.energy)));
  let lowDayComfort = 0;
  let lowDayComfortAward = null;
  const checkIn = S.energyCheckIn;
  if (isLowEnergyDay() && checkIn && !checkIn.lowDayComfortClaimed && typeof awardDailyCoins === 'function') {
    lowDayComfortAward = awardDailyCoins(LIFE_BALANCE.lowDayComfortBonus);
    lowDayComfort = lowDayComfortAward.coins;
    checkIn.lowDayComfortClaimed = true;
    checkIn.lowDayComfortCoins = lowDayComfort;
    if (lowDayComfort && typeof toast === 'function') toast(lowDayComfortText(lowDayComfort));
  }
  goals.tasksDone = Math.max(0, Math.floor(Number(goals.tasksDone) || 0)) + 1;
  goals.categoryCounts = goals.categoryCounts && typeof goals.categoryCounts === 'object' ? goals.categoryCounts : {};
  goals.categoryCounts[key] = (goals.categoryCounts[key] || 0) + 1;
  snapshot.goalCounted = true;
  snapshot.goalCategory = key;
  snapshot.goalDay = S.goalsDay;
  snapshot.barFilled = filled;
  snapshot.lowDayComfort = lowDayComfort;
  snapshot.coinAwards = Array.isArray(snapshot.coinAwards) ? snapshot.coinAwards : [];
  if (lowDayComfortAward && lowDayComfort) {
    snapshot.coins = (Number(snapshot.coins) || 0) + lowDayComfortAward.coins;
    snapshot.coinAwards.push(lowDayComfortAward);
  }
  if (task) {
    task.goalCredit = true;
    task.goalCreditDay = S.goalsDay;
  }
  noteEnergyPlanProgress(task);

  if (!(scale > 0)) return snapshot;
  const ledger = ensureRewardLedger();
  const distinct = Object.keys(goals.categoryCounts).filter((name) => goals.categoryCounts[name] > 0).length;
  if (goals.tasksDone >= LIFE_BALANCE.comboTaskCount && !goals.comboTasksClaimed) {
    goals.comboTasksClaimed = true;
    snapshot.comboTasks = true;
    const award = awardDailyCoins(LIFE_BALANCE.comboTaskCoins);
    snapshot.coins = (Number(snapshot.coins) || 0) + award.coins;
    snapshot.coinAwards.push(award);
    if (typeof toast === 'function') toast('Three tasks done today. +' + award.coins + ' coins');
    if (window.GameAudio) GameAudio.play('combo', { musical: true });
  }
  let varietySurprise = false;
  if (distinct >= LIFE_BALANCE.comboCategoryCount && !goals.comboVarietyClaimed) {
    goals.comboVarietyClaimed = true;
    snapshot.comboVariety = true;
    const energy = LIFE_BALANCE.comboVarietyEnergy;
    if (typeof ENERGY_MAX === 'number') {
      S.energy = Math.min(ENERGY_MAX, (Number(S.energy) || 0) + energy);
    } else {
      S.energy = (Number(S.energy) || 0) + energy;
    }
    snapshot.energy = (Number(snapshot.energy) || 0) + energy;
    if (window.GameAudio) GameAudio.play('energy', { volume: 0.55, delay: 90 });
    const award = grantSurpriseCoins(ledger, true);
    varietySurprise = !!award;
    if (award) {
      snapshot.coins = (Number(snapshot.coins) || 0) + award.coins;
      snapshot.coinAwards.push(award);
    }
    if (typeof toast === 'function') {
      toast('Three kinds of care today. +' + energy + ' energy' + (award ? ' and a +' + award.coins + ' coin surprise' : ''));
    }
    if (window.GameAudio && !snapshot.comboTasks) GameAudio.play('combo', { musical: true });
  }
  if (!varietySurprise) {
    const award = grantSurpriseCoins(ledger, false);
    if (award) {
      snapshot.surprise = true;
      snapshot.coins = (Number(snapshot.coins) || 0) + award.coins;
      snapshot.coinAwards.push(award);
      if (typeof toast === 'function') toast('A little surprise. +' + award.coins + ' coins');
      if (window.GameAudio) GameAudio.play('surprise', { musical: true });
    }
  }
  return snapshot;
}

function revokeGoalCompletion(snapshot) {
  if (!S || !snapshot || !snapshot.goalCounted) return;
  const goals = S.dailyGoals;
  if (goals && typeof goals === 'object') {
    goals.tasksDone = Math.max(0, (Number(goals.tasksDone) || 0) - 1);
    if (snapshot.goalCategory && goals.categoryCounts) {
      goals.categoryCounts[snapshot.goalCategory] = Math.max(0, (goals.categoryCounts[snapshot.goalCategory] || 0) - 1);
      if (!goals.categoryCounts[snapshot.goalCategory]) delete goals.categoryCounts[snapshot.goalCategory];
    }
    if (snapshot.comboTasks) goals.comboTasksClaimed = false;
    if (snapshot.comboVariety) goals.comboVarietyClaimed = false;
  }
  if (snapshot.goalDay && snapshot.goalDay === S.goalsDay && snapshot.goalCategory && (Number(snapshot.barFilled) || 0) > 0) {
    stepMoodJarBack(snapshot.goalCategory);
  }
  if (snapshot.lowDayComfort && S.energyCheckIn) {
    S.energyCheckIn.lowDayComfortClaimed = false;
    S.energyCheckIn.lowDayComfortCoins = 0;
  }
  if (snapshot.surprise || snapshot.comboVariety) {
    const ledger = ensureRewardLedger();
    const surpriseCoins = (Array.isArray(snapshot.coinAwards) ? snapshot.coinAwards : []).reduce((sum, award) => {
      if (!award || !award.surprise) return sum;
      return sum + (Number(award.baseCoins) || 0);
    }, 0);
    ledger.surpriseCoins = Math.max(0, ledger.surpriseCoins - surpriseCoins);
  }
}

function habitFillTarget(goal) {
  const type = goal && goal.type;
  return LIFE_BALANCE.habitFill[type] || LIFE_BALANCE.habitFill.default;
}

function onHabitProgress(goal, record, dateKey) {
  if (!S || !goal || !record) return;
  ensureGoalDay();
  const category = categoryForHabit(goal);
  const target = Math.max(1, Number(goal.target) || 1);
  const countedTypes = { water: true, steps: true, protein: true };
  let fraction = 0;
  if (countedTypes[goal.type]) {
    fraction = Math.max(0, Math.min(1, (Number(record.value) || 0) / target));
    if (record.status === 'complete') fraction = 1;
  } else if (record.status === 'complete') {
    fraction = 1;
  }
  const desired = Math.round(habitFillTarget(goal) * fraction);
  const applied = Math.max(0, Number(record.goalApplied) || 0);
  const delta = desired - applied;
  if (delta > 0) {
    record.goalApplied = applied + delta;
    if (goal.type === 'water' && window.GameAudio) GameAudio.play('water', { volume: 0.7 });
  }
  // Partial progress stays on the same jar. The stage changes once,
  // when the habit is actually finished.
  const habitComplete = record.status === 'complete' || fraction >= 1;
  if (habitComplete && !record.moodJarApplied) {
    record.moodJarApplied = true;
    fillGoalBar(category, Math.max(1, habitFillTarget(goal)));
  }
  const today = balanceDateKey(new Date());
  if (record.status === 'complete' && dateKey === today && !record.streakNoted) {
    record.streakNoted = true;
    noteRealTaskTick();
    if (goal.type !== 'water' && window.GameAudio) GameAudio.play('confirm', { volume: 0.8 });
    if (typeof recordTaskStreak === 'function') recordTaskStreak();
    maybeAwardWeeklyHabitBonus();
  }
  if (typeof updateUI === 'function') updateUI();
}

function maybeAwardWeeklyHabitBonus() {
  const streak = S && S.habitStreak;
  if (!streak || !streak.goal) return;
  const needed = Math.max(1, Math.floor(Number(streak.goal.daysPerWeek) || 1));
  const done = Object.values(streak.days || {}).filter((day) => day && day.status === 'complete').length;
  if (done < needed || streak.weekBonusClaimed === streak.weekStart) return;
  streak.weekBonusClaimed = streak.weekStart;
  const award = awardDailyCoins(LIFE_BALANCE.weeklyHabitBonusCoins);
  if (typeof toast === 'function') toast('Weekly habit goal met. +' + award.coins + ' coins');
  if (window.GameAudio) GameAudio.play('plan', { musical: true });
}

function regenerateEnergy(now) {
  if (!S) return 0;
  now = now || Date.now();
  if (S.unlimitedEnergy) {
    if (typeof ENERGY_MAX === 'number') S.energy = ENERGY_MAX;
    S.energyAccruedAt = now;
    return 0;
  }
  const max = typeof ENERGY_MAX === 'number' ? ENERGY_MAX : 20;
  S.energy = Math.max(0, Math.min(max, Number(S.energy) || 0));
  if (!Number.isFinite(Number(S.energyAccruedAt))) S.energyAccruedAt = now;
  if (S.energy >= max) {
    S.energy = max;
    S.energyAccruedAt = now;
    return 0;
  }
  const elapsed = Math.max(0, now - Number(S.energyAccruedAt));
  const points = Math.floor(elapsed / LIFE_BALANCE.energyRegenMs);
  if (!points) return 0;
  const gained = Math.min(points, max - S.energy);
  S.energy += gained;
  S.energyAccruedAt = Number(S.energyAccruedAt) + points * LIFE_BALANCE.energyRegenMs;
  if (S.energy >= max) S.energyAccruedAt = now;
  if (gained > 0 && window.GameAudio) GameAudio.play('energy', { volume: 0.5 });
  return gained;
}

function lowDayComfortText(coins) {
  const template = LIFE_BALANCE.lowDayComfortMessage || 'A gentle day. +{coins} coins, and that is plenty.';
  return String(template).replace('{coins}', String(coins));
}

function suggestEasyTask() {
  const tasks = Array.isArray(S && S.tasks) ? S.tasks : [];
  const easy = tasks.find((task) => task && !task.completed && taskEnergyRank(task.energyLevel) === 1 && task.title);
  if (easy) return easy.title;
  return 'Drink a glass of water';
}

function considerWelcomeBack() {
  if (!S) return;
  const last = Number(S.lastSeen);
  if (!Number.isFinite(last) || last <= 0) return;
  if (S.welcomeGrantedFor === last) return;
  const away = Date.now() - last;
  if (away < LIFE_BALANCE.welcomeAwayMs) return;
  S.welcomeGrantedFor = last;
  const award = awardDailyCoins(LIFE_BALANCE.welcomeCoins);
  const suggestion = suggestEasyTask();
  showWelcomeBack(award.coins, suggestion);
}

function showWelcomeBack(coins, suggestion) {
  const existing = document.getElementById('welcome-back-backdrop');
  if (existing) existing.remove();
  const backdrop = document.createElement('div');
  backdrop.id = 'welcome-back-backdrop';
  backdrop.className = 'welcome-back-backdrop';
  const card = document.createElement('section');
  card.className = 'welcome-back-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'welcome-back-title');
  const title = document.createElement('h2');
  title.id = 'welcome-back-title';
  title.textContent = 'Welcome back';
  const copy = document.createElement('p');
  copy.textContent = 'The house kept your place. +' + coins + ' coins are here for you, and a gentle place to start is: ' + suggestion + '.';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'primary';
  button.textContent = 'Lovely';
  const closeWelcome = () => {
    backdrop.remove();
    if (typeof maybeShowEnergyCheckIn === 'function') maybeShowEnergyCheckIn();
  };
  button.addEventListener('click', closeWelcome);
  card.append(title, copy, button);
  backdrop.appendChild(card);
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) closeWelcome(); });
  document.body.appendChild(backdrop);
  if (window.GameAudio) GameAudio.play('notify');
  button.focus();
}

function streakMilestoneList(count) {
  const rewards = LIFE_BALANCE.streakMilestones.slice();
  const after = LIFE_BALANCE.streakRepeatAfter;
  const every = LIFE_BALANCE.streakRepeatEvery;
  if (count > after && every > 0) {
    for (let day = after + every; day <= count; day += every) {
      rewards.push({ days: day, coins: LIFE_BALANCE.streakRepeatCoins, energy: 0 });
    }
  }
  return rewards;
}

function upcomingStreakMilestone(count) {
  const after = LIFE_BALANCE.streakRepeatAfter;
  const every = LIFE_BALANCE.streakRepeatEvery;
  const nextRepeat = count < after + every
    ? after + every
    : after + every * (Math.floor((count - after) / every) + 1);
  return { days: nextRepeat, coins: LIFE_BALANCE.streakRepeatCoins, energy: 0 };
}

window.LIFE_BALANCE = LIFE_BALANCE;
window.GOAL_BARS = GOAL_BARS;
window.lifeGoals = {
  onHabitProgress,
  noteFullTaskCompletion,
  lockPayoutScale,
  releasePayoutIfIdle,
  releasePayoutScale,
  fillGoalBar,
  wakeDayKey,
  ensureGoalDay,
  migrateGoalSave,
  regenerateEnergy,
  considerWelcomeBack,
  suggestEnergyPlan,
  ensureEnergyCheckIn,
  taskEnergyTag,
  taskEnergyRank,
  energyLevelLabel,
  migrateDayEnergyLevel,
  isEnergyPlanned,
  toggleEnergyPlan,
  energyWelcomeMessage,
  missedDayWasLowEnergy,
  isLowEnergyDay,
  ensureStarJar,
  starJarNeeded,
  starJarImageLevel,
  syncStarJarSurprise,
  claimStarJarReward,
};
