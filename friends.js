/* Friends relationship tasks and contact notes. */
(function () {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;
  const ICON_SHEET = './assets/male%20and%20female%20icons.JPG';
  const RECOMMENDED_TASKS = [
    { id: 'interest-share', group: 'Low Effort', title: 'Send them something small that connects to an interest they mentioned', frequency: '1–3 times a week, depending on friendship level', energy: 1 },
    { id: 'story-reply', group: 'Low Effort', title: 'Reply to a social media story with a message', frequency: 'Once a week', energy: 1 },
    { id: 'recommendation', group: 'Low Effort', title: 'Text them asking for a small, low-stakes recommendation, like a good local cafe or new music', frequency: 'Bi-weekly', energy: 1 },
    { id: 'casual-meetup', group: 'Medium Effort', title: 'Invite them for a casual, time-capped meetup like coffee, a quick lunch, or a walk', frequency: '1–2 times a month', energy: 2 },
    { id: 'low-pressure-outing', group: 'Medium Effort', title: 'Ask them to join a low-pressure outing, like browsing a local market or thrift store', frequency: 'Monthly', energy: 2 },
    { id: 'shared-activity', group: 'Medium Effort', title: 'Initiate a shared activity, like a workout class or casual multiplayer game', frequency: 'Monthly', energy: 2 },
    { id: 'host-at-home', group: 'High Effort', title: 'Host them at home for a home-cooked meal, movie night, or tabletop game', frequency: 'Every 1–2 months', energy: 3 },
    { id: 'special-outing', group: 'High Effort', title: 'Plan a specialized half-day outing, such as a hike, coast trip, or concert', frequency: '2–3 times a year', energy: 3 },
    { id: 'hands-on-help', group: 'High Effort', title: 'Offer hands-on help with a demanding task, like moving boxes or assembling furniture', frequency: 'Rarely, as needed', energy: 3 },
  ];
  let context = null;
  let friendSortMode = 'name';
  let friendGroupFilter = '*';
  let friendSortMenuOpen = false;

  function currentState() {
    return context && typeof context.getState === 'function' ? context.getState() : null;
  }

  function friendsForState() {
    const state = currentState();
    if (!state) return [];
    if (!Array.isArray(state.friends)) state.friends = [];
    state.friends = state.friends.filter((friend) => friend && typeof friend === 'object' && !Array.isArray(friend));
    state.friends.forEach(normalizeFriend);
    return state.friends;
  }

  function normalizeFriend(friend) {
    if (typeof friend.id !== 'string' || !friend.id) friend.id = newFriendId();
    friend.name = typeof friend.name === 'string' && friend.name.trim() ? friend.name.trim() : 'Friend';
    friend.group = typeof friend.group === 'string' && friend.group.trim() ? friend.group.trim().slice(0, 32) : 'Family';
    friend.gender = ['male', 'female'].includes(friend.gender) ? friend.gender : 'female';
    friend.photo = typeof friend.photo === 'string' && /^data:image\/jpeg;base64,/i.test(friend.photo)
      ? friend.photo : '';
    const stars = Number(friend.stars);
    friend.stars = Number.isFinite(stars) ? Math.max(0, Math.min(100, stars)) : 0;
    const updatedAt = Number(friend.starsUpdatedAt);
    friend.starsUpdatedAt = Number.isFinite(updatedAt) && updatedAt > 0 ? updatedAt : Date.now();
    friend.starEvents = Array.isArray(friend.starEvents)
      ? friend.starEvents.filter((event) => event && Number.isFinite(Number(event.points)) &&
        Number(event.points) > 0 && Number.isFinite(Number(event.earnedAt)))
        .map((event) => ({ points: Math.min(100, Number(event.points)), earnedAt: Number(event.earnedAt) }))
      : (friend.stars ? [{ points: friend.stars, earnedAt: friend.starsUpdatedAt }] : []);
    friend.datesToRemember = typeof friend.datesToRemember === 'string' ? friend.datesToRemember : '';
    friend.learned = typeof friend.learned === 'string' ? friend.learned : '';
    friend.tasks = Array.isArray(friend.tasks) ? friend.tasks.filter((task) => task && typeof task === 'object') : [];
    friend.tasks.forEach((task) => {
      if (typeof task.id !== 'string' || !task.id) task.id = newFriendId();
      task.title = typeof task.title === 'string' ? task.title : '';
      task.frequency = typeof task.frequency === 'string' ? task.frequency : '';
      task.energy = typeof taskEnergyTag === 'function' ? taskEnergyTag(task.energy) : (Number.isFinite(Number(task.energy)) ? task.energy : 1);
      task.completed = !!task.completed;
      task.createdAt = Number.isFinite(Number(task.createdAt)) ? Number(task.createdAt) : Date.now();
      task.completedAt = Number.isFinite(Number(task.completedAt)) ? Number(task.completedAt) : 0;
      task.goalCategory = typeof resolvedGoalCategory === 'function'
        ? resolvedGoalCategory(task, 'friends') : 'social';
    });
  }

  function newFriendId() {
    return 'friend_' + Math.random().toString(36).slice(2, 11);
  }

  function save() {
    if (context && typeof context.save === 'function') context.save();
  }

  function toast(message) {
    if (context && typeof context.toast === 'function') context.toast(message);
  }

  function starValue(friend, now) {
    if (Array.isArray(friend.starEvents)) {
      const earned = friend.starEvents.reduce((total, event) => {
        const age = Math.max(0, now - event.earnedAt);
        return total + (age >= YEAR_MS ? 0 : event.points * (1 - age / YEAR_MS));
      }, 0);
      return Math.max(0, Math.min(100, earned));
    }
    const elapsed = Math.max(0, now - friend.starsUpdatedAt);
    return Math.max(0, Math.min(100, friend.stars - elapsed / YEAR_MS * 100));
  }

  function updateStarMeter(meter, friend, now) {
    if (!meter) return;
    const value = starValue(friend, now);
    meter.style.setProperty('--friend-star-fill', value + '%');
    meter.setAttribute('aria-label', 'Friendship level, ' + (value >= 100 ? 'full' : value > 0 ? 'in progress' : 'empty'));
  }

  function updateSortMenu(friends) {
    const toggle = $('#friends-sort-toggle');
    const menu = $('#friends-sort-menu');
    if (toggle && menu) {
      toggle.setAttribute('aria-expanded', String(friendSortMenuOpen));
      menu.classList.toggle('hidden', !friendSortMenuOpen);
      menu.querySelectorAll('[data-friend-sort]').forEach((button) => {
        const selected = button.dataset.friendSort === friendSortMode;
        button.classList.toggle('selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
    }
    const groupControl = $('#friends-group-filter-control');
    const groupSelect = $('#friends-group-filter');
    if (!groupControl || !groupSelect) return;
    groupControl.classList.toggle('hidden', friendSortMode !== 'group');
    const contacts = Array.isArray(friends) ? friends : friendsForState();
    const groups = Array.from(new Set(contacts.map((friend) => friend.group).filter(Boolean)))
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    if (friendGroupFilter !== '*' && !groups.includes(friendGroupFilter)) friendGroupFilter = '*';
    groupSelect.innerHTML = '';
    const allGroups = document.createElement('option');
    allGroups.value = '*';
    allGroups.textContent = 'All groups';
    groupSelect.appendChild(allGroups);
    groups.forEach((group) => {
      const option = document.createElement('option');
      option.value = group;
      option.textContent = group;
      groupSelect.appendChild(option);
    });
    groupSelect.value = friendGroupFilter;
  }

  function makeButton(text, className, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = text;
    if (label) button.setAttribute('aria-label', label);
    return button;
  }

  function makeLabel(text, control) {
    const label = document.createElement('label');
    label.textContent = text;
    label.appendChild(control);
    return label;
  }

  function makeTextControl(value, maxLength, placeholder) {
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = maxLength;
    input.value = value || '';
    if (placeholder) input.placeholder = placeholder;
    return input;
  }

  function makeTextarea(value, maxLength, rows, placeholder) {
    const textarea = document.createElement('textarea');
    textarea.maxLength = maxLength;
    textarea.rows = rows;
    textarea.value = value || '';
    if (placeholder) textarea.placeholder = placeholder;
    return textarea;
  }

  function prepareFriendPhoto(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        reject(new Error('Choose an image file.'));
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        reject(new Error('Choose an image smaller than 12 MB.'));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        if (!image.naturalWidth || !image.naturalHeight) {
          reject(new Error('This image could not be opened.'));
          return;
        }
        const size = 192;
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const drawing = canvas.getContext('2d');
        if (!drawing) {
          reject(new Error('This image could not be prepared.'));
          return;
        }
        const x = (image.naturalWidth - side) / 2;
        const y = (image.naturalHeight - side) / 2;
        drawing.drawImage(image, x, y, side, side, 0, 0, size, size);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } catch (error) {
          reject(new Error('This image could not be prepared.'));
        }
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('This image format is not supported.'));
      };
      image.src = objectUrl;
    });
  }

  function createContactEditor(friend, host, onSaved) {
    const isNew = !friend;
    const existing = friend || { name: '', group: 'Family', gender: 'female', photo: '', datesToRemember: '', learned: '' };
    host.innerHTML = '';
    host.classList.remove('hidden');
    const form = document.createElement('form');
    form.className = 'friend-editor-form';
    const heading = document.createElement('strong');
    heading.className = 'friend-form-heading';
    heading.textContent = isNew ? 'Add a friend' : 'Edit contact';
    const nameInput = makeTextControl(existing.name, 48, 'Contact name');
    nameInput.required = true;
    const nameLabel = makeLabel('Name', nameInput);
    const standardGroups = ['Family', 'Colleague'];
    const savedGroups = friendsForState().map((contact) => contact.group)
      .filter((group) => group && !standardGroups.includes(group));
    const groupOptions = standardGroups.concat(Array.from(new Set(savedGroups))
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })));
    if (existing.group && !groupOptions.includes(existing.group)) groupOptions.push(existing.group);
    const groupSelect = document.createElement('select');
    groupOptions.forEach((group) => {
      const option = document.createElement('option');
      option.value = group;
      option.textContent = group;
      groupSelect.appendChild(option);
    });
    const otherGroupOption = document.createElement('option');
    otherGroupOption.value = '__other__';
    otherGroupOption.textContent = 'Add other';
    groupSelect.appendChild(otherGroupOption);
    groupSelect.value = existing.group || 'Family';
    const groupLabel = makeLabel('Friend group', groupSelect);
    const otherGroupInput = makeTextControl('', 32, 'Enter a friend group');
    const otherGroupLabel = makeLabel('New friend group', otherGroupInput);
    otherGroupLabel.className = 'friend-other-group-label hidden';
    groupSelect.addEventListener('change', () => {
      const addingGroup = groupSelect.value === '__other__';
      otherGroupLabel.classList.toggle('hidden', !addingGroup);
      otherGroupInput.required = addingGroup;
      if (addingGroup) otherGroupInput.focus();
    });
    const genderSelect = document.createElement('select');
    [['male', 'Male icon'], ['female', 'Female icon'], ['photo', 'Own photo']].forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      genderSelect.appendChild(option);
    });
    genderSelect.value = existing.gender;
    const photoInput = document.createElement('input');
    photoInput.type = 'file';
    photoInput.accept = 'image/*';
    photoInput.setAttribute('aria-label', 'Choose a profile photo');
    let photoData = existing.photo || '';
    let selectedGender = existing.gender;
    genderSelect.value = photoData ? 'photo' : selectedGender;
    let photoRequest = 0;
    let photoProcessing = false;
    const photoPreview = document.createElement('div');
    photoPreview.className = 'friend-picture-preview';
    const previewIcon = document.createElement('div');
    previewIcon.className = 'friend-icon-crop';
    previewIcon.setAttribute('role', 'img');
    const previewImage = document.createElement('img');
    previewImage.alt = '';
    previewIcon.appendChild(previewImage);
    const previewText = document.createElement('span');
    previewText.textContent = 'Profile picture preview';
    photoPreview.append(previewIcon, previewText);
    const photoStatus = document.createElement('p');
    photoStatus.className = 'friend-photo-status';
    photoStatus.setAttribute('role', 'status');
    photoStatus.textContent = photoData ? 'Using your uploaded photo.' : 'Choose an icon or upload your own photo.';
    const saveButton = document.createElement('button');

    function updatePhotoPreview() {
      const usingPhoto = genderSelect.value === 'photo' && !!photoData;
      const gender = ['male', 'female'].includes(genderSelect.value) ? genderSelect.value : selectedGender;
      previewIcon.className = 'friend-icon-crop' + (usingPhoto ? ' custom' : ' ' + gender);
      previewIcon.setAttribute('aria-label', usingPhoto ? 'Custom contact photo preview' :
        (gender === 'male' ? 'Male contact icon preview' : 'Female contact icon preview'));
      previewImage.classList.toggle('friend-custom-photo', usingPhoto);
      previewImage.src = usingPhoto ? photoData : ICON_SHEET;
    }

    genderSelect.addEventListener('change', () => {
      if (genderSelect.value === 'photo') {
        photoStatus.textContent = photoData ? 'Using your uploaded photo.' : 'Choose a photo below to use it.';
        updatePhotoPreview();
        return;
      }
      selectedGender = genderSelect.value;
      photoRequest++;
      photoProcessing = false;
      photoData = '';
      photoInput.value = '';
      saveButton.disabled = false;
      photoStatus.textContent = 'Using the selected icon.';
      updatePhotoPreview();
    });
    photoInput.addEventListener('change', async () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      const request = ++photoRequest;
      photoProcessing = true;
      saveButton.disabled = true;
      photoStatus.textContent = 'Preparing photo…';
      try {
        const preparedPhoto = await prepareFriendPhoto(file);
        if (request !== photoRequest) return;
        photoData = preparedPhoto;
        genderSelect.value = 'photo';
        photoStatus.textContent = 'Using your uploaded photo. Select a male or female icon to switch back.';
        updatePhotoPreview();
      } catch (error) {
        if (request !== photoRequest) return;
        photoStatus.textContent = error.message;
        photoInput.value = '';
        toast(error.message);
      } finally {
        if (request === photoRequest) {
          photoProcessing = false;
          saveButton.disabled = false;
        }
      }
    });
    updatePhotoPreview();
    const dates = makeTextarea(existing.datesToRemember, 800, 3, 'Birthdays, milestones, and other dates');
    const datesLabel = makeLabel('Dates to Remember', dates);
    const learned = makeTextarea(existing.learned, 1200, 4, 'Interests, preferences, and things you have learnt');
    const learnedLabel = document.createElement('label');
    learnedLabel.className = 'friend-learned-label';
    const learnedHeading = document.createElement('span');
    learnedHeading.textContent = "Things I've learnt about " + (existing.name || 'this contact');
    learnedLabel.append(learnedHeading, learned);
    nameInput.addEventListener('input', () => {
      learnedHeading.textContent = "Things I've learnt about " + (nameInput.value.trim() || 'this contact');
    });
    saveButton.type = 'submit';
    saveButton.className = 'primary';
    saveButton.textContent = isNew ? 'Add contact' : 'Save contact';
    const cancelButton = makeButton('Cancel', '', 'Cancel contact editing');
    cancelButton.addEventListener('click', () => {
      photoRequest++;
      host.classList.add('hidden');
      host.innerHTML = '';
      if (onSaved) onSaved(false);
    });
    const actions = document.createElement('div');
    actions.className = 'friend-form-actions';
    actions.append(saveButton, cancelButton);
    form.append(heading, nameLabel, groupLabel, otherGroupLabel, photoPreview, makeLabel('Male or female icon', genderSelect),
      makeLabel('Upload your own photo', photoInput), photoStatus, datesLabel, learnedLabel, actions);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (photoProcessing) {
        toast('Wait for the photo to finish loading.');
        return;
      }
      const name = nameInput.value.trim();
      const group = groupSelect.value === '__other__' ? otherGroupInput.value.trim() : groupSelect.value;
      if (!name) return;
      if (!group) {
        toast('Enter a friend group.');
        otherGroupInput.focus();
        return;
      }
      const contacts = friendsForState();
      if (contacts.some((entry) => entry.id !== existing.id && entry.name.toLowerCase() === name.toLowerCase())) {
        toast('A contact with that name already exists.');
        return;
      }
      if (isNew) {
        const contact = {
          id: newFriendId(), name, group, gender: selectedGender, photo: photoData,
          stars: 0, starsUpdatedAt: Date.now(), starEvents: [],
          datesToRemember: dates.value.trim(), learned: learned.value.trim(), tasks: [],
        };
        contacts.push(contact);
      } else {
        existing.name = name;
        existing.group = group;
        existing.gender = selectedGender;
        existing.photo = photoData;
        existing.datesToRemember = dates.value.trim();
        existing.learned = learned.value.trim();
      }
      save();
      host.classList.add('hidden');
      host.innerHTML = '';
      if (onSaved) onSaved(true);
      render();
    });
    host.appendChild(form);
    nameInput.focus();
  }

  function createRecommendationSelect() {
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Suggested task');
    const prompt = document.createElement('option');
    prompt.value = '';
    prompt.textContent = 'Choose a suggested task';
    select.appendChild(prompt);
    ['Low Effort', 'Medium Effort', 'High Effort'].forEach((groupName) => {
      const group = document.createElement('optgroup');
      group.label = groupName;
      RECOMMENDED_TASKS.filter((task) => task.group === groupName).forEach((task) => {
        const option = document.createElement('option');
        option.value = task.id;
        option.textContent = task.title;
        group.appendChild(option);
      });
      select.appendChild(group);
    });
    return select;
  }

  function createPlanForm(friend, host) {
    host.innerHTML = '';
    host.classList.remove('hidden');
    const form = document.createElement('form');
    form.className = 'friend-editor-form friend-plan-form';
    const heading = document.createElement('strong');
    heading.className = 'friend-form-heading';
    heading.textContent = 'Plan a task with ' + friend.name;
    const suggestion = createRecommendationSelect();
    const suggestionLabel = makeLabel('Suggested tasks', suggestion);
    const title = makeTextControl('', 180, 'Task name');
    title.required = true;
    const titleLabel = makeLabel('Task name', title);
    const frequency = makeTextControl('', 80, 'How often?');
    frequency.required = true;
    const frequencyLabel = makeLabel('Frequency', frequency);
    const energy = document.createElement('select');
    [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']].forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      energy.appendChild(option);
    });
    const energyLabel = makeLabel('Energy level', energy);
    const goalSelect = makeGoalBarSelect('', 'friends', '');
    const goalLabel = makeLabel('Mood bar', goalSelect);
    suggestion.addEventListener('change', () => {
      const recommended = RECOMMENDED_TASKS.find((task) => task.id === suggestion.value);
      if (!recommended) return;
      title.value = recommended.title;
      frequency.value = recommended.frequency;
      energy.value = typeof taskEnergyTag === 'function' ? taskEnergyTag(recommended.energy) : 'low';
    });
    const actions = document.createElement('div');
    actions.className = 'friend-form-actions';
    const planButton = document.createElement('button');
    planButton.type = 'submit';
    planButton.className = 'primary';
    planButton.textContent = 'Plan task';
    const cancelButton = makeButton('Cancel', '', 'Cancel planning task');
    cancelButton.addEventListener('click', () => { host.classList.add('hidden'); host.innerHTML = ''; });
    actions.append(planButton, cancelButton);
    form.append(heading, suggestionLabel, titleLabel, frequencyLabel, energyLabel, goalLabel, actions);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = title.value.trim();
      const repeat = frequency.value.trim();
      if (!name || !repeat) return;
      friend.tasks.push({
        id: newFriendId(), title: name, frequency: repeat,
        energy: typeof taskEnergyTag === 'function' ? taskEnergyTag(energy.value) : energy.value,
        goalCategory: goalSelect.value,
        completed: false, createdAt: Date.now(), completedAt: 0,
      });
      save();
      if (window.GameAudio) GameAudio.play('confirm', { volume: 0.75 });
      toast('Task planned for ' + friend.name + '.');
      render();
    });
    host.appendChild(form);
    suggestion.focus();
  }

  function makeTaskCard(friend, task) {
    const card = document.createElement('article');
    card.className = 'friend-task-card' + (task.completed ? ' completed' : '');
    const description = document.createElement('div');
    description.className = 'friend-task-description';
    const title = document.createElement('strong');
    title.className = 'friend-task-title';
    title.textContent = task.title;
    const meta = document.createElement('p');
    meta.className = 'friend-task-meta';
    const effort = typeof energyLevelLabel === 'function' ? energyLevelLabel(task.energy) : 'Low';
    meta.textContent = effort + ' energy · ' + task.frequency;
    description.append(title, meta);
    const goalSelect = makeGoalBarSelect(task.goalCategory, 'friends', task.title);
    goalSelect.addEventListener('change', () => {
      task.goalCategory = goalSelect.value;
      save();
    });
    description.appendChild(goalSelect);
    const complete = makeButton(task.completed ? 'Completed' : 'Complete', 'friend-task-complete',
      (task.completed ? 'Completed task: ' : 'Complete task: ') + task.title);
    complete.disabled = !!task.completed;
    complete.addEventListener('click', () => {
      if (task.completed) return;
      const points = [0, 5, 15, 30][typeof taskEnergyRank === 'function' ? taskEnergyRank(task.energy) : task.energy] || 5;
      const now = Date.now();
      const currentStars = starValue(friend, now);
      const awarded = Math.min(points, Math.floor(Math.max(0, 100 - currentStars)));
      if (awarded > 0) friend.starEvents.push({ points: awarded, earnedAt: now });
      friend.stars = Math.min(100, currentStars + awarded);
      friend.starsUpdatedAt = now;
      task.completed = true;
      task.completedAt = now;
      let reward = null;
      if (typeof grantStandardRealTask === 'function') reward = grantStandardRealTask(task, complete);
      if (window.GameAudio) GameAudio.playTask(task.title);
      const rewardText = reward && (reward.coins || reward.xp || reward.energy)
        ? ' +' + (reward.coins || 0) + ' coins · +' + (reward.xp || 0) + ' XP'
        : '';
      if (context && typeof context.updateUI === 'function') context.updateUI();
      save();
      toast((awarded ? '+' + awarded + ' friendship stars for ' + friend.name + '.' :
        'Friendship stars are full right now; task completed.') + rewardText);
      render();
    });
    card.append(description, complete);
    if (window.lifeGoals && window.lifeGoals.decoratePlanCard) {
      window.lifeGoals.decoratePlanCard(card, 'friends:' + friend.id + ':' + task.id);
    }
    return card;
  }

  async function shareFriendMessage() {
    if (typeof navigator.share !== 'function') {
      toast('Sharing is not available in this browser.');
      return;
    }
    try {
      if (window.GameAudio) GameAudio.playChat();
      await navigator.share({ text: "Hey, how's your day been?" });
    } catch (error) {
      if (!error || error.name !== 'AbortError') toast('Could not open the share screen.');
    }
  }

  function confirmDeleteFriend(friend) {
    const backdrop = document.createElement('div');
    backdrop.className = 'cleaning-confirm-backdrop';
    const dialog = document.createElement('section');
    dialog.className = 'cleaning-confirm-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    const message = document.createElement('p');
    message.textContent = 'Are you sure you want to delete ' + friend.name + ' and their planned tasks?';
    const actions = document.createElement('div');
    actions.className = 'cleaning-confirm-actions';
    const cancel = makeButton('Cancel', '', 'Cancel deleting ' + friend.name);
    const confirm = makeButton('Delete', 'primary', 'Confirm deleting ' + friend.name);
    const close = () => {
      document.removeEventListener('keydown', onKeyDown);
      backdrop.remove();
    };
    const onKeyDown = (event) => { if (event.key === 'Escape') close(); };
    cancel.addEventListener('click', close);
    confirm.addEventListener('click', () => {
      close();
      const state = currentState();
      if (!state) return;
      state.friends = friendsForState().filter((entry) => entry.id !== friend.id);
      save();
      render();
      toast(friend.name + ' and their planned tasks were deleted.');
    });
    backdrop.addEventListener('click', (event) => { if (event.target === backdrop) close(); });
    document.addEventListener('keydown', onKeyDown);
    actions.append(cancel, confirm);
    dialog.append(message, actions);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);
    cancel.focus();
  }

  function makeFriendCard(friend, now) {
    const card = document.createElement('article');
    card.className = 'friend-card';
    card.dataset.friendId = friend.id;
    const header = document.createElement('header');
    header.className = 'friend-card-header';
    const person = document.createElement('div');
    person.className = 'friend-person';
    const icon = document.createElement('div');
    icon.className = 'friend-icon-crop' + (friend.photo ? ' custom' : ' ' + friend.gender);
    icon.setAttribute('role', 'img');
    icon.setAttribute('aria-label', friend.photo ? 'Custom contact photo' :
      (friend.gender === 'male' ? 'Male contact icon' : 'Female contact icon'));
    const iconImage = document.createElement('img');
    iconImage.className = friend.photo ? 'friend-custom-photo' : '';
    iconImage.src = friend.photo || ICON_SHEET;
    iconImage.alt = '';
    icon.appendChild(iconImage);
    const summary = document.createElement('div');
    summary.className = 'friend-summary';
    const name = document.createElement('strong');
    name.className = 'friend-name';
    name.textContent = friend.name;
    const nameRow = document.createElement('div');
    nameRow.className = 'friend-name-row';
    const groupBadge = document.createElement('span');
    groupBadge.className = 'friend-group-badge';
    groupBadge.textContent = friend.group;
    nameRow.append(name, groupBadge);
    const socialRow = document.createElement('div');
    socialRow.className = 'friend-social-row';
    const message = makeButton('Message', 'friend-message-button', 'Message ' + friend.name);
    message.addEventListener('click', shareFriendMessage);
    const friendshipLevel = document.createElement('div');
    friendshipLevel.className = 'friendship-level';
    const friendshipLabel = document.createElement('span');
    friendshipLabel.className = 'friendship-level-label';
    friendshipLabel.textContent = 'Friendship Level';
    const stars = document.createElement('span');
    stars.className = 'friend-star-meter';
    stars.setAttribute('role', 'img');
    friendshipLevel.append(friendshipLabel, stars);
    socialRow.append(message, friendshipLevel);
    summary.append(nameRow, socialRow);
    person.append(icon, summary);
    const plan = makeButton('♥', 'friend-plan-button', 'Plan a task with ' + friend.name);
    plan.title = 'Plan a task';
    const actions = document.createElement('div');
    actions.className = 'friend-header-actions';
    const edit = makeButton('✎', 'friend-icon-button friend-edit-button', 'Edit ' + friend.name);
    edit.title = 'Edit contact';
    const remove = makeButton('×', 'friend-icon-button friend-delete-button', 'Delete ' + friend.name);
    remove.title = 'Delete contact';
    actions.append(edit, remove);
    header.append(person, plan, actions);
    const editorHost = document.createElement('div');
    editorHost.className = 'friend-edit-host hidden';
    edit.addEventListener('click', () => {
      if (!editorHost.classList.contains('hidden')) {
        editorHost.classList.add('hidden');
        editorHost.innerHTML = '';
        return;
      }
      createContactEditor(friend, editorHost);
    });
    remove.addEventListener('click', () => confirmDeleteFriend(friend));
    const planHost = document.createElement('div');
    planHost.className = 'friend-plan-host hidden';
    plan.addEventListener('click', () => {
      if (!planHost.classList.contains('hidden')) {
        planHost.classList.add('hidden');
        planHost.innerHTML = '';
      } else {
        createPlanForm(friend, planHost);
      }
    });
    const details = document.createElement('div');
    details.className = 'friend-details';
    const dateSection = document.createElement('section');
    const dateHeading = document.createElement('strong');
    dateHeading.textContent = 'Dates to Remember';
    const dateText = document.createElement('p');
    dateText.textContent = friend.datesToRemember || 'Add dates from the pencil icon.';
    dateSection.append(dateHeading, dateText);
    const learnedSection = document.createElement('section');
    const learnedHeading = document.createElement('strong');
    learnedHeading.textContent = "Things I've learnt about " + friend.name;
    const learnedText = document.createElement('p');
    learnedText.textContent = friend.learned || 'Add notes from the pencil icon.';
    learnedSection.append(learnedHeading, learnedText);
    details.append(dateSection, learnedSection);
    const taskList = document.createElement('div');
    taskList.className = 'friend-task-list';
    friend.tasks.filter((task) => !task.completed)
      .sort((a, b) => {
        if (!window.lifeGoals || !window.lifeGoals.comparePlanTasks) return 0;
        return window.lifeGoals.comparePlanTasks(
          'friends:' + friend.id + ':' + a.id, false,
          'friends:' + friend.id + ':' + b.id, false);
      })
      .forEach((task) => taskList.appendChild(makeTaskCard(friend, task)));
    card.append(header, editorHost, planHost, details, taskList);
    updateStarMeter(stars, friend, now);
    return card;
  }

  function render() {
    const list = $('#friends-list');
    const contactForm = $('#friends-contact-form');
    if (!list || !contactForm) return;
    const friends = friendsForState();
    updateSortMenu(friends);
    list.innerHTML = '';
    const visibleFriends = friendSortMode === 'group' && friendGroupFilter !== '*'
      ? friends.filter((friend) => friend.group === friendGroupFilter) : friends;
    if (!visibleFriends.length) {
      const empty = document.createElement('div');
      empty.className = 'cleaning-empty';
      empty.textContent = friends.length
        ? 'No friends are in the selected group.'
        : 'Add a friend to start planning thoughtful ways to stay connected.';
      list.appendChild(empty);
      if (window.lifeGoals && window.lifeGoals.refreshEnergySurfaces) window.lifeGoals.refreshEnergySurfaces();
      return;
    }
    const now = Date.now();
    const sortedFriends = visibleFriends.slice().sort((a, b) => {
      if (friendSortMode === 'friendship') {
        const levelDifference = starValue(b, now) - starValue(a, now);
        if (levelDifference) return levelDifference;
      }
      if (friendSortMode === 'group') {
        const groupDifference = a.group.localeCompare(b.group, undefined, { sensitivity: 'base' });
        if (groupDifference) return groupDifference;
      }
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
    sortedFriends.forEach((friend) => list.appendChild(makeFriendCard(friend, now)));
    if (window.lifeGoals && window.lifeGoals.refreshEnergySurfaces) window.lifeGoals.refreshEnergySurfaces();
  }

  function refresh() {
    const friends = friendsForState();
    const byId = new Map(friends.map((friend) => [friend.id, friend]));
    const now = Date.now();
    document.querySelectorAll('#friends-list .friend-card[data-friend-id]').forEach((card) => {
      const friend = byId.get(card.dataset.friendId);
      if (friend) updateStarMeter(card.querySelector('.friend-star-meter'), friend, now);
    });
  }

  function init(options) {
    context = options || null;
    const sortToggle = $('#friends-sort-toggle');
    const sortMenu = $('#friends-sort-menu');
    const groupSelect = $('#friends-group-filter');
    if (groupSelect) {
      groupSelect.addEventListener('change', () => {
        friendGroupFilter = groupSelect.value || '*';
        render();
      });
    }
    if (sortToggle && sortMenu) {
      sortToggle.addEventListener('click', (event) => {
        event.stopPropagation();
        friendSortMenuOpen = !friendSortMenuOpen;
        updateSortMenu();
      });
      sortMenu.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const option = event.target.closest('[data-friend-sort]');
        if (!option || !['name', 'friendship', 'group'].includes(option.dataset.friendSort)) return;
        friendSortMode = option.dataset.friendSort;
        if (friendSortMode !== 'group') friendGroupFilter = '*';
        friendSortMenuOpen = false;
        render();
      });
      document.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('.friend-sort-control')) return;
        friendSortMenuOpen = false;
        updateSortMenu();
      });
      document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !friendSortMenuOpen) return;
        friendSortMenuOpen = false;
        updateSortMenu();
        sortToggle.focus();
      });
      updateSortMenu();
    }
    const add = $('#friends-add-contact');
    const host = $('#friends-contact-form');
    if (!add || !host) return;
    add.addEventListener('click', () => {
      if (!host.classList.contains('hidden')) {
        host.classList.add('hidden');
        host.innerHTML = '';
      } else {
        createContactEditor(null, host);
      }
    });
  }

  window.friendTasks = { init, render, refresh, recommendedTasks: RECOMMENDED_TASKS };
})();
