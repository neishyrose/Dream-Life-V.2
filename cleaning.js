(function () {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const ROOM_OPTIONS = [
    { id: 'bedroom', name: 'Bedroom', iconKey: 'cleaning-room-bedroom' },
    { id: 'kitchen', name: 'Kitchen', iconKey: 'cleaning-room-kitchen' },
    { id: 'bathroom', name: 'Bathroom', iconKey: 'cleaning-room-bathroom' },
    { id: 'living-room', name: 'Living Room / Play Areas', iconKey: 'cleaning-room-living' },
    { id: 'dining-room', name: 'Dining Room', iconKey: 'cleaning-room-dining' },
    { id: 'kids-room', name: 'Kids Room', iconKey: 'cleaning-room-kids' },
    { id: 'outside', name: 'Outside Area', iconKey: 'cleaning-room-outside' },
    { id: 'laundry', name: 'Laundry / Utility Area', iconKey: 'cleaning-room-laundry' },
    { id: 'hallway', name: 'Hallways & Entryways', iconKey: 'cleaning-room-hallway' },
  ];
  const FREQUENCIES = [
    { label: 'Daily', intervalMs: DAY_MS },
    { label: 'Daily to Every 2 Days', intervalMs: 1.5 * DAY_MS },
    { label: 'Every 2 to 3 Days', intervalMs: 2.5 * DAY_MS },
    { label: 'Weekly', intervalMs: 7 * DAY_MS },
    { label: 'Weekly to Fortnightly', intervalMs: 10.5 * DAY_MS },
    { label: 'Fortnightly', intervalMs: 14 * DAY_MS },
    { label: 'Fortnightly to Monthly', intervalMs: 21 * DAY_MS },
    { label: 'Monthly', intervalMs: 30 * DAY_MS },
    { label: 'Every 3 to 6 Months', intervalMs: 120 * DAY_MS },
    { label: 'Seasonally (Every 3 Months)', intervalMs: 90 * DAY_MS },
  ];
  function formatCleaningReward(reward) {
    const row = Array.isArray(reward) ? reward : [0, 0, 0, 0];
    const parts = [];
    if (row[0]) parts.push('+' + row[0] + ' coins');
    if (row[1]) parts.push('+' + row[1] + ' energy');
    if (row[2]) parts.push('+' + row[2] + ' XP');
    if (row[3]) parts.push(Math.round(row[3] * 100) + '% chance of a multiplier coin');
    return parts.length ? parts.join(' · ') : 'a little progress';
  }

  const TASK_TEMPLATES = [
    { id: 'kitchen-oven-range-hood', roomId: 'kitchen', title: 'Deep Clean Oven & Range Hood', energy: 3, frequency: 'Every 3 to 6 Months', steps: [
      'Remove oven racks and soak them in warm, soapy water with a degreaser.',
      'Apply oven cleaner to the interior surfaces and let it sit according to product directions.',
      'Scrub away loosened residue with a non-scratch scouring pad and wipe clean with damp microfibre cloths.',
      'Remove the metal mesh filters from the range hood.',
      'Soak filters in hot, soapy water with baking soda to dissolve trapped grease, then rinse and dry.',
      'Wipe down the exterior hood canopy and buttons with a degreasing spray.',
    ] },
    { id: 'kitchen-pantry-fridge', roomId: 'kitchen', title: 'Empty, Clean & Reorganize Pantry/Fridge', energy: 3, frequency: 'Monthly', steps: [
      'Empty all food items out completely onto a nearby counter or table.',
      'Check expiration dates and discard any expired or spoiled items.',
      'Spray and wipe down all shelves and door bins with an all-purpose surface cleaner.',
      'Group items by category (e.g., baking, snacks, canned goods) before putting them back.',
      'Place frequently used items at eye level and group smaller items into clear storage bins.',
    ] },
    { id: 'kitchen-dishwasher-disposal', roomId: 'kitchen', title: 'Deep Clean Dishwasher & Garbage Disposal Area', energy: 2, frequency: 'Monthly', steps: [
      'Remove and clean the bottom filter mesh under running water.',
      'Place a dishwasher-safe bowl filled with white vinegar on the top rack and run a hot cycle.',
      'Sprinkle baking soda across the bottom of the tub and run a quick short cycle.',
      'Run ice cubes and citrus peels through the garbage disposal to sharpen blades and freshen the scent.',
      'Scrub the entire sink basin and surrounding faucet with a disinfectant cleaner.',
    ] },
    { id: 'kitchen-daily-reset', roomId: 'kitchen', title: 'Daily Reset & Countertop Wipe-Down', energy: 1, frequency: 'Daily', steps: [
      'Load dirty dishes, pots, and pans into the dishwasher and run it if full.',
      'Hand-wash any oversized items and dry them immediately.',
      'Clear all items off the countertops and wipe them down with a multi-surface spray.',
      'Take out the kitchen rubbish and recycling bins, and insert fresh liners.',
    ] },
    { id: 'bathroom-shower-tub-grout', roomId: 'bathroom', title: 'Scrub Shower, Tub & Tile Grout', energy: 3, frequency: 'Weekly to Fortnightly', steps: [
      'Spray tile walls, tub basin, and glass shower screen with a bathroom cleaner or soap scum remover.',
      'Allow the product to sit for 5 to 10 minutes to break down buildup.',
      'Use a stiff-bristled brush to scrub tile grout lines and corners.',
      'Rinse all surfaces thoroughly with warm water and squeegee the glass dry.',
    ] },
    { id: 'bathroom-toilet-vanity', roomId: 'bathroom', title: 'Deep Clean Toilet & Vanity', energy: 2, frequency: 'Weekly', steps: [
      'Apply toilet bowl cleaner under the rim and let it sit.',
      'Scrub the inside of the bowl thoroughly with a toilet brush, paying attention to the waterline.',
      'Wipe down the seat, lid, tank, and exterior base with a disinfecting wipe or spray.',
      'Spray the sink basin and countertop, then wipe clean.',
      'Apply glass cleaner to the mirror and wipe streak-free with a dry microfibre cloth.',
    ] },
    { id: 'bathroom-floors-mats', roomId: 'bathroom', title: 'Wash Bathroom Floors & Mats', energy: 2, frequency: 'Weekly', steps: [
      'Sweep or vacuum the floor to remove hair, dust, and loose debris.',
      'Mop the floor using a damp mop and appropriate floor cleaner, working from the back corner out to the doorway.',
      'Shake out bath mats outdoors to remove trapped debris.',
      'Wash them on a warm cycle and hang or tumble dry completely.',
    ] },
    { id: 'bathroom-towel-refresh', roomId: 'bathroom', title: 'Quick Surface Wipe & Towel Refresh', energy: 1, frequency: 'Every 2 to 3 Days', steps: [
      'Quickly wipe down water spots on the faucet handles and sink rim.',
      'Straighten countertop items like soap dispensers and toothbrush holders.',
      'Remove damp hand towels and face washers from racks.',
      'Hang fresh, clean towels in their place.',
    ] },
    { id: 'laundry-washer-dryer', roomId: 'laundry', title: 'Deep Clean Washer & Dryer (Filter, Vents & Drums)', energy: 2, frequency: 'Every 3 to 6 Months', steps: [
      'Wipe down the rubber door seal (front loaders) to remove hair and trapped moisture.',
      'Run a self-clean cycle or hot cycle with a washing machine cleaner tablet.',
      'Pull out the lint filter and scrape away all trapped lint.',
      'Use a long brush attachment to vacuum out the lint trap housing and check the exterior exhaust vent.',
    ] },
    { id: 'laundry-supplies-linens', roomId: 'laundry', title: 'Organize Laundry Supplies & Sort Linens', energy: 1, frequency: 'Weekly', steps: [
      'Move detergent bottles, stain removers, and fabric softeners.',
      'Wipe down sticky shelves or the tops of the machines where supplies sit.',
      'Gather stray blankets, towels, and clothes from around the house.',
      'Sort them into appropriate loads (darks, lights, towels, delicates).',
    ] },
    { id: 'laundry-surface-floor', roomId: 'laundry', title: 'Surface Wipe & Floor Sweep', energy: 1, frequency: 'Fortnightly', steps: [
      'Spray the tops and front panels of the washer and dryer.',
      'Wipe away dust, lint, and detergent drips with a damp cloth.',
      'Sweep up dust bunnies, lint spills, and stray debris from the floor corners.',
      'Spot-mop any sticky floor spots near the laundry baskets.',
    ] },
    { id: 'kids-toy-bins-shelves', roomId: 'kids-room', title: 'Deep Clean Toy Bins, Shelves & Play Mattresses', energy: 3, frequency: 'Monthly', steps: [
      'Empty all toy storage bins, boxes, and shelves completely.',
      'Wipe down plastic and wooden toys with warm, soapy water or disinfectant wipes.',
      'Vacuum out toy chests, dollhouses, and low shelving units.',
      "Spot-treat or vacuum kids' floor mats and play mattresses.",
    ] },
    { id: 'kids-bedding-soft-toys', roomId: 'kids-room', title: 'Wash Kids Bedding & Soft Toys', energy: 2, frequency: 'Weekly', steps: [
      "Strip sheets, pillowcases, and duvet covers off the child's bed.",
      'Wash bedding on a hot cycle with gentle detergent.',
      'Gather frequently handled soft toys and machine wash them (or place them in a pillowcase on a gentle cycle).',
      'Remake the bed with fresh linens.',
    ] },
    { id: 'kids-dust-vacuum', roomId: 'kids-room', title: 'Dust Furniture & Vacuum Floors', energy: 2, frequency: 'Weekly', steps: [
      'Dust bedside tables, dressers, and lower shelving units.',
      'Clear loose items off the floor.',
      'Vacuum carpet or rugs thoroughly, making sure to get underneath beds and play tables for stray blocks or small pieces.',
    ] },
    { id: 'kids-toy-sort-reset', roomId: 'kids-room', title: 'Toy Sort & Daily Room Reset', energy: 1, frequency: 'Daily', steps: [
      'Gather scattered toys, action figures, blocks, and books from the floor.',
      'Sort items back into their designated labeled bins or baskets.',
      "Straighten up cushions, plushies, and the child's bed.",
      'Take any stray cups or rubbish out to the kitchen.',
    ] },
    { id: 'bedroom-bedding', roomId: 'bedroom', title: 'Strip & Wash All Bedding', energy: 2, frequency: 'Weekly', steps: [
      'Strip all sheets, pillowcases, duvet covers, and mattress protectors off the bed.',
      'Wash the bedding in a hot cycle with laundry detergent to eliminate dust mites and allergens.',
      'Sprinkle baking soda across the bare mattress surface and let it sit for 15 minutes.',
      'Vacuum the entire mattress surface using the upholstery attachment to pick up dust and debris.',
    ] },
    { id: 'bedroom-closet', roomId: 'bedroom', title: 'Deep Clean & Declutter Closets', energy: 3, frequency: 'Seasonally (Every 3 Months)', steps: [
      'Pull out items from seasonal storage bins or overloaded shelves.',
      'Sort clothes to donate or discard, and reorganize remaining items by category.',
      'Remove items stored directly on the closet floor.',
      'Vacuum dust and corner debris thoroughly.',
    ] },
    { id: 'bedroom-dust-vacuum', roomId: 'bedroom', title: 'Dust Furniture & Vacuum Floors', energy: 2, frequency: 'Weekly', steps: [
      'Dust nightstands, dressers, headboards, and window sills using a microfibre cloth.',
      'Wipe down lamp shades and picture frames.',
      'Clear loose items off the floor.',
      'Vacuum wall-to-wall carpeting or rugs, including hard-to-reach areas under the bed.',
    ] },
    { id: 'bedroom-wardrobe-reset', roomId: 'bedroom', title: 'Put Away Clothes & Wardrobe Reset', energy: 1, frequency: 'Daily to Every 2 Days', steps: [
      'Gather clean laundry from baskets or the bed and sort items by person or drawer.',
      'Fold shirts, pants, and pyjamas and place them neatly into drawers.',
      'Hang up dresses, blouses, and jackets on hangers in the closet.',
      'Pick up any clothes left on the floor or chairs and put them away or into the hamper.',
    ] },
    { id: 'bedroom-bed-make', roomId: 'bedroom', title: 'Morning Bed Make', energy: 1, frequency: 'Daily', steps: [
      'Pull the bottom sheet taut and smooth out any wrinkles.',
      'Pull up the duvet or comforter neatly to the head of the bed.',
      'Fluff sleeping pillows and prop them up against the headboard.',
      'Place any decorative cushions or throw blankets symmetrically on top.',
    ] },
    { id: 'living-upholstery-rugs', roomId: 'living-room', title: 'Deep Clean Upholstery & Rugs', energy: 3, frequency: 'Every 3 to 6 Months', steps: [
      'Remove all couch cushions and vacuum crumbs, pet hair, and debris out of the crevices.',
      'Spot-treat any fabric stains on the upholstery using a specialized fabric cleaner.',
      'Vacuum area rugs and play mats thoroughly on both sides if possible.',
      'Apply carpet shampoo or spot-treat heavy traffic marks.',
    ] },
    { id: 'living-toy-clutter', roomId: 'living-room', title: 'Toy & Clutter Audit', energy: 2, frequency: 'Weekly', steps: [
      'Gather scattered toys, figurines, and play blocks from across the room.',
      'Sort items into their designated storage bins, baskets, or shelves.',
      'Collect stray cups, books, and loose papers from coffee tables.',
      'Return all misplaced items to their proper rooms.',
    ] },
    { id: 'living-electronics-shelves', roomId: 'living-room', title: 'Dust Electronics & Shelving', energy: 1, frequency: 'Fortnightly', steps: [
      'Turn off TV screens and media consoles.',
      'Wipe down screens, remote controls, and gaming consoles with a dry, anti-static microfibre cloth.',
      'Clear small items off display shelves or collectibles cases.',
      'Dust shelves and individual decorative pieces before placing items back.',
    ] },
    { id: 'living-surface-tidying', roomId: 'living-room', title: 'Surface Tidying & Cushion Fluff', energy: 1, frequency: 'Daily', steps: [
      'Beat and reshape sofa cushions and throw pillows to restore volume.',
      'Fold throw blankets neatly and drape them over the arm of the sofa or a blanket ladder.',
      'Straighten items on the coffee table (e.g., coasters, remotes, books).',
      'Push in chairs and straighten floor mats.',
    ] },
    { id: 'dining-chairs-table', roomId: 'dining-room', title: 'Deep Clean Dining Chairs & Polish Wood Table', energy: 2, frequency: 'Monthly', steps: [
      'Vacuum crumbs out of the crevices and seams of upholstered dining chairs.',
      'Spot-clean chair fabric or wipe down wooden/metal chair legs and frames.',
      'Clear everything off the dining table and apply a wood polish or multi-surface cleaner.',
      'Buff the table surface dry to restore shine and remove water rings.',
    ] },
    { id: 'dining-buffet-fixtures', roomId: 'dining-room', title: 'Dust Buffet, Cabinets & Light Fixtures', energy: 1, frequency: 'Fortnightly', steps: [
      'Dust hanging pendant lights or the chandelier over the dining table.',
      'Wipe down dust from the top and shelves of sideboards, buffets, or display cabinets.',
      'Dust decorative items, placemats, and centerpieces.',
    ] },
    { id: 'dining-table-reset', roomId: 'dining-room', title: 'Dining Table Reset & Floor Sweep', energy: 1, frequency: 'Daily', steps: [
      'Clear away used dishes, glasses, and stray papers from the table after meals.',
      'Wipe down the tabletop surface with a damp cloth.',
      'Push all dining chairs neatly back into the table.',
      'Sweep or quick-vacuum crumbs off the floor under and around the dining table.',
    ] },
    { id: 'hallway-mats-mud', roomId: 'hallway', title: 'Wash Entryway Mats & Scrub Mud Traps', energy: 2, frequency: 'Fortnightly to Monthly', steps: [
      'Take heavy-duty doormats outside and shake or beat them vigorously to release trapped dirt and grit.',
      'Hose them down with water, scrub with mild soap if needed, and let them dry completely before bringing them back.',
      'Vacuum the entryway floor to pick up dried mud and grit.',
      'Spot-scrub stubborn scuff marks or tracked-in dirt with a damp microfibre mop.',
    ] },
    { id: 'hallway-shoes-coats', roomId: 'hallway', title: 'Organize Shoe Racks & Coat Hooks', energy: 1, frequency: 'Weekly', steps: [
      'Line up shoes neatly on the shoe rack or designated shelves, pairing strays.',
      'Move out-of-season footwear to closet storage.',
      'Hang up stray jackets, bags, and hats properly on hooks.',
      'Clear out mail, keys, and clutter from the entryway drop table.',
    ] },
    { id: 'hallway-skirting-mirrors', roomId: 'hallway', title: 'Dust Skirting Boards & Clean Mirrors', energy: 1, frequency: 'Fortnightly', steps: [
      'Wipe down dust and scuff marks along hallway skirting boards.',
      'Spot-clean finger marks off hallway and entryway walls or doorframes.',
      'Spray entryway mirrors with glass cleaner.',
      'Wipe down from top to bottom with a lint-free cloth to eliminate smudges.',
    ] },
    { id: 'outside-deck-patio-furniture', roomId: 'outside', title: 'Deep Clean Deck, Patio & Outdoor Furniture', energy: 3, frequency: 'Every 3 to 6 Months', steps: [
      'Clear all furniture, cushions, and pots off the patio or deck surface.',
      'Sweep away loose leaves, dirt, and debris from the entire area.',
      'Scrub wooden decking or paved patios using a stiff broom, warm water, and an outdoor cleaner or mild detergent.',
      'Rinse thoroughly with a hose and let the area dry completely.',
      'Wipe down outdoor dining tables, chairs, and frames with soapy water, then rinse.',
    ] },
    { id: 'outside-weed-garden-trim', roomId: 'outside', title: 'Weed Garden Beds & Trim Overgrowth', energy: 3, frequency: 'Fortnightly to Monthly', steps: [
      'Pull weeds out by the roots from garden beds and pathways.',
      'Use hand shears or pruning clippers to trim back overgrown shrubs, hedges, or stray branches.',
      'Clear fallen leaves and dead plant matter away from base stems.',
      'Gather all green waste into bags or a garden bin for disposal.',
    ] },
    { id: 'outside-windows-sills', roomId: 'outside', title: 'Wash Exterior Windows & House Sills', energy: 2, frequency: 'Every 3 to 6 Months', steps: [
      'Brush away loose cobwebs and dust from window frames and exterior sills.',
      'Wash exterior glass panes using a mixture of water and a few drops of dish soap or glass cleaner.',
      'Scrub away stubborn dirt or bird droppings with a soft sponge.',
      'Squeegee or wipe the glass dry with a microfibre cloth to prevent water spots.',
    ] },
    { id: 'outside-sweep-patio-pathways', roomId: 'outside', title: 'Sweep Patios, Pathways & Clear Entry Zones', energy: 1, frequency: 'Weekly', steps: [
      'Use a stiff outdoor broom to sweep leaves, dirt, and debris off all concrete paths, pavers, and porch areas.',
      'Clear loose debris away from exterior doorways and sliding door tracks.',
      'Shake out outdoor welcome mats.',
      'Take out any outdoor rubbish or recycling bins to the main collection point.',
    ] },
  ].map((task) => ({ ...task, intervalMs: 0 })).map((task) => {
    const frequency = FREQUENCIES.find((entry) => entry.label === task.frequency);
    task.intervalMs = frequency ? frequency.intervalMs : 7 * DAY_MS;
    return task;
  });

  const roomMap = new Map(ROOM_OPTIONS.map((room) => [room.id, room]));
  const templateMap = new Map(TASK_TEMPLATES.map((task) => [task.id, task]));
  const frequencyMap = new Map(FREQUENCIES.map((entry) => [entry.label, entry.intervalMs]));
  let context = null;
  let wizardStep = '';
  let editingSetup = false;
  let draftRooms = [];
  let draftTemplateIds = [];
  let filterRoomId = '*';
  let filterEnergy = '*';
  let filterOpen = false;
  let taskStepDraft = [];
  const expandedTaskIds = new Set();

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function currentState() {
    return context && context.getState ? context.getState() : null;
  }

  function makeId(prefix) {
    return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  }

  function normalizeSteps(steps, fallback, taskId) {
    const source = Array.isArray(steps) && steps.length ? steps : fallback;
    return source.map((step, index) => {
      const old = typeof step === 'string' ? null : step;
      const text = old ? String(old.text || '') : String(step || '');
      return {
        id: old && old.id ? old.id : taskId + '_step_' + index,
        text,
        completed: !!(old && old.completed),
        rewarded: old && typeof old.rewarded === 'boolean' ? old.rewarded : !!(old && old.completed),
        rewardSnapshot: old && old.rewardSnapshot && typeof old.rewardSnapshot === 'object' ? old.rewardSnapshot : null,
      };
    }).filter((step) => step.text.trim());
  }

  function stepProgressPercent(steps) {
    return steps.length ? Math.round(steps.filter((step) => step.completed).length / steps.length * 100) : 0;
  }

  function stepCountForProgress(percent, stepCount) {
    const value = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    if (value >= 100) return stepCount;
    return Math.min(Math.max(0, stepCount - 1), Math.round(value * stepCount / 100));
  }

  function syncStepsToProgress(steps, percent) {
    let completedCount = steps.filter((step) => step.completed).length;
    const targetCount = Math.max(completedCount, stepCountForProgress(percent, steps.length));
    for (let index = 0; index < steps.length && completedCount < targetCount; index++) {
      if (steps[index].completed) continue;
      steps[index].completed = true;
      steps[index].rewarded = false;
      steps[index].rewardSnapshot = null;
      completedCount++;
    }
    return stepProgressPercent(steps);
  }

  function taskFromTemplate(template, previous) {
    const taskId = previous && previous.id ? previous.id : template.id;
    const steps = normalizeSteps(previous && previous.steps, template.steps, taskId);
    const savedProgress = previous && Number.isFinite(previous.progressPercent)
      ? Math.max(0, Math.min(100, Math.round(previous.progressPercent))) : stepProgressPercent(steps);
    const progressPercent = syncStepsToProgress(steps, savedProgress);
    return {
      id: taskId,
      templateId: template.id,
      isCustom: false,
      title: previous && previous.title ? previous.title : template.title,
      roomId: previous && roomMap.has(previous.roomId) ? previous.roomId : template.roomId,
      energy: typeof taskEnergyTag === 'function'
        ? taskEnergyTag(previous && previous.energy != null && previous.energy !== '' ? previous.energy : template.energy)
        : (previous && Number.isFinite(previous.energy) ? previous.energy : template.energy),
      frequency: previous && previous.frequency ? previous.frequency : template.frequency,
      intervalMs: previous && Number.isFinite(previous.intervalMs) && previous.intervalMs > 0 ? previous.intervalMs : template.intervalMs,
      steps,
      progressPercent,
      rewardStepCount: template.steps.length,
      nextAt: previous && Number.isFinite(previous.nextAt) ? previous.nextAt : 0,
      delegated: !!(previous && previous.delegated),
      goalCategory: typeof resolvedGoalCategory === 'function'
        ? resolvedGoalCategory({ goalCategory: previous && previous.goalCategory, title: previous && previous.title ? previous.title : template.title }, 'cleaning')
        : 'hygiene',
      completionRewarded: !!(previous && previous.completionRewarded),
      completionRewardSnapshot: previous && previous.completionRewardSnapshot && typeof previous.completionRewardSnapshot === 'object'
        ? previous.completionRewardSnapshot : null,
    };
  }

  function normalizeTask(task) {
    if (!task || typeof task !== 'object') return null;
    const template = templateMap.get(task.templateId || task.id);
    if (template && !task.isCustom && !task.custom) return taskFromTemplate(template, task);
    const taskId = typeof task.id === 'string' && task.id ? task.id : makeId('cleaning_custom');
    const steps = normalizeSteps(task.steps, [], taskId);
    const progressPercent = syncStepsToProgress(steps, task.progressPercent);
    const interval = Number.isFinite(task.intervalMs) && task.intervalMs > 0
      ? task.intervalMs : (frequencyMap.get(task.frequency) || 7 * DAY_MS);
    return {
      id: taskId,
      templateId: template ? template.id : '',
      isCustom: true,
      title: typeof task.title === 'string' ? task.title : 'Cleaning task',
      roomId: roomMap.has(task.roomId) ? task.roomId : ROOM_OPTIONS[0].id,
      energy: typeof taskEnergyTag === 'function' ? taskEnergyTag(task.energy) : (Number.isFinite(task.energy) ? task.energy : 1),
      frequency: typeof task.frequency === 'string' && task.frequency ? task.frequency : 'Weekly',
      intervalMs: interval,
      steps,
      progressPercent,
      rewardStepCount: Number.isFinite(task.rewardStepCount) && task.rewardStepCount > 0 ? Math.floor(task.rewardStepCount) : steps.length,
      nextAt: Number.isFinite(task.nextAt) ? task.nextAt : 0,
      delegated: !!task.delegated,
      completionRewarded: !!task.completionRewarded,
      completionRewardSnapshot: task.completionRewardSnapshot && typeof task.completionRewardSnapshot === 'object'
        ? task.completionRewardSnapshot : null,
      goalCategory: typeof resolvedGoalCategory === 'function'
        ? resolvedGoalCategory(task, 'cleaning')
        : 'hygiene',
    };
  }

  function currentSetup() {
    const state = currentState();
    if (!state) return null;
    let setup = state.cleaningSetup;
    if (!setup || typeof setup !== 'object') {
      setup = state.cleaningSetup = { complete: false, rooms: [], taskIds: [], nextDue: {} };
    }
    if (!Array.isArray(setup.tasks)) {
      const nextDue = setup.nextDue && typeof setup.nextDue === 'object' ? setup.nextDue : {};
      setup.tasks = (Array.isArray(setup.taskIds) ? setup.taskIds : []).map((id) => {
        const template = templateMap.get(id);
        if (!template) return null;
        const task = taskFromTemplate(template);
        task.nextAt = Number.isFinite(nextDue[id]) ? nextDue[id] : 0;
        return task;
      }).filter(Boolean);
    }
    setup.modelVersion = 2;
    setup.complete = !!setup.complete;
    setup.rooms = Array.isArray(setup.rooms) ? Array.from(new Set(setup.rooms.filter((id) => roomMap.has(id)))) : [];
    setup.tasks = setup.tasks.map(normalizeTask).filter((task) => task && task.title.trim() && task.steps.length);
    setup.tasks.forEach((task) => {
      if (!setup.rooms.includes(task.roomId)) setup.rooms.push(task.roomId);
    });
    setup.taskIds = setup.tasks.filter((task) => !task.isCustom && task.templateId).map((task) => task.templateId);
    setup.nextDue = {};
    return setup;
  }

  function roomLabel(roomId) {
    const room = roomMap.get(roomId);
    return room ? room.name : 'Room';
  }

  function drawRoomIcon(canvas, roomId) {
    if (!canvas) return;
    canvas.width = canvas.classList.contains('cleaning-filter-icon') ? 42 : 80;
    canvas.height = canvas.width;
    const drawing = canvas.getContext('2d');
    if (!drawing) return;
    drawing.clearRect(0, 0, canvas.width, canvas.height);
    drawing.imageSmoothingEnabled = false;
    const room = roomMap.get(roomId);
    const art = room && context && context.getAsset ? context.getAsset(room.iconKey) : null;
    if (art && art.width && art.height) {
      const scale = Math.min((canvas.width - 4) / art.width, (canvas.height - 4) / art.height);
      const width = art.width * scale;
      const height = art.height * scale;
      drawing.drawImage(art, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    } else {
      drawing.fillStyle = '#8b69a9';
      drawing.font = 'bold 28px PixeloidSans, sans-serif';
      drawing.textAlign = 'center';
      drawing.textBaseline = 'middle';
      drawing.fillText(room ? room.name.slice(0, 1) : '?', canvas.width / 2, canvas.height / 2);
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

  function makeRoomTile(room, selected, onChange, filterTile) {
    const label = document.createElement('label');
    label.className = 'cleaning-room-choice' + (selected ? ' selected' : '') + (filterTile ? ' cleaning-filter-room' : '');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!selected;
    checkbox.setAttribute('aria-label', 'Include ' + room.name);
    const canvas = document.createElement('canvas');
    canvas.className = 'cleaning-room-icon' + (filterTile ? ' cleaning-filter-icon' : '');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', room.name + ' icon');
    drawRoomIcon(canvas, room.id);
    const name = document.createElement('span');
    name.textContent = room.name;
    checkbox.addEventListener('change', () => {
      label.classList.toggle('selected', checkbox.checked);
      onChange(checkbox.checked);
    });
    label.append(checkbox, canvas, name);
    return label;
  }

  function appendStepPreview(parent, steps) {
    const details = document.createElement('details');
    details.className = 'cleaning-template-preview';
    const summary = document.createElement('summary');
    summary.textContent = 'View steps';
    const list = document.createElement('ol');
    steps.forEach((text, index) => {
      const item = document.createElement('li');
      item.textContent = 'Step ' + (index + 1) + ': ' + text;
      list.appendChild(item);
    });
    details.append(summary, list);
    parent.appendChild(details);
  }

  function renderWizard() {
    const root = $('#cleaning-setup-view');
    const dashboard = $('#cleaning-dashboard-view');
    if (!root || !dashboard) return;
    root.classList.remove('hidden');
    dashboard.classList.add('hidden');
    root.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'cleaning-setup-card';
    const indicator = document.createElement('div');
    indicator.className = 'cleaning-step-indicator';
    indicator.textContent = wizardStep === 'rooms' ? 'STEP 1 OF 2' : 'STEP 2 OF 2';
    const heading = document.createElement('h3');
    heading.className = 'cleaning-setup-title';
    heading.textContent = wizardStep === 'rooms' ? 'Choose Rooms' : 'Choose Cleaning Tasks';
    const copy = document.createElement('p');
    copy.className = 'cleaning-setup-copy';
    copy.textContent = wizardStep === 'rooms'
      ? 'Choose the rooms you want included in your cleaning routine.'
      : 'Select recurring tasks for your rooms. Expand any task to see its steps and effort level.';
    card.append(indicator, heading, copy);
    const actions = document.createElement('div');
    actions.className = 'cleaning-wizard-actions';

    if (wizardStep === 'rooms') {
      const grid = document.createElement('div');
      grid.className = 'cleaning-room-grid';
      ROOM_OPTIONS.forEach((room) => {
        grid.appendChild(makeRoomTile(room, draftRooms.includes(room.id), (checked) => {
          if (checked && !draftRooms.includes(room.id)) draftRooms.push(room.id);
          if (!checked) draftRooms = draftRooms.filter((id) => id !== room.id);
          const button = $('#cleaning-wizard-continue', actions);
          if (button) button.disabled = draftRooms.length === 0;
          const count = $('#cleaning-room-count', card);
          if (count) count.textContent = draftRooms.length + ' room' + (draftRooms.length === 1 ? '' : 's') + ' selected';
        }, false));
      });
      card.appendChild(grid);
      const count = document.createElement('p');
      count.className = 'cleaning-setup-copy cleaning-room-count';
      count.id = 'cleaning-room-count';
      count.textContent = draftRooms.length + ' room' + (draftRooms.length === 1 ? '' : 's') + ' selected';
      card.appendChild(count);
    } else {
      const groups = document.createElement('div');
      groups.className = 'cleaning-task-groups';
      ROOM_OPTIONS.filter((room) => draftRooms.includes(room.id)).forEach((room) => {
        const group = document.createElement('section');
        group.className = 'cleaning-room-task-group';
        const groupHeading = document.createElement('h4');
        groupHeading.className = 'cleaning-room-task-heading';
        const icon = document.createElement('canvas');
        icon.className = 'cleaning-room-icon';
        icon.setAttribute('role', 'img');
        icon.setAttribute('aria-label', room.name + ' icon');
        drawRoomIcon(icon, room.id);
        const headingText = document.createElement('span');
        headingText.textContent = room.name;
        groupHeading.append(icon, headingText);
        group.appendChild(groupHeading);
        const templates = TASK_TEMPLATES.filter((task) => task.roomId === room.id);
        templates.forEach((template) => {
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
          appendStepPreview(choice, template.steps);
          group.appendChild(choice);
        });
        groups.appendChild(group);
      });
      card.appendChild(groups);
      const back = document.createElement('button');
      back.type = 'button';
      back.textContent = 'Back';
      back.addEventListener('click', () => { wizardStep = 'rooms'; renderWizard(); });
      actions.appendChild(back);
    }

    const continueButton = document.createElement('button');
    continueButton.id = 'cleaning-wizard-continue';
    continueButton.type = 'button';
    continueButton.className = 'primary';
    continueButton.textContent = wizardStep === 'rooms' ? 'Continue' : (editingSetup ? 'Save setup' : 'Continue');
    continueButton.disabled = wizardStep === 'rooms' && draftRooms.length === 0;
    continueButton.addEventListener('click', () => {
      if (wizardStep === 'rooms') {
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

  function finishSetup() {
    const setup = currentSetup();
    if (!setup) return;
    const previousTasks = setup.tasks.slice();
    const selectedTemplates = draftTemplateIds
      .map((id) => templateMap.get(id))
      .filter((template) => template && draftRooms.includes(template.roomId));
    const recurringTasks = selectedTemplates.map((template) => {
      const previous = previousTasks.find((task) => task.templateId === template.id && !task.isCustom);
      return taskFromTemplate(template, previous);
    });
    const customTasks = previousTasks.filter((task) => task.isCustom && draftRooms.includes(task.roomId));
    setup.rooms = draftRooms.slice();
    setup.tasks = recurringTasks.concat(customTasks);
    setup.taskIds = recurringTasks.map((task) => task.templateId);
    setup.complete = true;
    setup.modelVersion = 2;
    editingSetup = false;
    wizardStep = '';
    context.save();
    renderDashboard();
  }

  function open(editing) {
    const setup = currentSetup();
    if (!setup) return;
    $('#task-status-controls').classList.add('hidden');
    closeTaskForm();
    editingSetup = !!editing;
    draftRooms = editingSetup && setup.rooms.length ? setup.rooms.slice() : [];
    draftTemplateIds = editingSetup
      ? setup.tasks.filter((task) => !task.isCustom && task.templateId).map((task) => task.templateId)
      : [];
    wizardStep = 'rooms';
    renderWizard();
  }

  function makeFilterButton(label, selected, onClick, iconRoom) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = (iconRoom ? 'cleaning-filter-room-button' : 'cleaning-energy-filter') + (selected ? ' selected' : '');
    button.setAttribute('aria-pressed', String(selected));
    if (iconRoom) {
      const canvas = document.createElement('canvas');
      canvas.className = 'cleaning-room-icon cleaning-filter-icon';
      canvas.setAttribute('aria-hidden', 'true');
      drawRoomIcon(canvas, iconRoom.id);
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
    const panel = $('#cleaning-filter-panel');
    const roomRoot = $('#cleaning-room-filters');
    const energyRoot = $('#cleaning-energy-filters');
    if (!panel || !roomRoot || !energyRoot) return;
    panel.classList.toggle('hidden', !filterOpen);
    $('#cleaning-filter-toggle').setAttribute('aria-expanded', String(filterOpen));
    roomRoot.innerHTML = '';
    energyRoot.innerHTML = '';
    roomRoot.appendChild(makeFilterButton('All rooms', filterRoomId === '*', () => {
      filterRoomId = '*'; renderDashboard();
    }));
    ROOM_OPTIONS.filter((room) => setup.rooms.includes(room.id)).forEach((room) => {
      roomRoot.appendChild(makeFilterButton(room.name, filterRoomId === room.id, () => {
        filterRoomId = room.id; renderDashboard();
      }, room));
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

  function formatReward(value) {
    return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  }

  function makeProgressControl(task, waiting) {
    const progress = document.createElement('div');
    progress.className = 'completion-progress cleaning-progress';
    const header = document.createElement('div');
    header.className = 'completion-progress-header';
    const label = document.createElement('span');
    label.textContent = 'Progress';
    const output = document.createElement('output');
    const value = stepProgressPercent(task.steps);
    output.textContent = value + '%';
    header.append(label, output);
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'completion-progress-range';
    slider.min = '0';
    slider.max = '100';
    slider.step = '1';
    slider.value = String(value);
    slider.disabled = false;
    slider.setAttribute('aria-label', 'Progress for ' + task.title);
    const updatePreview = () => {
      const percent = Number(slider.value);
      const preview = task.steps.length
        ? Math.round(stepCountForProgress(percent, task.steps.length) / task.steps.length * 100) : percent;
      output.textContent = preview + '%';
      slider.style.setProperty('--task-progress', percent + '%');
      slider.setAttribute('aria-valuetext', preview + '% complete');
    };
    slider.addEventListener('input', updatePreview);
    slider.addEventListener('change', () => setCleaningTaskProgress(task.id, Number(slider.value), slider));
    updatePreview();
    progress.append(header, slider);
    return progress;
  }

  function createStepInput(text, index, container, renderRows) {
    const row = document.createElement('div');
    row.className = 'cleaning-edit-step-row';
    const textarea = document.createElement('textarea');
    textarea.rows = 2;
    textarea.maxLength = 500;
    textarea.required = true;
    textarea.value = text;
    textarea.setAttribute('aria-label', 'Step ' + (index + 1));
    textarea.placeholder = 'Describe this step';
    textarea.addEventListener('input', () => { taskStepDraft[index] = textarea.value; });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'cleaning-step-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Remove step ' + (index + 1));
    remove.addEventListener('click', () => {
      taskStepDraft.splice(index, 1);
      renderRows();
    });
    row.append(textarea, remove);
    container.appendChild(row);
  }

  function closeTaskForm() {
    const host = $('#cleaning-task-form');
    if (!host) return;
    host.classList.add('hidden');
    host.innerHTML = '';
    taskStepDraft = [];
  }

  function showTaskForm(taskId) {
    const setup = currentSetup();
    const host = $('#cleaning-task-form');
    if (!setup || !host) return;
    const existing = taskId ? setup.tasks.find((task) => task.id === taskId) : null;
    taskStepDraft = existing ? existing.steps.map((step) => step.text) : [''];
    host.innerHTML = '';
    host.classList.remove('hidden');
    const form = document.createElement('form');
    form.className = 'cleaning-edit-form';
    const heading = document.createElement('h4');
    heading.className = 'cleaning-edit-title';
    heading.textContent = existing ? 'Edit Cleaning Task' : 'Add Cleaning Task';
    form.appendChild(heading);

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
    const roomLabelElement = document.createElement('label');
    roomLabelElement.className = 'cleaning-edit-field';
    roomLabelElement.textContent = 'Room';
    const roomSelect = document.createElement('select');
    ROOM_OPTIONS.forEach((room) => {
      const option = document.createElement('option');
      option.value = room.id;
      option.textContent = room.name;
      roomSelect.appendChild(option);
    });
    roomSelect.value = existing ? existing.roomId : (setup.rooms[0] || ROOM_OPTIONS[0].id);
    roomLabelElement.appendChild(roomSelect);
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
    const goalSelect = makeGoalBarSelect(existing && existing.goalCategory, 'cleaning', existing ? existing.title : '');
    goalLabelElement.appendChild(goalSelect);
    settings.append(roomLabelElement, energyLabelElement, goalLabelElement);
    form.appendChild(settings);

    const frequencyLabel = document.createElement('label');
    frequencyLabel.className = 'cleaning-edit-field';
    frequencyLabel.textContent = 'Frequency';
    const frequencySelect = document.createElement('select');
    FREQUENCIES.forEach((frequency) => {
      const option = document.createElement('option');
      option.value = frequency.label;
      option.textContent = frequency.label;
      frequencySelect.appendChild(option);
    });
    const isStandard = existing && frequencyMap.has(existing.frequency);
    const customOption = document.createElement('option');
    customOption.value = '__custom__';
    customOption.textContent = 'Custom';
    frequencySelect.appendChild(customOption);
    frequencySelect.value = existing ? (isStandard ? existing.frequency : '__custom__') : 'Weekly';
    frequencyLabel.appendChild(frequencySelect);
    form.appendChild(frequencyLabel);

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

    const stepsHeading = document.createElement('div');
    stepsHeading.className = 'cleaning-edit-steps-heading';
    const stepsLabel = document.createElement('strong');
    stepsLabel.textContent = 'Steps';
    const addStep = document.createElement('button');
    addStep.type = 'button';
    addStep.textContent = '+ Step';
    stepsHeading.append(stepsLabel, addStep);
    form.appendChild(stepsHeading);
    const stepsContainer = document.createElement('div');
    stepsContainer.className = 'cleaning-edit-steps';
    form.appendChild(stepsContainer);
    const renderStepRows = () => {
      stepsContainer.innerHTML = '';
      taskStepDraft.forEach((text, index) => createStepInput(text, index, stepsContainer, renderStepRows));
    };
    addStep.addEventListener('click', () => { taskStepDraft.push(''); renderStepRows(); });
    renderStepRows();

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
      const texts = taskStepDraft.map((text) => text.trim()).filter(Boolean);
      if (!title) { error.textContent = 'Enter a task name.'; return; }
      if (!texts.length) { error.textContent = 'Add at least one step.'; return; }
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
        intervalMs = frequencyMap.get(frequency);
      }
      const current = currentSetup();
      if (!current) return;
      const previousSteps = existing ? existing.steps : [];
      const steps = texts.map((text, index) => ({
        id: previousSteps[index] && previousSteps[index].text === text
          ? previousSteps[index].id : makeId('cleaning_step'),
        text,
        completed: !!(previousSteps[index] && previousSteps[index].text === text && previousSteps[index].completed),
        rewarded: !!(previousSteps[index] && previousSteps[index].text === text && previousSteps[index].rewarded),
        rewardSnapshot: previousSteps[index] && previousSteps[index].text === text
          ? previousSteps[index].rewardSnapshot : null,
      }));
      const task = {
        id: existing ? existing.id : makeId('cleaning_custom'),
        templateId: existing ? existing.templateId : '',
        isCustom: existing ? existing.isCustom : true,
        completionRewarded: !!(existing && existing.completionRewarded),
        completionRewardSnapshot: existing && existing.completionRewardSnapshot ? existing.completionRewardSnapshot : null,
        title,
        roomId: roomSelect.value,
        energy: typeof taskEnergyTag === 'function' ? taskEnergyTag(energySelect.value) : energySelect.value,
        goalCategory: goalSelect.value,
        frequency,
        intervalMs,
        rewardStepCount: texts.length,
        progressPercent: Math.max(existing ? existing.progressPercent || 0 : 0, stepProgressPercent(steps)),
        nextAt: 0,
        delegated: false,
        steps,
      };
      if (existing) {
        const index = current.tasks.findIndex((item) => item.id === existing.id);
        if (index >= 0) current.tasks[index] = task;
      } else {
        current.tasks.push(task);
      }
      if (!current.rooms.includes(task.roomId)) current.rooms.push(task.roomId);
      current.complete = true;
      current.modelVersion = 2;
      current.taskIds = current.tasks.filter((item) => !item.isCustom && item.templateId).map((item) => item.templateId);
      closeTaskForm();
      context.save();
      renderDashboard();
      if (context.toast) context.toast(existing ? 'Cleaning task updated' : 'Cleaning task added');
    });
    host.appendChild(form);
  }

  function makeActionButton(label, symbol, onClick, personIcon) {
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

  function deleteTask(taskId) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    if (!task) return;
    confirmAction('Delete “' + task.title + '”?', 'Delete', () => {
      setup.tasks = setup.tasks.filter((item) => item.id !== taskId);
      setup.taskIds = setup.tasks.filter((item) => !item.isCustom && item.templateId).map((item) => item.templateId);
      context.save();
      renderDashboard();
      if (context.toast) context.toast('Cleaning task deleted');
    });
  }

  function delegateTask(taskId) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    if (!task || (task.nextAt && task.nextAt > Date.now())) return;
    if (context.canProgressTask && !context.canProgressTask(task.energy)) return;
    confirmAction('Are you sure you wish to delegate task to someone else?', 'Confirm', () => {
      task.steps.forEach((step) => {
        step.completed = true;
        if (!step.rewarded) step.rewardSnapshot = { coins: 0, energy: 0, xp: 0 };
        step.rewarded = true;
      });
      task.progressPercent = 100;
      task.nextAt = (typeof nextRepeatAt === 'function' ? nextRepeatAt(task.intervalMs) : Date.now() + task.intervalMs);
      task.delegated = true;
      context.save();
      renderDashboard();
      if (context.toast) context.toast('Task delegated without rewards');
    });
  }

  function awardCleaningSteps(task, steps, source) {
    const unawarded = steps.filter((step) => !step.rewarded);
    if (!unawarded.length) return;
    if (context.rewardSteps) {
      const totalReward = context.rewardSteps(task.energy, task.steps.length, unawarded.length, source, task) || {};
      const shares = {
        coins: Math.max(0, Number(totalReward.coins) || 0) / unawarded.length,
        energy: Math.max(0, Number(totalReward.energy) || 0) / unawarded.length,
        xp: Math.max(0, Number(totalReward.xp) || 0) / unawarded.length,
        baseCoins: Math.max(0, Number(totalReward.baseCoins) || 0) / unawarded.length,
      };
      const coinAwards = Array.isArray(totalReward.coinAwards) ? totalReward.coinAwards : [];
      unawarded.forEach((step) => {
        const stepCoinAwards = coinAwards.map((award) => ({
          ...award,
          coins: Math.max(0, Number(award.coins) || 0) / unawarded.length,
          baseCoins: Math.max(0, Number(award.baseCoins) || 0) / unawarded.length,
        }));
        step.rewardSnapshot = { ...shares, coinAwards: stepCoinAwards, multiplierCoins: 0 };
        step.rewarded = true;
      });
    } else if (context.rewardStep) {
      unawarded.forEach((step) => {
        const index = task.steps.indexOf(step);
        step.rewardSnapshot = context.rewardStep(task.energy, index, task.steps.length, source) || {
          coins: 0, energy: 0, xp: 0,
        };
        step.rewarded = true;
      });
    }
  }

  function awardCleaningTaskCompletion(task) {
    if (!task || task.completionRewarded) return;
    task.completionRewardSnapshot = context.rewardTaskComplete
      ? context.rewardTaskComplete(task.energy, task) || { coins: 0, energy: 0, xp: 0, multiplierCoins: 0 }
      : { coins: 0, energy: 0, xp: 0, multiplierCoins: 0 };
    task.completionRewarded = true;
  }

  function revokeCleaningTaskCompletion(task) {
    if (!task || !task.completionRewarded) return;
    if (context.revokeTaskReward) context.revokeTaskReward(task.completionRewardSnapshot || {});
    task.completionRewarded = false;
    task.completionRewardSnapshot = null;
    task.goalCredit = false;
  }

  function setCleaningTaskProgress(taskId, value, source) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    if (!task || !task.steps.length) return;
    const percent = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    const targetCount = stepCountForProgress(percent, task.steps.length);
    let completedCount = task.steps.filter((step) => step.completed).length;
    const startedCount = completedCount;
    if (targetCount > completedCount && context.canProgressTask && !context.canProgressTask(task.energy)) {
      renderDashboard();
      return;
    }
    if (targetCount < task.steps.length) revokeCleaningTaskCompletion(task);
    const newlyUnchecked = []; 
    if (targetCount < completedCount) {
      for (let index = task.steps.length - 1; index >= 0 && completedCount > targetCount; index--) {
        const step = task.steps[index];
        if (!step.completed) continue;
        if (step.rewarded) newlyUnchecked.push(step);
        step.completed = false;
        completedCount--;
      }
    } else {
      for (let index = 0; index < task.steps.length && completedCount < targetCount; index++) {
        if (task.steps[index].completed) continue;
        task.steps[index].completed = true;
        completedCount++;
      }
    }
    if (newlyUnchecked.length && context.revokeSteps) {
      context.revokeSteps(task.energy, task.steps.length, newlyUnchecked);
    }
    newlyUnchecked.forEach((step) => { step.rewarded = false; step.rewardSnapshot = null; });
    if (typeof releasePayoutIfIdle === 'function') releasePayoutIfIdle(task);
    task.nextAt = 0;
    task.delegated = false;
    task.progressPercent = stepProgressPercent(task.steps);
    awardCleaningSteps(task, task.steps.filter((step) => step.completed && !step.rewarded), source);
    if (completedCount === task.steps.length) {
      awardCleaningTaskCompletion(task);
      task.nextAt = (typeof nextRepeatAt === 'function' ? nextRepeatAt(task.intervalMs) : Date.now() + task.intervalMs);
    }
    if (window.GameAudio && completedCount !== startedCount) {
      if (completedCount < startedCount) GameAudio.play('cancel', { volume: 0.65 });
      else GameAudio.playTask(task.title);
    }
    context.save();
    renderDashboard();
  }

  function uncompleteStep(taskId, stepId) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    const step = task && task.steps.find((item) => item.id === stepId);
    if (!task || !step || !step.completed) return;
    revokeCleaningTaskCompletion(task);
    if (step.rewarded && context.revokeSteps) context.revokeSteps(task.energy, task.steps.length, [step]);
    step.completed = false;
    step.rewarded = false;
    step.rewardSnapshot = null;
    task.progressPercent = stepProgressPercent(task.steps);
    task.nextAt = 0;
    task.delegated = false;
    if (typeof releasePayoutIfIdle === 'function') releasePayoutIfIdle(task);
    context.save();
    renderDashboard();
    if (window.GameAudio) GameAudio.play('cancel', { volume: 0.65 });
  }

  function completeAllSteps(taskId, checkbox) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    if (!task || (task.nextAt && task.nextAt > Date.now())) return;
    const remainingSteps = task.steps.filter((step) => !step.completed);
    if (remainingSteps.length && context.canProgressTask && !context.canProgressTask(task.energy)) {
      if (checkbox) checkbox.checked = false;
      return;
    }
    if (!remainingSteps.length) {
      task.progressPercent = 100;
      task.nextAt = (typeof nextRepeatAt === 'function' ? nextRepeatAt(task.intervalMs) : Date.now() + task.intervalMs);
      task.delegated = false;
      awardCleaningSteps(task, task.steps.filter((step) => !step.rewarded), checkbox);
    awardCleaningTaskCompletion(task);
    context.save();
    renderDashboard();
    if (window.GameAudio) GameAudio.playTask(task.title);
    return;
  }
    task.steps.forEach((step) => { step.completed = true; });
    task.progressPercent = 100;
    task.nextAt = (typeof nextRepeatAt === 'function' ? nextRepeatAt(task.intervalMs) : Date.now() + task.intervalMs);
    task.delegated = false;
    awardCleaningSteps(task, task.steps.filter((step) => !step.rewarded), checkbox);
    awardCleaningTaskCompletion(task);
    context.save();
    renderDashboard();
    if (window.GameAudio) GameAudio.playTask(task.title);
  }

  function completeStep(taskId, stepId, checkbox) {
    const setup = currentSetup();
    const task = setup && setup.tasks.find((item) => item.id === taskId);
    const index = task && task.steps.findIndex((step) => step.id === stepId);
    const step = task && index >= 0 ? task.steps[index] : null;
    if (!task || !step || step.completed || (task.nextAt && task.nextAt > Date.now())) return;
    if (context.canProgressTask && !context.canProgressTask(task.energy)) {
      if (checkbox) checkbox.checked = false;
      return;
    }
    step.completed = true;
    task.progressPercent = stepProgressPercent(task.steps);
    if (task.steps.every((item) => item.completed)) {
      task.nextAt = (typeof nextRepeatAt === 'function' ? nextRepeatAt(task.intervalMs) : Date.now() + task.intervalMs);
      task.delegated = false;
    }
    awardCleaningSteps(task, task.steps.filter((item) => item.completed && !item.rewarded), checkbox);
    if (task.steps.every((item) => item.completed)) awardCleaningTaskCompletion(task);
    context.save();
    renderDashboard();
    if (window.GameAudio) GameAudio.playTask((step.text || '') + ' ' + task.title);
  }

  function createTaskCard(task) {
    const card = document.createElement('article');
    card.className = 'cleaning-task-card';
    const now = Date.now();
    const waiting = Number.isFinite(task.nextAt) && task.nextAt > now;
    if (waiting) card.classList.add('is-complete');

    const heading = document.createElement('div');
    heading.className = 'cleaning-task-heading';
    const title = document.createElement('span');
    title.className = 'cleaning-task-title';
    title.textContent = task.title;
    heading.appendChild(title);
    appendEnergy(heading, task.energy);
    const actions = document.createElement('div');
    actions.className = 'cleaning-task-actions';
    const completeAllLabel = document.createElement('label');
    completeAllLabel.className = 'cleaning-complete-all';
    const completeAll = document.createElement('input');
    completeAll.type = 'checkbox';
    completeAll.checked = task.steps.every((step) => step.completed);
    completeAll.disabled = false;
    completeAll.setAttribute('aria-label', 'Complete all steps for ' + task.title);
    completeAll.addEventListener('change', () => {
      if (completeAll.checked) completeAllSteps(task.id, completeAll);
      else setCleaningTaskProgress(task.id, 0, completeAll);
    });
    completeAllLabel.appendChild(completeAll);
    actions.append(completeAllLabel);
    actions.appendChild(makeActionButton('Edit task', '✎', () => showTaskForm(task.id), false));
    const delegate = makeActionButton('Delegate task', '', () => delegateTask(task.id), true);
    delegate.disabled = waiting;
    actions.appendChild(delegate);
    actions.appendChild(makeActionButton('Delete task', '×', () => deleteTask(task.id), false));
    heading.appendChild(actions);
    card.appendChild(heading);

    const meta = document.createElement('div');
    meta.className = 'cleaning-task-meta';
    const room = document.createElement('span');
    room.className = 'cleaning-task-room';
    room.textContent = roomLabel(task.roomId);
    const frequency = document.createElement('span');
    frequency.textContent = task.frequency;
    meta.append(room, frequency);
    card.appendChild(meta);

    const reward = context.rewardAmounts ? context.rewardAmounts(task.energy) : [0, 0, 0];
    const rewardMeta = document.createElement('div');
    rewardMeta.className = 'cleaning-step-reward';
    rewardMeta.textContent = task.delegated
      ? 'Delegated tasks earn no rewards.'
      : 'Total reward: ' + formatCleaningReward(reward);
    card.appendChild(rewardMeta);
    card.appendChild(makeProgressControl(task, waiting));

    if (waiting) {
      const next = document.createElement('div');
      next.className = 'cleaning-next-due';
      next.textContent = (task.delegated ? 'Delegated · no rewards · ' : 'Completed · ') +
        'Next due ' + new Date(task.nextAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      card.appendChild(next);
    } else {
      const progress = document.createElement('div');
      progress.className = 'cleaning-next-due';
      const completedCount = task.steps.filter((step) => step.completed).length;
      progress.textContent = completedCount + ' of ' + task.steps.length + ' steps complete';
      card.appendChild(progress);
    }

    const stepDetails = document.createElement('details');
    stepDetails.className = 'cleaning-step-details';
    stepDetails.open = expandedTaskIds.has(task.id);
    const stepSummary = document.createElement('summary');
    const completedSteps = task.steps.filter((step) => step.completed).length;
    stepSummary.textContent = waiting
      ? 'View steps · ' + task.steps.length + ' total'
      : 'Check steps · ' + completedSteps + ' of ' + task.steps.length + ' complete';
    stepDetails.addEventListener('toggle', () => {
      if (stepDetails.open) expandedTaskIds.add(task.id);
      else expandedTaskIds.delete(task.id);
    });
    const steps = document.createElement('div');
    steps.className = 'cleaning-step-list';
    task.steps.forEach((step, index) => {
      const row = document.createElement('label');
      row.className = 'cleaning-step-row' + (step.completed ? ' completed' : '');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!step.completed;
      checkbox.disabled = false;
      checkbox.setAttribute('aria-label', 'Complete Step ' + (index + 1) + ': ' + step.text);
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) completeStep(task.id, step.id, checkbox);
        else uncompleteStep(task.id, step.id);
      });
      const text = document.createElement('span');
      text.textContent = 'Step ' + (index + 1) + ': ' + step.text;
      row.append(checkbox, text);
      steps.appendChild(row);
    });
    stepDetails.append(stepSummary, steps);
    card.appendChild(stepDetails);
    if (window.lifeGoals && window.lifeGoals.decoratePlanCard) {
      window.lifeGoals.decoratePlanCard(card, 'cleaning:' + task.id);
    }
    return card;
  }

  function resetDueCycles(setup) {
    let changed = false;
    const now = Date.now();
    setup.tasks.forEach((task) => {
      if (task.nextAt && task.nextAt <= now) {
        task.nextAt = 0;
        task.delegated = false;
        task.completionRewarded = false;
        task.completionRewardSnapshot = null;
        task.progressPercent = 0;
        task.steps.forEach((step) => {
          step.completed = false;
          step.rewarded = false;
          step.rewardSnapshot = null;
        });
        if (typeof releasePayoutScale === 'function') releasePayoutScale(task);
        task.goalCredit = false;
        changed = true;
      }
    });
    if (changed) context.save();
  }

  function renderDashboard() {
    const setup = currentSetup();
    const root = $('#cleaning-dashboard-view');
    const wizard = $('#cleaning-setup-view');
    const list = $('#cleaning-task-list');
    if (!setup || !root || !wizard || !list) return;
    if (!setup.complete) { open(false); return; }
    $('#task-status-controls').classList.remove('hidden');
    resetDueCycles(setup);
    wizard.classList.add('hidden');
    root.classList.remove('hidden');
    if (filterRoomId !== '*' && !setup.rooms.includes(filterRoomId)) filterRoomId = '*';
    renderFilters(setup);
    list.innerHTML = '';
    const completionFilter = $('#taskstatusfilter') ? $('#taskstatusfilter').value : '*';
    const now = Date.now();
    const tasks = setup.tasks.filter((task) => {
      const completed = Number.isFinite(task.nextAt) && task.nextAt > now;
      return (filterRoomId === '*' || task.roomId === filterRoomId) &&
        (filterEnergy === '*' || (typeof taskEnergyTag === 'function' ? taskEnergyTag(task.energy) : String(task.energy)) === filterEnergy) &&
        (completionFilter === '*' || (completionFilter === 'completed') === completed);
    });
    if (!tasks.length) {
      const empty = document.createElement('div');
      empty.className = 'cleaning-empty';
      empty.textContent = setup.tasks.length
        ? 'No cleaning tasks match these filters. Try another status, room or energy level.'
        : 'No cleaning tasks yet. Add one or edit setup to choose a recurring routine.';
      list.appendChild(empty);
      return;
    }
    tasks.sort((a, b) => {
      if (!window.lifeGoals || !window.lifeGoals.comparePlanTasks) return 0;
      const now = Date.now();
      const done = (task) => Number.isFinite(task.nextAt) && task.nextAt > now;
      return window.lifeGoals.comparePlanTasks('cleaning:' + a.id, done(a), 'cleaning:' + b.id, done(b));
    });
    tasks.forEach((task) => list.appendChild(createTaskCard(task)));
    if (window.lifeGoals && window.lifeGoals.refreshEnergySurfaces) window.lifeGoals.refreshEnergySurfaces();
  }

  function render() {
    const setup = currentSetup();
    if (!setup || !setup.complete) { open(false); return; }
    wizardStep = '';
    renderDashboard();
  }

  function refreshIcons() {
    if (wizardStep) renderWizard();
    else if (currentSetup() && currentSetup().complete) renderDashboard();
  }

  function init(options) {
    context = options || null;
    const filterButton = $('#cleaning-filter-toggle');
    const editButton = $('#cleaning-edit-setup');
    const addButton = $('#cleaning-add-task');
    if (filterButton) filterButton.addEventListener('click', () => { filterOpen = !filterOpen; renderDashboard(); });
    if (editButton) editButton.addEventListener('click', () => open(true));
    if (addButton) addButton.addEventListener('click', () => showTaskForm(null));
  }

  window.CLEANING_ROOM_OPTIONS = ROOM_OPTIONS;
  window.CLEANING_TASK_TEMPLATES = TASK_TEMPLATES;
  window.cleaningTasks = {
    roomOptions: ROOM_OPTIONS,
    taskTemplates: TASK_TEMPLATES,
    hasRoom: (id) => roomMap.has(id),
    hasTask: (id) => templateMap.has(id),
    init,
    open,
    render,
    refreshIcons,
  };
})();