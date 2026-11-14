(function () {
  'use strict';

  const DAY_MS = 24 * 60 * 60 * 1000;
  const PET_OPTIONS = [
    { id: 'dog', name: 'Dog', x: 0.076, y: 0.131, w: 0.182, h: 0.336 },
    { id: 'cat', name: 'Cat', x: 0.296, y: 0.131, w: 0.181, h: 0.336 },
    { id: 'small-mammal', name: 'Small Mammal', x: 0.522, y: 0.131, w: 0.181, h: 0.336 },
    { id: 'bird', name: 'Bird', x: 0.185, y: 0.537, w: 0.183, h: 0.334 },
    { id: 'fish', name: 'Fish', x: 0.410, y: 0.537, w: 0.181, h: 0.334 },
    { id: 'reptile', name: 'Reptile', x: 0.630, y: 0.537, w: 0.184, h: 0.334 },
  ];
  const PET_TASK_TEMPLATES = [
    { id: 'dog-feeding-water', petId: 'dog', title: 'Feeding & refreshing water', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'dog-walking-exercise', petId: 'dog', title: 'Walking & active exercise', energy: 2, frequency: '1-2x Daily', intervalMs: 12 * 60 * 60 * 1000 },
    { id: 'dog-yard-cleanup', petId: 'dog', title: 'Yard cleanup / poop scooping', energy: 2, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'dog-brushing-coat', petId: 'dog', title: 'Brushing & coat maintenance', energy: 1, frequency: 'Weekly', intervalMs: 7 * DAY_MS },
    { id: 'dog-bathing-nails', petId: 'dog', title: 'Bathing & nail trimming', energy: 3, frequency: 'Monthly', intervalMs: 30 * DAY_MS },
    { id: 'cat-feeding-water', petId: 'cat', title: 'Feeding & refreshing water', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'cat-litter-scoop', petId: 'cat', title: 'Litter box scooping', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'cat-litter-deep-clean', petId: 'cat', title: 'Litter box deep clean & wash', energy: 2, frequency: 'Weekly', intervalMs: 7 * DAY_MS },
    { id: 'cat-active-play', petId: 'cat', title: 'Active playtime', energy: 2, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'cat-brushing', petId: 'cat', title: 'Brushing', energy: 1, frequency: 'Weekly', intervalMs: 7 * DAY_MS },
    { id: 'small-mammal-feeding-water', petId: 'small-mammal', title: 'Feeding & refilling water bottle', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'small-mammal-spot-clean', petId: 'small-mammal', title: 'Spot cleaning enclosure', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'small-mammal-bedding-change', petId: 'small-mammal', title: 'Full bedding change & scrubbing', energy: 3, frequency: 'Weekly', intervalMs: 7 * DAY_MS },
    { id: 'small-mammal-floor-time', petId: 'small-mammal', title: 'Out-of-cage floor time', energy: 2, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'bird-food-water', petId: 'bird', title: 'Refilling food & water', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'bird-cage-liner', petId: 'bird', title: 'Changing cage liner', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'bird-cage-scrub', petId: 'bird', title: 'Deep cage scrub & perch wash', energy: 2, frequency: 'Weekly', intervalMs: 7 * DAY_MS },
    { id: 'bird-social-training', petId: 'bird', title: 'Social interaction & training', energy: 2, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'fish-feeding', petId: 'fish', title: 'Feeding', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'fish-water-test', petId: 'fish', title: 'Water chemistry testing', energy: 1, frequency: 'Weekly', intervalMs: 7 * DAY_MS },
    { id: 'fish-water-change', petId: 'fish', title: 'Partial water change (20-30%)', energy: 3, frequency: 'Bi-weekly', intervalMs: 14 * DAY_MS },
    { id: 'fish-algae-filter', petId: 'fish', title: 'Algae scrubbing / filter check', energy: 2, frequency: 'Monthly', intervalMs: 30 * DAY_MS },
    { id: 'reptile-feeding', petId: 'reptile', title: 'Feeding (insects/greens)', energy: 1, frequency: 'Varies, usually 1-3 days', intervalMs: 2 * DAY_MS },
    { id: 'reptile-water-bowl', petId: 'reptile', title: 'Refreshing water bowl', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'reptile-spot-clean', petId: 'reptile', title: 'Spot cleaning waste', energy: 1, frequency: 'Daily', intervalMs: DAY_MS },
    { id: 'reptile-deep-clean', petId: 'reptile', title: 'Full terrarium deep clean', energy: 3, frequency: 'Monthly', intervalMs: 30 * DAY_MS },
  ];
  const PET_MAP = new Map(PET_OPTIONS.map((pet) => [pet.id, pet]));
  const TEMPLATE_MAP = new Map(PET_TASK_TEMPLATES.map((task) => [task.id, task]));
  const FREQUENCY_INTERVALS = new Map(PET_TASK_TEMPLATES.map((task) => [task.frequency, task.intervalMs]));
  let context = null;
  let wizardStep = '';
  let editingSetup = false;
  let draftPetIds = [];
  let draftTemplateIds = [];
  let filterPetId = '*';
  let filterEnergy = '*';
  let filterStatus = '*';
  let filterOpen = false;
  let petIconSheet = null;
  let petIconLoadFailed = false;
  const petIconCanvases = new Map();

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function currentState() {
    return context && context.getState ? context.getState() : null;
  }

  function makeId(prefix) {
    return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  }

  function normalizeTask(task, fallbackPetId) {
    if (!task || typeof task !== 'object') return null;
    const template = TEMPLATE_MAP.get(task.templateId || task.id);
    const petId = PET_MAP.has(task.petId) ? task.petId : (template ? template.petId : fallbackPetId);
    if (!PET_MAP.has(petId)) return null;
    const frequency = typeof task.frequency === 'string' && task.frequency
      ? task.frequency : (template ? template.frequency : 'Weekly');
    const intervalMs = Number.isFinite(task.intervalMs) && task.intervalMs > 0
      ? task.intervalMs : (FREQUENCY_INTERVALS.get(frequency) || (template ? template.intervalMs : 7 * DAY_MS));
    let nextAt = Number.isFinite(task.nextAt) && task.nextAt > 0 ? task.nextAt : 0;
    let completed = !!task.completed || nextAt > Date.now();
    if (completed && !nextAt) nextAt = Date.now() + intervalMs;
    return {
      id: typeof task.id === 'string' && task.id ? task.id : makeId('pet_task'),
      templateId: template && !task.isCustom ? template.id : '',
      isCustom: !!task.isCustom || !template,
      petId,
      title: typeof task.title === 'string' && task.title.trim() ? task.title.trim() : (template ? template.title : 'Pet care task'),
      energy: typeof taskEnergyTag === 'function'
        ? taskEnergyTag(task.energy != null && task.energy !== '' ? task.energy : (template ? template.energy : 'low'))
        : (Number.isFinite(task.energy) ? task.energy : (template ? template.energy : 1)),
      frequency,
      intervalMs,
      completed,
      nextAt,
      delegated: !!task.delegated,
      rewarded: !!task.rewarded,
      rewardSnapshot: task.rewardSnapshot && typeof task.rewardSnapshot === 'object' ? task.rewardSnapshot : null,
      goalCategory: typeof resolvedGoalCategory === 'function' ? resolvedGoalCategory(task, 'pets') : 'social',
    };
  }

  function currentSetup() {
    const state = currentState();
    if (!state) return null;
    if (!state.petSetup || typeof state.petSetup !== 'object' || Array.isArray(state.petSetup)) {
      state.petSetup = { complete: false, petIds: [], taskIds: [], tasks: [] };
    }
    const setup = state.petSetup;
    setup.petIds = Array.isArray(setup.petIds)
      ? Array.from(new Set(setup.petIds.filter((id) => PET_MAP.has(id)))) : [];
    const fallbackPetId = setup.petIds[0] || PET_OPTIONS[0].id;
    setup.tasks = Array.isArray(setup.tasks)
      ? setup.tasks.map((task) => normalizeTask(task, fallbackPetId)).filter(Boolean) : [];
    if (!setup.petIds.length && setup.tasks.length) {
      setup.petIds = Array.from(new Set(setup.tasks.map((task) => task.petId)));
    }
    setup.tasks = setup.tasks.filter((task) => setup.petIds.includes(task.petId));
    setup.taskIds = setup.tasks.filter((task) => task.templateId).map((task) => task.templateId);
    setup.noPets = !!setup.noPets;
    setup.complete = !!setup.complete && (setup.petIds.length > 0 || setup.noPets);
    setup.modelVersion = 1;
    return setup;
  }

  function petLabel(petId) {
    const pet = PET_MAP.get(petId);
    return pet ? pet.name : 'Pet';
  }

  function preparePetIcons() {
    const sheet = petIconSheet;
    if (!sheet || !sheet.naturalWidth || !sheet.naturalHeight) return;
    PET_OPTIONS.forEach((pet) => {
      const icon = document.createElement('canvas');
      icon.width = 128;
      icon.height = 128;
      const drawing = icon.getContext('2d');
      if (!drawing) return;
      drawing.imageSmoothingEnabled = false;
      const sx = Math.round(pet.x * sheet.naturalWidth);
      const sy = Math.round(pet.y * sheet.naturalHeight);
      const sw = Math.round(pet.w * sheet.naturalWidth);
      const sh = Math.round(pet.h * sheet.naturalHeight);
      drawing.drawImage(sheet, sx, sy, sw, sh, 0, 0, icon.width, icon.height);
      petIconCanvases.set(pet.id, icon);
    });
    petIconSheet = null;
    refreshIcons();
  }

  function drawPetIcon(canvas, petId, filterIcon) {
    if (!canvas) return;
    const size = filterIcon ? 42 : 80;
    canvas.width = size;
    canvas.height = size;
    const drawing = canvas.getContext('2d');
    if (!drawing) return;
    drawing.clearRect(0, 0, size, size);
    drawing.imageSmoothingEnabled = false;
    const pet = PET_MAP.get(petId);
    const icon = petIconCanvases.get(petId);
    if (icon && pet) {
      drawing.drawImage(icon, 0, 0, icon.width, icon.height, 0, 0, size, size);
    } else {
      drawing.fillStyle = '#c3aee8';
      drawing.font = 'bold 28px PixeloidSans, sans-serif';
      drawing.textAlign = 'center';
      drawing.textBaseline = 'middle';
      drawing.fillText(pet ? pet.name.slice(0, 1) : '?', size / 2, size / 2);
    }
  }

  function appendEnergy(parent, level) {
    const energy = typeof taskEnergyRank === 'function' ? taskEnergyRank(level) : Math.max(1, Math.min(3, Number(level) || 1));
    const bolts = document.createElement('span');
    bolts.className = 'cleaning-energy cleaning-energy-' + energy;
    bolts.textContent = Array(energy).fill('⚡').join('');
    bolts.setAttribute('role', 'img');
    bolts.setAttribute('aria-label', ['Low', 'Medium', 'High'][energy - 1] + ' energy');
    bolts.title = ['Low', 'Medium', 'High'][energy - 1] + ' energy';
    parent.appendChild(bolts);
  }

  function makePetTile(pet, selected, onChange) {
    const label = document.createElement('label');
    label.className = 'cleaning-room-choice pet-choice' + (selected ? ' selected' : '');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!selected;
    checkbox.setAttribute('aria-label', 'Include ' + pet.name);
    const canvas = document.createElement('canvas');
    canvas.className = 'cleaning-room-icon pet-icon';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', pet.name + ' icon');
    drawPetIcon(canvas, pet.id, false);
    const name = document.createElement('span');
    name.textContent = pet.name;
    checkbox.addEventListener('change', () => {
      label.classList.toggle('selected', checkbox.checked);
      onChange(checkbox.checked);
    });
    label.append(checkbox, canvas, name);
    return label;
  }

  function appendTemplatePreview(parent, template) {
    const details = document.createElement('details');
    details.className = 'cleaning-template-preview pet-task-template-preview';
    const summary = document.createElement('summary');
    summary.textContent = 'Task details';
    const list = document.createElement('ul');
    [template.title, template.frequency, ['Low', 'Medium', 'High'][template.energy - 1] + ' energy'].forEach((text) => {
      const item = document.createElement('li');
      item.textContent = text;
      list.appendChild(item);
    });
    details.append(summary, list);
    parent.appendChild(details);
  }

  function ensurePetIconSheet() {
    if (petIconCanvases.size || petIconSheet || petIconLoadFailed) return;
    petIconSheet = new Image();
    petIconSheet.onload = preparePetIcons;
    petIconSheet.onerror = () => { petIconSheet = null; petIconLoadFailed = true; refreshIcons(); };
    petIconSheet.src = 'assets/Pets icons.png';
  }

  function renderWizard() {
    const root = $('#pets-setup-view');
    const dashboard = $('#pets-dashboard-view');
    if (!root || !dashboard) return;
    ensurePetIconSheet();
    root.classList.remove('hidden');
    dashboard.classList.add('hidden');
    root.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'cleaning-setup-card pet-setup-card';
    const indicator = document.createElement('div');
    indicator.className = 'cleaning-step-indicator';
    indicator.textContent = wizardStep === 'pets' ? 'STEP 1 OF 2' : 'STEP 2 OF 2';
    const heading = document.createElement('h3');
    heading.className = 'cleaning-setup-title';
    heading.textContent = wizardStep === 'pets' ? 'Choose Your Pets' : 'Choose Pet Care Tasks';
    const copy = document.createElement('p');
    copy.className = 'cleaning-setup-copy';
    copy.textContent = wizardStep === 'pets'
      ? 'Select the pets you care for. You can change this later.'
      : 'Choose the chores you want to add to your task list. You can edit the details of the tasks later.';
    card.append(indicator, heading, copy);
    if (wizardStep === 'pets') {
      const noPetsButton = document.createElement('button');
      noPetsButton.type = 'button';
      noPetsButton.className = 'pet-no-pets-button';
      noPetsButton.textContent = "I don't own any pets";
      noPetsButton.addEventListener('click', finishNoPets);
      card.appendChild(noPetsButton);
    }
    const actions = document.createElement('div');
    actions.className = 'cleaning-wizard-actions';

    if (wizardStep === 'pets') {
      const grid = document.createElement('div');
      grid.className = 'cleaning-room-grid pet-grid';
      PET_OPTIONS.forEach((pet) => {
        grid.appendChild(makePetTile(pet, draftPetIds.includes(pet.id), (checked) => {
          if (checked && !draftPetIds.includes(pet.id)) draftPetIds.push(pet.id);
          if (!checked) {
            draftPetIds = draftPetIds.filter((id) => id !== pet.id);
            draftTemplateIds = draftTemplateIds.filter((id) => TEMPLATE_MAP.get(id).petId !== pet.id);
          }
          const button = $('#pets-wizard-continue', actions);
          if (button) button.disabled = draftPetIds.length === 0;
          const count = $('#pets-selected-count', card);
          if (count) count.textContent = draftPetIds.length + ' pet' + (draftPetIds.length === 1 ? '' : 's') + ' selected';
        }));
      });
      card.appendChild(grid);
      const count = document.createElement('p');
      count.className = 'cleaning-setup-copy';
      count.id = 'pets-selected-count';
      count.textContent = draftPetIds.length + ' pet' + (draftPetIds.length === 1 ? '' : 's') + ' selected';
      card.appendChild(count);
    } else {
      const groups = document.createElement('div');
      groups.className = 'cleaning-task-groups pet-task-groups';
      PET_OPTIONS.filter((pet) => draftPetIds.includes(pet.id)).forEach((pet) => {
        const group = document.createElement('section');
        group.className = 'cleaning-room-task-group pet-task-group';
        const groupHeading = document.createElement('h4');
        groupHeading.className = 'cleaning-room-task-heading';
        const icon = document.createElement('canvas');
        icon.className = 'cleaning-room-icon pet-icon';
        icon.setAttribute('role', 'img');
        icon.setAttribute('aria-label', pet.name + ' icon');
        drawPetIcon(icon, pet.id, false);
        const headingText = document.createElement('span');
        headingText.textContent = pet.name;
        groupHeading.append(icon, headingText);
        group.appendChild(groupHeading);
        PET_TASK_TEMPLATES.filter((task) => task.petId === pet.id).forEach((template) => {
          const choice = document.createElement('article');
          choice.className = 'cleaning-task-choice' + (draftTemplateIds.includes(template.id) ? ' selected' : '');
          const label = document.createElement('label');
          label.className = 'cleaning-task-choice-label';
          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.checked = draftTemplateIds.includes(template.id);
          checkbox.setAttribute('aria-label', 'Include ' + template.title);
          const title = document.createElement('span');
          title.className = 'cleaning-task-choice-title';
          title.textContent = template.title;
          label.append(checkbox, title);
          checkbox.addEventListener('change', () => {
            choice.classList.toggle('selected', checkbox.checked);
            if (checkbox.checked && !draftTemplateIds.includes(template.id)) draftTemplateIds.push(template.id);
            if (!checkbox.checked) draftTemplateIds = draftTemplateIds.filter((id) => id !== template.id);
          });
          choice.appendChild(label);
          const meta = document.createElement('div');
          meta.className = 'cleaning-task-choice-meta';
          const frequency = document.createElement('span');
          frequency.textContent = template.frequency;
          meta.appendChild(frequency);
          appendEnergy(meta, template.energy);
          choice.appendChild(meta);
          appendTemplatePreview(choice, template);
          group.appendChild(choice);
        });
        groups.appendChild(group);
      });
      card.appendChild(groups);
      const back = document.createElement('button');
      back.type = 'button';
      back.textContent = 'Back';
      back.addEventListener('click', () => { wizardStep = 'pets'; renderWizard(); });
      actions.appendChild(back);
    }

    const continueButton = document.createElement('button');
    continueButton.id = 'pets-wizard-continue';
    continueButton.type = 'button';
    continueButton.className = 'primary';
    continueButton.textContent = wizardStep === 'pets' ? 'Continue' : (editingSetup ? 'Save setup' : 'Continue');
    continueButton.disabled = wizardStep === 'pets' && draftPetIds.length === 0;
    continueButton.addEventListener('click', () => {
      if (wizardStep === 'pets') {
        wizardStep = 'tasks';
        if (!editingSetup) draftTemplateIds = [];
        renderWizard();
      } else {
        finishSetup();
      }
    });
    actions.appendChild(continueButton);
    card.appendChild(actions);
    root.appendChild(card);
  }

  function taskFromTemplate(template, previous) {
    return normalizeTask({
      id: previous && previous.id ? previous.id : template.id,
      templateId: template.id,
      petId: template.petId,
      title: previous && previous.title ? previous.title : template.title,
      energy: typeof taskEnergyTag === 'function'
        ? taskEnergyTag(previous && previous.energy != null && previous.energy !== '' ? previous.energy : template.energy)
        : (previous && Number.isFinite(previous.energy) ? previous.energy : template.energy),
      frequency: previous && previous.frequency ? previous.frequency : template.frequency,
      intervalMs: previous && Number.isFinite(previous.intervalMs) && previous.intervalMs > 0 ? previous.intervalMs : template.intervalMs,
      completed: previous && previous.completed,
      nextAt: previous && previous.nextAt,
      delegated: previous && previous.delegated,
      rewarded: previous && previous.rewarded,
      rewardSnapshot: previous && previous.rewardSnapshot,
      isCustom: false,
    }, template.petId);
  }

  function finishNoPets() {
    const setup = currentSetup();
    if (!setup) return;
    setup.noPets = true;
    setup.complete = true;
    setup.modelVersion = 1;
    editingSetup = false;
    wizardStep = '';
    if (context.save) context.save();
    if (context.onNoPets) context.onNoPets();
  }

  function finishSetup() {
    const setup = currentSetup();
    if (!setup) return;
    const previousTasks = setup.tasks.slice();
    const selectedTemplates = draftTemplateIds.map((id) => TEMPLATE_MAP.get(id))
      .filter((template) => template && draftPetIds.includes(template.petId));
    const recurringTasks = selectedTemplates.map((template) => {
      const previous = previousTasks.find((task) => task.templateId === template.id && !task.isCustom);
      return taskFromTemplate(template, previous);
    });
    const customTasks = previousTasks.filter((task) => task.isCustom && draftPetIds.includes(task.petId));
    setup.petIds = draftPetIds.slice();
    setup.tasks = recurringTasks.concat(customTasks);
    setup.taskIds = recurringTasks.map((task) => task.templateId);
    setup.noPets = false;
    setup.complete = true;
    setup.modelVersion = 1;
    editingSetup = false;
    wizardStep = '';
    if (context.save) context.save();
    renderDashboard();
  }

  function open(editing) {
    const setup = currentSetup();
    if (!setup) return;
    closeTaskForm();
    editingSetup = !!editing;
    draftPetIds = editingSetup ? setup.petIds.slice() : [];
    draftTemplateIds = editingSetup
      ? setup.tasks.filter((task) => !task.isCustom && task.templateId).map((task) => task.templateId)
      : [];
    wizardStep = 'pets';
    renderWizard();
  }

  function makeFilterButton(label, selected, onClick, pet) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = (pet ? 'cleaning-filter-room-button' : 'cleaning-energy-filter') + (selected ? ' selected' : '');
    button.setAttribute('aria-pressed', String(selected));
    if (pet) {
      const canvas = document.createElement('canvas');
      canvas.className = 'cleaning-room-icon cleaning-filter-icon pet-icon';
      canvas.setAttribute('aria-hidden', 'true');
      drawPetIcon(canvas, pet.id, true);
      const text = document.createElement('span');
      text.textContent = label;
      button.append(canvas, text);
    } else if (label === 'Low' || label === 'Medium' || label === 'High') {
      appendEnergy(button, label === 'Low' ? 1 : label === 'Medium' ? 2 : 3);
      button.setAttribute('aria-label', label + ' energy');
    } else {
      button.textContent = label;
    }
    button.addEventListener('click', onClick);
    return button;
  }

  function renderFilters(setup) {
    const panel = $('#pets-filter-panel');
    const statusRoot = $('#pets-status-filters');
    const petRoot = $('#pets-pet-filters');
    const energyRoot = $('#pets-energy-filters');
    if (!panel || !statusRoot || !petRoot || !energyRoot) return;
    ensurePetIconSheet();
    if (filterPetId !== '*' && !setup.petIds.includes(filterPetId)) filterPetId = '*';
    panel.classList.toggle('hidden', !filterOpen);
    $('#pets-filter-toggle').setAttribute('aria-expanded', String(filterOpen));
    statusRoot.innerHTML = '';
    petRoot.innerHTML = '';
    energyRoot.innerHTML = '';
    [['All tasks', '*'], ['Incomplete', 'incomplete'], ['Completed', 'completed']].forEach(([label, value]) => {
      statusRoot.appendChild(makeFilterButton(label, filterStatus === value, () => {
        filterStatus = value; renderDashboard();
      }));
    });
    petRoot.appendChild(makeFilterButton('All pets', filterPetId === '*', () => {
      filterPetId = '*'; renderDashboard();
    }));
    PET_OPTIONS.filter((pet) => setup.petIds.includes(pet.id)).forEach((pet) => {
      petRoot.appendChild(makeFilterButton(pet.name, filterPetId === pet.id, () => {
        filterPetId = pet.id; renderDashboard();
      }, pet));
    });
    energyRoot.appendChild(makeFilterButton('All', filterEnergy === '*', () => {
      filterEnergy = '*'; renderDashboard();
    }));
    [['Low', 'low'], ['Medium', 'medium'], ['High', 'high']].forEach(([label, value]) => {
      energyRoot.appendChild(makeFilterButton(label, filterEnergy === value, () => {
        filterEnergy = value; renderDashboard();
      }));
    });
  }

  function resetDueCycles(setup) {
    let changed = false;
    const now = Date.now();
    setup.tasks.forEach((task) => {
      if (task.completed && task.nextAt && task.nextAt <= now) {
        task.completed = false;
        task.delegated = false;
        task.rewarded = false;
        task.rewardSnapshot = null;
        task.nextAt = 0;
        if (typeof releasePayoutScale === 'function') releasePayoutScale(task);
        task.goalCredit = false;
        changed = true;
      }
    });
    if (changed && context.save) context.save();
    return changed;
  }

  function isTaskComplete(task, now) {
    return !!task.completed && (!task.nextAt || task.nextAt > now);
  }

  function createActionButton(label, symbol, onClick, personIcon) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cleaning-task-action';
    button.setAttribute('aria-label', label);
    button.title = label;
    if (personIcon) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const head = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      head.setAttribute('cx', '12'); head.setAttribute('cy', '7.5'); head.setAttribute('r', '3.2');
      const body = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      body.setAttribute('d', 'M4.5 21v-2.2c0-3.4 3.1-6 7.5-6s7.5 2.6 7.5 6V21');
      svg.append(head, body);
      button.appendChild(svg);
    } else {
      button.textContent = symbol;
    }
    button.addEventListener('click', onClick);
    return button;
  }

  function confirmAction(message, confirmText, onConfirm) {
    const backdrop = document.createElement('div');
    backdrop.className = 'cleaning-confirm-backdrop';
    const dialog = document.createElement('section');
    dialog.className = 'cleaning-confirm-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    const text = document.createElement('p');
    text.textContent = message;
    const actions = document.createElement('div');
    actions.className = 'cleaning-confirm-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Cancel';
    const confirm = document.createElement('button');
    confirm.type = 'button';
    confirm.className = 'primary';
    confirm.textContent = confirmText;
    const close = () => {
      document.removeEventListener('keydown', onKeyDown);
      backdrop.remove();
    };
    const onKeyDown = (event) => { if (event.key === 'Escape') close(); };
    cancel.addEventListener('click', close);
    confirm.addEventListener('click', () => { close(); onConfirm(); });
    backdrop.addEventListener('click', (event) => { if (event.target === backdrop) close(); });
    document.addEventListener('keydown', onKeyDown);
    actions.append(cancel, confirm);
    dialog.append(text, actions);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);
    cancel.focus();
  }

  function closeTaskForm() {
    const host = $('#pets-task-form');
    if (!host) return;
    host.innerHTML = '';
    host.classList.add('hidden');
  }

  function showTaskForm(taskId) {
    const setup = currentSetup();
    const host = $('#pets-task-form');
    if (!setup || !host) return;
    const existing = taskId ? setup.tasks.find((task) => task.id === taskId) : null;
    host.innerHTML = '';
    host.classList.remove('hidden');
    const form = document.createElement('form');
    form.className = 'cleaning-edit-form';
    const heading = document.createElement('h4');
    heading.className = 'cleaning-edit-title';
    heading.textContent = existing ? 'Edit Pet Care Task' : 'Add Pet Care Task';
    form.appendChild(heading);

    const petLabelElement = document.createElement('label');
    petLabelElement.className = 'cleaning-edit-field';
    petLabelElement.textContent = 'Pet';
    const petSelect = document.createElement('select');
    PET_OPTIONS.filter((pet) => setup.petIds.includes(pet.id)).forEach((pet) => {
      const option = document.createElement('option');
      option.value = pet.id;
      option.textContent = pet.name;
      petSelect.appendChild(option);
    });
    petSelect.value = existing && setup.petIds.includes(existing.petId) ? existing.petId : (setup.petIds[0] || 'dog');
    petLabelElement.appendChild(petSelect);
    form.appendChild(petLabelElement);

    const titleLabel = document.createElement('label');
    titleLabel.className = 'cleaning-edit-field';
    titleLabel.textContent = 'Task name';
    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.maxLength = 100;
    titleInput.required = true;
    titleInput.value = existing ? existing.title : '';
    titleLabel.appendChild(titleInput);
    form.appendChild(titleLabel);

    const settings = document.createElement('div');
    settings.className = 'cleaning-edit-settings';
    const energyLabelElement = document.createElement('label');
    energyLabelElement.className = 'cleaning-edit-field';
    energyLabelElement.textContent = 'Energy level';
    const energySelect = document.createElement('select');
    [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']].forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      energySelect.appendChild(option);
    });
    energySelect.value = typeof taskEnergyTag === 'function' ? taskEnergyTag(existing ? existing.energy : 'low') : 'low';
    energyLabelElement.appendChild(energySelect);
    const goalLabelElement = document.createElement('label');
    goalLabelElement.className = 'cleaning-edit-field';
    goalLabelElement.textContent = 'Mood bar';
    const goalSelect = makeGoalBarSelect(existing && existing.goalCategory, 'pets', existing ? existing.title : '');
    goalLabelElement.appendChild(goalSelect);
    const frequencyLabel = document.createElement('label');
    frequencyLabel.className = 'cleaning-edit-field';
    frequencyLabel.textContent = 'Frequency';
    const frequencySelect = document.createElement('select');
    Array.from(FREQUENCY_INTERVALS.keys()).forEach((label) => {
      const option = document.createElement('option');
      option.value = label;
      option.textContent = label;
      frequencySelect.appendChild(option);
    });
    const isStandard = existing && FREQUENCY_INTERVALS.has(existing.frequency);
    const customOption = document.createElement('option');
    customOption.value = '__custom__';
    customOption.textContent = 'Custom';
    frequencySelect.appendChild(customOption);
    frequencySelect.value = existing ? (isStandard ? existing.frequency : '__custom__') : 'Daily';
    frequencyLabel.appendChild(frequencySelect);
    settings.append(energyLabelElement, goalLabelElement, frequencyLabel);
    form.appendChild(settings);

    const customFrequency = document.createElement('div');
    customFrequency.className = 'cleaning-edit-settings cleaning-custom-frequency';
    const customLabel = document.createElement('label');
    customLabel.className = 'cleaning-edit-field';
    customLabel.textContent = 'Frequency label';
    const customInput = document.createElement('input');
    customInput.type = 'text';
    customInput.maxLength = 60;
    customInput.placeholder = 'e.g. Every 10 days';
    customInput.value = existing && !isStandard ? existing.frequency : '';
    customLabel.appendChild(customInput);
    const daysLabel = document.createElement('label');
    daysLabel.className = 'cleaning-edit-field';
    daysLabel.textContent = 'Repeat every (days)';
    const daysInput = document.createElement('input');
    daysInput.type = 'number';
    daysInput.min = '1';
    daysInput.max = '3650';
    daysInput.value = existing && !isStandard ? String(Math.max(1, Math.round(existing.intervalMs / DAY_MS))) : '30';
    daysLabel.appendChild(daysInput);
    customFrequency.append(customLabel, daysLabel);
    customFrequency.classList.toggle('hidden', frequencySelect.value !== '__custom__');
    frequencySelect.addEventListener('change', () => customFrequency.classList.toggle('hidden', frequencySelect.value !== '__custom__'));
    form.appendChild(customFrequency);

    const error = document.createElement('p');
    error.className = 'cleaning-form-error';
    error.setAttribute('role', 'alert');
    form.appendChild(error);
    const actions = document.createElement('div');
    actions.className = 'taskform-actions';
    const saveButton = document.createElement('button');
    saveButton.type = 'submit';
    saveButton.className = 'primary';
    saveButton.textContent = existing ? 'Save changes' : 'Add task';
    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.textContent = 'Cancel';
    cancelButton.addEventListener('click', closeTaskForm);
    actions.append(saveButton, cancelButton);
    form.appendChild(actions);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = titleInput.value.trim();
      if (!title) { error.textContent = 'Enter a task name.'; return; }
      let frequency;
      let intervalMs;
      if (frequencySelect.value === '__custom__') {
        frequency = customInput.value.trim();
        const days = Number(daysInput.value);
        if (!frequency || !Number.isFinite(days) || days < 1 || days > 3650) {
          error.textContent = 'Enter a frequency and repeat interval from 1 to 3650 days.';
          return;
        }
        intervalMs = days * DAY_MS;
      } else {
        frequency = frequencySelect.value;
        intervalMs = FREQUENCY_INTERVALS.get(frequency);
      }
      const current = currentSetup();
      if (!current) return;
      const petId = petSelect.value;
      const keepTemplate = !!(existing && existing.templateId && existing.petId === petId);
      const task = normalizeTask({
        id: existing ? existing.id : makeId('pet_custom'),
        templateId: keepTemplate ? existing.templateId : '',
        isCustom: !keepTemplate,
        petId,
        title,
        energy: typeof taskEnergyTag === 'function' ? taskEnergyTag(energySelect.value) : energySelect.value,
        goalCategory: goalSelect.value,
        frequency,
        intervalMs,
        completed: existing && existing.completed,
        nextAt: existing && existing.nextAt,
        delegated: existing && existing.delegated,
        rewarded: existing && existing.rewarded,
        rewardSnapshot: existing && existing.rewardSnapshot,
      }, petId);
      if (existing) {
        const index = current.tasks.findIndex((item) => item.id === existing.id);
        if (index >= 0) current.tasks[index] = task;
      } else {
        current.tasks.push(task);
      }
      current.petIds = Array.from(new Set(current.petIds.concat(petId)));
      current.complete = current.petIds.length > 0;
      current.taskIds = current.tasks.filter((item) => item.templateId).map((item) => item.templateId);
      closeTaskForm();
      if (context.save) context.save();
      renderDashboard();
      if (context.toast) context.toast(existing ? 'Pet care task updated' : 'Pet care task added');
    });
    host.appendChild(form);
  }

  function deleteTask(taskId) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    if (!task) return;
    confirmAction('Delete “' + task.title + '”?', 'Delete', () => {
      setup.tasks = setup.tasks.filter((item) => item.id !== taskId);
      setup.taskIds = setup.tasks.filter((item) => item.templateId).map((item) => item.templateId);
      if (context.save) context.save();
      renderDashboard();
      if (context.toast) context.toast('Pet care task deleted');
    });
  }

  function delegateTask(taskId) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    if (!task || isTaskComplete(task, Date.now())) return;
    if (context.canProgressTask && !context.canProgressTask(task.energy)) return;
    confirmAction('Are you sure you wish to delegate task to someone else?', 'Confirm', () => {
      task.completed = true;
      task.nextAt = Date.now() + task.intervalMs;
      task.delegated = true;
      if (context.save) context.save();
      if (context.updateUI) context.updateUI();
      renderDashboard();
      if (context.toast) context.toast('Task delegated without rewards');
    });
  }

  function completeTask(taskId, checkbox) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    if (!task || isTaskComplete(task, Date.now())) return;
    if (context.canProgressTask && !context.canProgressTask(task.energy)) {
      if (checkbox) checkbox.checked = false;
      return;
    }
    task.completed = true;
    task.delegated = false;
    task.nextAt = typeof nextRepeatAt === 'function' ? nextRepeatAt(task.intervalMs) : Date.now() + task.intervalMs;
    task.rewardSnapshot = context.rewardTask ? context.rewardTask(task.energy, checkbox, task) : null;
    task.rewarded = true;
    if (context.recordTaskStreak) context.recordTaskStreak();
    if (window.GameAudio) GameAudio.play('pet');
    if (context.save) context.save();
    if (context.updateUI) context.updateUI();
    renderDashboard();
  }

  function uncompleteTask(taskId) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    if (!task || !task.completed) return;
    if (task.rewarded && task.rewardSnapshot && context.revokeTaskReward) context.revokeTaskReward(task.rewardSnapshot);
    task.completed = false;
    task.rewarded = false;
    if (typeof releasePayoutIfIdle === 'function') releasePayoutIfIdle(task);
    task.delegated = false;
    task.nextAt = 0;
    task.rewarded = false;
    task.rewardSnapshot = null;
    if (window.GameAudio) GameAudio.play('cancel', { volume: 0.65 });
    if (context.save) context.save();
    if (context.updateUI) context.updateUI();
    renderDashboard();
  }

  function createTaskCard(task) {
    const card = document.createElement('article');
    card.className = 'cleaning-task-card pet-task-card';
    const now = Date.now();
    const done = isTaskComplete(task, now);
    if (done) card.classList.add('is-complete');

    const heading = document.createElement('div');
    heading.className = 'cleaning-task-heading';
    const title = document.createElement('span');
    title.className = 'cleaning-task-title';
    title.textContent = task.title;
    heading.appendChild(title);
    appendEnergy(heading, task.energy);
    const actions = document.createElement('div');
    actions.className = 'cleaning-task-actions';
    const completeLabel = document.createElement('label');
    completeLabel.className = 'cleaning-complete-all';
    const complete = document.createElement('input');
    complete.type = 'checkbox';
    complete.checked = done;
    complete.setAttribute('aria-label', 'Complete ' + task.title);
    complete.addEventListener('change', () => {
      if (complete.checked) completeTask(task.id, complete);
      else uncompleteTask(task.id);
    });
    completeLabel.appendChild(complete);
    actions.append(completeLabel);
    const delegate = createActionButton('Delegate task', '', () => delegateTask(task.id), true);
    delegate.disabled = done;
    actions.appendChild(delegate);
    actions.appendChild(createActionButton('Edit task', '✎', () => showTaskForm(task.id)));
    actions.appendChild(createActionButton('Delete task', '×', () => deleteTask(task.id)));
    heading.appendChild(actions);
    card.appendChild(heading);

    const meta = document.createElement('div');
    meta.className = 'cleaning-task-meta';
    const pet = document.createElement('span');
    pet.className = 'cleaning-task-room';
    pet.textContent = petLabel(task.petId);
    const frequency = document.createElement('span');
    frequency.textContent = task.frequency;
    meta.append(pet, frequency);
    card.appendChild(meta);

    if (done) {
      const next = document.createElement('div');
      next.className = 'cleaning-next-due';
      const dueDate = new Date(task.nextAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      next.textContent = task.delegated
        ? 'Delegated · no rewards · Next due ' + dueDate
        : 'Completed · Next due ' + dueDate;
      card.appendChild(next);
    }
    if (window.lifeGoals && window.lifeGoals.decoratePlanCard) {
      window.lifeGoals.decoratePlanCard(card, 'pets:' + task.id);
    }
    return card;
  }

  function renderDashboard() {
    const setup = currentSetup();
    const root = $('#pets-dashboard-view');
    const wizard = $('#pets-setup-view');
    const list = $('#pets-task-list');
    if (!setup || !root || !wizard || !list) return;
    if (!setup.complete) { open(false); return; }
    resetDueCycles(setup);
    wizard.classList.add('hidden');
    root.classList.remove('hidden');
    renderFilters(setup);
    list.innerHTML = '';
    const now = Date.now();
    const tasks = setup.tasks.filter((task) => {
      const done = isTaskComplete(task, now);
      return (filterPetId === '*' || task.petId === filterPetId) &&
        (filterEnergy === '*' || (typeof taskEnergyTag === 'function' ? taskEnergyTag(task.energy) : String(task.energy)) === filterEnergy) &&
        (filterStatus === '*' || (filterStatus === 'completed') === done);
    });
    tasks.sort((a, b) => {
      if (window.lifeGoals && window.lifeGoals.comparePlanTasks) {
        return window.lifeGoals.comparePlanTasks('pets:' + a.id, isTaskComplete(a, now), 'pets:' + b.id, isTaskComplete(b, now));
      }
      return Number(isTaskComplete(a, now)) - Number(isTaskComplete(b, now));
    });
    if (!tasks.length) {
      const empty = document.createElement('div');
      empty.className = 'cleaning-empty';
      empty.textContent = setup.tasks.length
        ? 'No pet care tasks match these filters. Try another status, pet or energy level.'
        : 'No pet care tasks yet. Add tasks or edit pets to choose chores.';
      list.appendChild(empty);
      return;
    }
    tasks.forEach((task) => list.appendChild(createTaskCard(task)));
    if (window.lifeGoals && window.lifeGoals.refreshEnergySurfaces) window.lifeGoals.refreshEnergySurfaces();
  }

  function render() {
    const setup = currentSetup();
    if (!setup || !setup.complete) { open(false); return; }
    wizardStep = '';
    renderDashboard();
  }

  function refresh() {
    const setup = currentSetup();
    if (!setup || !setup.complete) return;
    if (resetDueCycles(setup) && $('#pets-dashboard-view') && !$('#pets-dashboard-view').classList.contains('hidden')) {
      renderDashboard();
    }
  }

  function refreshIcons() {
    if (!context) return;
    if (wizardStep) renderWizard();
    else if (currentSetup() && currentSetup().complete) renderDashboard();
  }

  function init(options) {
    context = options || null;
    const filterButton = $('#pets-filter-toggle');
    const editButton = $('#pets-edit-setup');
    const addButton = $('#pets-add-task');
    if (filterButton) filterButton.addEventListener('click', () => { filterOpen = !filterOpen; renderDashboard(); });
    if (editButton) editButton.addEventListener('click', () => open(true));
    if (addButton) addButton.addEventListener('click', () => showTaskForm(null));
  }

  window.petTasks = {
    petOptions: PET_OPTIONS,
    taskTemplates: PET_TASK_TEMPLATES,
    init,
    open,
    render,
    refresh,
    refreshIcons,
  };
})();
