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
  // Flip this on to type the old gift codes (unlimitedcoins, unlockall, …).
  // Off by default so a normal save cannot cheat.
  developerCodes: false,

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
  // High tasks also roll multiplierChance for one multiplier coin.
  rewards: {
    1: { coins: 5, energy: 2, xp: 10, multiplierChance: 0 },
    2: { coins: 12, energy: 0, xp: 20, multiplierChance: 0 },
    3: { coins: 25, energy: 0, xp: 35, multiplierChance: 0.25 },
  },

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

  // Bump this if the goal migration below needs to run again.
  // 2 is the four bars: Health, Comfort, Social, Hygiene.
  goalsSaveVersion: 2,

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

function ensureGoalShape() {
  const incoming = S.needs && typeof S.needs === 'object' ? S.needs : {};
  const needs = emptyGoalBars();
  GOAL_IDS.forEach((key) => { needs[key] = clampNeedValue(incoming[key]); });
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
    S.dayHistory = (Array.isArray(S.dayHistory) ? S.dayHistory : []).map((entry) => {
      if (!entry || typeof entry !== 'object') return entry;
      const categories = Array.isArray(entry.categories)
        ? Array.from(new Set(entry.categories.map((key) => GOAL_IDS.includes(key) ? key : LEGACY_GOAL[key]).filter(Boolean)))
        : [];
      return { ...entry, bars: foldGoalBars(entry.bars), categories };
    });
    if (S.dailyGoals && typeof S.dailyGoals === 'object') {
      S.dailyGoals.categoryCounts = foldCategoryCounts(S.dailyGoals.categoryCounts);
    }
    assignGoalCategories();
    S.goalsSaveVersion = LIFE_BALANCE.goalsSaveVersion;
  }
  ensureGoalShape();
  ensureRewardLedger();
  ensureRestToken();
  // goalsDay is left alone when it is missing, so this first morning keeps
  // the converted bars instead of wiping them as a reset.
  ensureGoalDay();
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
    return S.dailyGoals;
  }
  if (S.goalsDay === today) return S.dailyGoals;
  // Wake time moved backwards (the player set a later morning). Keep the
  // bars they have already filled today.
  if (S.goalsDay > today) {
    S.goalsDay = today;
    return S.dailyGoals;
  }
  archiveGoalDay(S.goalsDay);
  S.needs = emptyGoalBars();
  S.dailyGoals = freshDailyGoals();
  S.goalsDay = today;
  S.rewardLedger = { day: today, completions: 0, surpriseCoins: 0, shiftCoins: 0 };
  S.pendingGoalMorning = true;
  return S.dailyGoals;
}

function noteGoalMorning() {
  if (!S || !S.pendingGoalMorning) return;
  S.pendingGoalMorning = false;
  if (typeof toast === 'function') {
    toast('Good morning. Yesterday is saved for your diary, and today starts at not yet.');
  }
  if (window.GameAudio) GameAudio.play('wakeup', { musical: true, volume: 0.85 });
}

function fillGoalBar(category, amount) {
  const key = goalCategory(category, '');
  if (!key || !(amount > 0) || !S) return 0;
  ensureGoalDay();
  const before = clampNeedValue(S.needs[key]);
  const after = Math.min(100, before + amount);
  S.needs[key] = after;
  const filled = after - before;
  if (filled > 0 && window.GameAudio) {
    if (before < 100 && after >= 100) GameAudio.play('mood-full', { musical: true });
    else GameAudio.play('mood-rise', { volume: 0.78 });
  }
  return filled;
}

function taskBarFill(energyLevel) {
  const level = Math.max(1, Math.min(3, Math.floor(Number(energyLevel) || 1)));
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

  const filled = fillGoalBar(key, taskBarFill(task && (task.energyLevel || task.energy)));
  goals.tasksDone = Math.max(0, Math.floor(Number(goals.tasksDone) || 0)) + 1;
  goals.categoryCounts = goals.categoryCounts && typeof goals.categoryCounts === 'object' ? goals.categoryCounts : {};
  goals.categoryCounts[key] = (goals.categoryCounts[key] || 0) + 1;
  snapshot.goalCounted = true;
  snapshot.goalCategory = key;
  snapshot.goalDay = S.goalsDay;
  snapshot.barFilled = filled;
  snapshot.coinAwards = Array.isArray(snapshot.coinAwards) ? snapshot.coinAwards : [];
  if (task) {
    task.goalCredit = true;
    task.goalCreditDay = S.goalsDay;
  }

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
  if (snapshot.goalDay && snapshot.goalDay === S.goalsDay && snapshot.goalCategory) {
    S.needs[snapshot.goalCategory] = Math.max(0, clampNeedValue(S.needs[snapshot.goalCategory]) - (Number(snapshot.barFilled) || 0));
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
    fillGoalBar(category, delta);
    record.goalApplied = applied + delta;
    if (goal.type === 'water' && window.GameAudio) GameAudio.play('water', { volume: 0.7 });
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

function suggestEasyTask() {
  const tasks = Array.isArray(S && S.tasks) ? S.tasks : [];
  const easy = tasks.find((task) => task && !task.completed && (Number(task.energyLevel) || 1) === 1 && task.title);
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
  button.addEventListener('click', () => backdrop.remove());
  card.append(title, copy, button);
  backdrop.appendChild(card);
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) backdrop.remove(); });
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
};
