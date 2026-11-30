#!/usr/bin/env node
/* ============================================================
   Add a furniture batch
   ------------------------------------------------------------
   The shop, the room and the mood jars already know how to draw a
   piece once it is a row in furniture-batches.js. This script turns
   a folder of transparent sprites (and the index.csv that came with
   them) into those rows, and copies the pictures into
   assets/Furniture/Level N furni/.

   Filenames are `<set>__<room>_<item>_<view>.png`.
     set   level7, level8, level10_y2k, …
     room  bathroom, bedroom, kitchen, loungeroom, …
     view  front, back, or nothing when the piece has one picture

   Run it from the repo root:

     node tools/add-furniture-batch.js \
       --from /path/to/sprites \
       --index /path/to/index.csv \
       --levels 7,8,9

   --from may be a directory of pngs or a zip. Only the levels you
   name are copied. The pictures are used as they are: this script
   does not resize, crop or recolour them.

   What a row decides
     grid     floor tiles the BASE stands on (not the tall parts)
     draw     how wide that base is drawn, in tile-widths, matched to
              furniture of the same type already in the game. Height
              follows the picture, so a headboard or a mirror can rise
              without stretching the art or growing the footprint.
     wall     wall cells, for a picture, mirror, rail or shelf that
              has no back view (lamps stay on the floor)
     interaction  a mood jar, a skill, the wardrobe, or decor (none)

   A later batch: drop the new zip and csv in, run the command with
   the new level numbers, then look through the printed list. Pieces
   from levels you did not name are kept. If a piece is the wrong
   size, add a line to OVERRIDES below and run it again. Prices past
   the listed levels keep the same step as the last two. Kitchen
   pieces share the Loungeroom key; the game has no separate kitchen
   tab. Names in LEFT_OUT are never added.
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function arg(name, fallback) {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;
  return process.argv[index + 1];
}

const FROM = arg('--from', '');
const INDEX = arg('--index', '');
const LEVELS = String(arg('--levels', '7,8,9'))
  .split(',')
  .map((part) => Number(part.trim()))
  .filter((level) => Number.isInteger(level) && level > 0);

if (!FROM || !LEVELS.length) {
  console.error('Usage: node tools/add-furniture-batch.js --from <dir-or-zip> --index <index.csv> --levels 7,8,9');
  process.exit(1);
}

// Hand corrections. The key is "<room>_<item>" without the view.
// Anything set here replaces the guess for that piece.
const OVERRIDES = {
  bedroom_bunny_bed: { grid: [1, 3], draw: { maxWTw: 1.95, maxHTw: 4.2 }, price: 500 },
  // One pillow, so it takes the single-bed footprint. The price stays a step
  // below the double bed at the same level.
  bedroom_shell_bed: { grid: [1, 3], draw: { maxWTw: 1.95, maxHTw: 4.2 }, price: 580 },
  // A tall oval. Narrower than the usual 2x2 wall cell.
  bathroom_royal_oval_mirror: { wall: [1, 2] },
};
// Drawn, then deliberately held back. Do not add these even if a zip
// still contains them.
const LEFT_OUT = new Set(['kitchen_beaded_curtain']);

const PRICE = (a, b, c) => ({ 7: a, 8: b, 9: c });

function priceFor(table, level) {
  if (table[level]) return table[level];
  const known = Object.keys(table).map(Number).sort((a, b) => a - b);
  const last = known[known.length - 1];
  const prev = known.length > 1 ? known[known.length - 2] : last;
  const step = table[last] - table[prev];
  return table[last] + step * (level - last);
}

// Widths are the on-screen width of the same type already in the game,
// in tile-widths. maxHTw is high when the top of the picture (a
// headboard, a mirror, an arch) should rise instead of shrinking the base.
const TYPES = [
  { test: /floor_lamp$/, kind: 'floorLamp', grid: [1, 1], draw: { maxWTw: 1.22, maxHTw: 1.68 }, icon: '✦', price: PRICE(170, 190, 210),
    interaction: { kind: 'decor' }, desc: (n) => 'A tall ' + n + ' with a warm, even glow.' },
  { test: /(^|_)lamp$/, kind: 'bedsideLamp', grid: [1, 1], draw: { maxWTw: 0.85, maxHTw: 1.35 }, icon: '✦', price: PRICE(140, 160, 180),
    interaction: { kind: 'decor' }, desc: (n) => 'A little ' + n + ' for the bedside.' },
  { test: /nightstand$/, kind: 'nightstand', grid: [1, 1], draw: { maxWTw: 0.92, maxHTw: 1.45 }, icon: '▤', price: PRICE(140, 160, 180),
    interaction: { kind: 'decor' }, desc: (n) => 'A small ' + n + ' to keep beside the bed.' },
  { test: /nightstand_boombox$/, kind: 'boombox', grid: [1, 1], draw: { maxWTw: 0.92, maxHTw: 2.2 }, icon: '▣', price: PRICE(180, 200, 220),
    interaction: { kind: 'mood', label: 'Play a song', need: 'fun' }, desc: (n) => 'A ' + n + ' with a tape ready to play.' },
  { test: /caddy|mirrored_tower$/, kind: 'caddy', grid: [1, 1], draw: { maxWTw: 1.0, maxHTw: 3.4 }, icon: '▤', price: PRICE(220, 250, 280),
    interaction: { kind: 'mood', label: 'Grab a toiletry', need: 'hygiene' }, desc: (n) => 'A ' + n + ' of bottles and folded towels.' },
  { test: /_bed$/, kind: 'bed', grid: [2, 3], draw: { maxWTw: 2.44, maxHTw: 4.2 }, icon: '▰', price: PRICE(500, 540, 580),
    interaction: { kind: 'mood', label: 'Take a nap', need: 'comfort' }, desc: (n) => 'A soft ' + n + ' to curl up in.' },
  { test: /settee$|sofa$|canape$/, kind: 'sofa', grid: [3, 1], draw: { maxWTw: 2.1, maxHTw: 2.6 }, icon: '▰', price: PRICE(400, 440, 480),
    interaction: { kind: 'mood', label: 'Sit a while', need: 'social' }, desc: (n) => 'A long ' + n + ' with room to share.' },
  { test: /daybed$/, kind: 'daybed', grid: [3, 1], draw: { maxWTw: 2.1, maxHTw: 2.6 }, icon: '▰', price: PRICE(400, 440, 480),
    interaction: { kind: 'mood', label: 'Stretch out', need: 'comfort' }, desc: (n) => 'A low ' + n + ' for a long lounge.' },
  { test: /loveseat$/, kind: 'loveseat', grid: [2, 1], draw: { maxWTw: 1.83, maxHTw: 2.4 }, icon: '▰', price: PRICE(340, 370, 400),
    interaction: { kind: 'mood', label: 'Sit a while', need: 'social' }, desc: (n) => 'A cosy ' + n + ' for two.' },
  { test: /armchair$|throne_chair$/, kind: 'armchair', grid: [1, 1], draw: { maxWTw: 1.22, maxHTw: 2.2 }, icon: '▰', price: PRICE(200, 230, 260),
    interaction: { kind: 'mood', label: 'Sit a while', need: 'social' }, desc: (n) => 'A plump ' + n + ' to sink into.' },
  { test: /coffee_table$/, kind: 'coffee', grid: [2, 1], draw: { maxWTw: 1.83, maxHTw: 2.2 }, icon: '▤', price: PRICE(160, 180, 200),
    interaction: { kind: 'mood', label: 'Set down a cup', need: 'social' }, desc: (n) => 'A low ' + n + ' for cups and quiet talks.' },
  { test: /dining_table$|floor_cushion_table$|tea_table$|banquet_table$/, kind: 'dining', grid: [2, 2], draw: { maxWTw: 2.44, maxHTw: 3.2 }, icon: '▤', price: PRICE(240, 270, 300),
    interaction: { kind: 'mood', label: 'Share a meal', need: 'social' }, desc: (n) => 'A ' + n + ' laid for a shared meal.' },
  { test: /tv_console$|tv_cart$/, kind: 'tv', grid: [2, 1], draw: { maxWTw: 1.83, maxHTw: 2.4 }, icon: '▣', price: PRICE(260, 290, 320),
    interaction: { kind: 'mood', label: 'Watch a show', need: 'fun' }, desc: (n) => 'A ' + n + ' for an evening show.' },
  { test: /credenza$|sideboard$/, kind: 'credenza', grid: [3, 1], draw: { maxWTw: 2.35, maxHTw: 4.2 }, icon: '▤', price: PRICE(360, 400, 440),
    interaction: { kind: 'decor' }, desc: (n) => 'A long ' + n + ' with a mirror above it.' },
  { test: /wardrobe$|armoire$/, kind: 'wardrobe', grid: [2, 1], draw: { maxWTw: 1.46, maxHTw: 4.2 }, icon: '▤', price: PRICE(380, 420, 460),
    interaction: { kind: 'dressup' }, desc: (n) => 'A ' + n + ' for the outfits you love.' },
  { test: /commode$/, kind: 'commode', grid: [2, 1], draw: { maxWTw: 1.4, maxHTw: 2.4 }, icon: '▤', price: PRICE(280, 310, 340),
    interaction: { kind: 'dressup' }, desc: (n) => 'A ' + n + ' of little drawers.' },
  { test: /vanity_sink$|vanity_.*sink$|adobe_sink$/, kind: 'vanitySink', grid: [2, 1], draw: { maxWTw: 1.65, maxHTw: 3.2 }, icon: '▤', price: PRICE(260, 290, 320),
    interaction: { kind: 'mood', label: 'Wash up', need: 'hygiene' }, desc: (n) => 'A ' + n + ' for a quick wash.' },
  { test: /vanity$/, kind: 'vanity', grid: [2, 1], draw: { maxWTw: 1.55, maxHTw: 3.6 }, icon: '▣', price: PRICE(320, 350, 380),
    interaction: { kind: 'mood', label: 'Do your makeup', need: 'hygiene' }, desc: (n) => 'A ' + n + ' with a mirror for getting ready.' },
  { test: /bookcase$/, kind: 'bookcase', grid: [2, 1], draw: { maxWTw: 1.46, maxHTw: 4.5 }, icon: '▤', price: PRICE(280, 310, 340),
    interaction: { kind: 'mood', label: 'Read a while', need: 'fun' }, desc: (n) => 'A ' + n + ' of stories and trailing leaves.' },
  { test: /fridge$/, kind: 'fridge', grid: [1, 2], draw: { maxWTw: 1.17, maxHTw: 3.6 }, icon: '▤', price: PRICE(300, 330, 360),
    interaction: { kind: 'mood', label: 'Grab a treat', need: 'fun' }, desc: (n) => 'A ' + n + ' with room for something sweet.' },
  { test: /sink_counter$/, kind: 'counter', grid: [3, 1], draw: { maxWTw: 2.44, maxHTw: 3.2 }, icon: '▤', price: PRICE(280, 310, 340),
    interaction: { kind: 'mood', label: 'Wash up', need: 'hygiene' }, desc: (n) => 'A ' + n + ' for washing up.' },
  { test: /stove$/, kind: 'stove', grid: [1, 1], draw: { maxWTw: 1.22, maxHTw: 2.2 }, icon: '♨', price: PRICE(340, 370, 400),
    interaction: { kind: 'skill', label: 'Cook a meal', skillId: 'cooking', skillName: 'Cooking' },
    desc: (n) => 'A ' + n + ' for cooking up something lovely.' },
  { test: /bathtub|_tub$/, kind: 'tub', grid: [2, 2], draw: { maxWTw: 2.2, maxHTw: 3.2 }, icon: '◉', price: PRICE(500, 540, 580),
    interaction: { kind: 'mood', label: 'Have a soak', need: 'hygiene' }, desc: (n) => 'A ' + n + ' deep enough for a long soak.' },
  { test: /toilet$/, kind: 'toilet', grid: [1, 1], draw: { maxWTw: 1.05, maxHTw: 2.2 }, icon: '▤', price: PRICE(180, 200, 220),
    interaction: { kind: 'mood', label: 'Use the toilet', need: 'hygiene' }, desc: (n) => 'A ' + n + ' for the bathroom.' },
  { test: /vitrine|cabinet$/, kind: 'vitrine', grid: [1, 1], draw: { maxWTw: 1.0, maxHTw: 3.4 }, icon: '▤', price: PRICE(300, 340, 380),
    interaction: { kind: 'mood', label: 'Take a warm towel', need: 'hygiene' }, desc: (n) => 'A glass ' + n + ' of towels and bottles.' },
  { test: /linen_shelf$|coastal_shelf$|alcove_shelf$|striped_shelf$/, kind: 'shelf', grid: [2, 1], draw: { maxWTw: 1.55, maxHTw: 3.4 }, icon: '▤', price: PRICE(200, 220, 240),
    interaction: { kind: 'mood', label: 'Take a warm towel', need: 'hygiene' }, desc: (n) => 'A ' + n + ' of folded towels and little jars.' },
];

// A single picture that is not a lamp hangs on the wall.
function wallType(room, stem) {
  const key = room + '_' + stem;
  if (/herb_shelf$/.test(stem)) {
    return { kind: 'herb', wall: [2, 1], icon: '▤', price: PRICE(160, 180, 200),
      interaction: { kind: 'skill', label: 'Pick some herbs', skillId: 'cooking', skillName: 'Cooking' },
      desc: (n) => 'A ' + n + ' of fresh herbs.' };
  }
  if (/etagere/.test(stem)) {
    return { kind: 'etagere', wall: [2, 2], icon: '▤', price: PRICE(170, 190, 210),
      interaction: { kind: 'mood', label: 'Pick a sweet', need: 'fun' },
      desc: (n) => 'A little ' + n + ' of sweets.' };
  }
  if (/mug_shelf$/.test(stem)) {
    return { kind: 'mug', wall: [2, 1], icon: '▤', price: PRICE(160, 180, 200),
      interaction: { kind: 'mood', label: 'Choose a mug', need: 'comfort' },
      desc: (n) => 'A ' + n + ' of mugs ready for tea.' };
  }
  if (/curtain$/.test(stem)) {
    return { kind: 'wall', wall: [2, 3], icon: '▣', price: PRICE(150, 170, 190),
      interaction: { kind: 'decor' }, desc: (n) => 'A ' + n + ' hung across the wall.' };
  }
  if (/towel_rack$/.test(stem)) {
    return { kind: 'wall', wall: [2, 2], icon: '▤', price: PRICE(150, 170, 190),
      interaction: { kind: 'mood', label: 'Take a warm towel', need: 'hygiene' },
      desc: (n) => 'A ' + n + ' for a warm towel.' };
  }
  if (/tea_shelf$/.test(stem)) {
    return { kind: 'mug', wall: [3, 1], icon: '▤', price: PRICE(160, 180, 200),
      interaction: { kind: 'mood', label: 'Brew tea', need: 'comfort' },
      desc: (n) => 'A ' + n + ' ready for tea.' };
  }
  if (/teapot/.test(stem)) {
    return { kind: 'mug', wall: [2, 1], icon: '▤', price: PRICE(160, 180, 200),
      interaction: { kind: 'mood', label: 'Brew tea', need: 'comfort' },
      desc: (n) => 'A ' + n + ' ready for tea.' };
  }
  if (/macaron/.test(stem)) {
    return { kind: 'etagere', wall: [2, 1], icon: '▤', price: PRICE(170, 190, 210),
      interaction: { kind: 'mood', label: 'Pick a sweet', need: 'fun' },
      desc: (n) => 'A ' + n + ' of little sweets.' };
  }
  if (/patisserie/.test(stem)) {
    return { kind: 'etagere', wall: [2, 2], icon: '▤', price: PRICE(170, 190, 210),
      interaction: { kind: 'mood', label: 'Pick a sweet', need: 'fun' },
      desc: (n) => 'A ' + n + ' of little cakes.' };
  }
  if (/window$|portrait$/.test(stem)) {
    return { kind: 'wall', wall: [2, 2], icon: '▣', price: PRICE(160, 180, 200),
      interaction: { kind: 'decor' }, desc: (n) => 'A ' + n + ' for the wall.' };
  }
  if (/macrame_towel|towel_holder$/.test(stem)) {
    return { kind: 'wall', wall: [1, 2], icon: '▤', price: PRICE(140, 160, 180),
      interaction: { kind: 'mood', label: 'Take a warm towel', need: 'hygiene' },
      desc: (n) => 'A ' + n + ' for a warm towel.' };
  }
  if (/wall_hanging$/.test(stem)) {
    return { kind: 'wall', wall: [1, 2], icon: '▣', price: PRICE(150, 170, 190),
      interaction: { kind: 'decor' }, desc: (n) => 'A ' + n + ' for the wall.' };
  }
  if (/champagne_shelf$/.test(stem)) {
    return { kind: 'wall', wall: [3, 1], icon: '▤', price: PRICE(160, 180, 200),
      interaction: { kind: 'decor' }, desc: (n) => 'A ' + n + ' of glasses and bottles.' };
  }
  if (/towel_ring$/.test(stem)) {
    return { kind: 'wall', wall: [1, 1], icon: '▤', price: PRICE(140, 160, 180),
      interaction: { kind: 'mood', label: 'Take a warm towel', need: 'hygiene' },
      desc: (n) => 'A ' + n + ' for a warm towel.' };
  }
  if (/towel|peg_rail|_bar$/.test(stem)) {
    return { kind: 'wall', wall: [2, 1], icon: '▤', price: PRICE(150, 170, 190),
      interaction: { kind: 'mood', label: 'Take a warm towel', need: 'hygiene' },
      desc: (n) => 'A ' + n + ' for a warm towel.' };
  }
  if (/tapestry|painting/.test(stem)) {
    return { kind: 'wall', wall: [2, 2], icon: '▣', price: PRICE(160, 180, 200),
      interaction: { kind: 'decor' }, desc: (n) => 'A ' + n + ' for the wall.' };
  }
  if (/driftwood_shelf$/.test(stem)) {
    return { kind: 'wall', wall: [2, 1], icon: '▤', price: PRICE(150, 170, 190),
      interaction: { kind: 'decor' }, desc: (n) => 'A ' + n + ' for the wall.' };
  }
  if (/mirror|frame|wreath|shadowbox/.test(stem)) {
    return { kind: 'wall', wall: wallCells(key), icon: '▣', price: PRICE(150, 170, 190),
      interaction: { kind: 'decor' }, desc: (n) => 'A ' + n + ' for the wall.' };
  }
  return { kind: 'wall', wall: [2, 2], icon: '▣', price: PRICE(150, 170, 190),
    interaction: { kind: 'decor' }, desc: (n) => 'A ' + n + ' for the wall.' };
}

// Filled from index.csv once the pictures are known: stem key -> {w, h}.
const BBOX = new Map();

function wallCells(key) {
  const box = BBOX.get(key);
  if (!box) return [2, 2];
  const aspect = box.w / box.h;
  if (aspect <= 0.62) return [1, 2];
  if (aspect >= 1.2) return [3, 1];
  if (Math.max(box.w, box.h) < 130) return [1, 1];
  return [2, 2];
}

function titleName(stem) {
  const special = { tv: 'TV', crt: 'CRT', belljar: 'Bell Jar' };
  return stem.split('_').filter(Boolean).map((word) => {
    if (special[word]) return special[word];
    return word.charAt(0).toUpperCase() + word.slice(1);
  }).join(' ');
}

function parseIndex(file) {
  if (!file || !fs.existsSync(file)) return;
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const [header, ...lines] = text.split(/\r?\n/).filter((line) => line.trim());
  const cols = header.split(',');
  const at = (name) => cols.indexOf(name);
  lines.forEach((line) => {
    const cell = line.split(',');
    const set = cell[at('set')] || '';
    const filename = cell[at('filename')] || '';
    const levelMatch = String(set).match(/\d+/);
    const level = levelMatch ? Number(levelMatch[0]) : 0;
    if (!LEVELS.includes(level)) return;
    const stem = filename.replace(/\.png$/i, '').replace(/_(front|back)$/, '');
    BBOX.set(stem, {
      w: Number(cell[at('bbox_w')]) || 0,
      h: Number(cell[at('bbox_h')]) || 0,
    });
  });
}

function collectSprites(source) {
  let dir = source;
  let temp = '';
  if (source.toLowerCase().endsWith('.zip')) {
    temp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'furn-batch-'));
    execFileSync('unzip', ['-qo', source, '-d', temp], { stdio: 'inherit' });
    dir = temp;
  }
  const files = [];
  const walk = (folder) => {
    fs.readdirSync(folder, { withFileTypes: true }).forEach((entry) => {
      const full = path.join(folder, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.toLowerCase().endsWith('.png')) files.push(full);
    });
  };
  walk(dir);
  return files;
}

function groupSprites(files) {
  const groups = new Map();
  files.forEach((file) => {
    const base = path.basename(file);
    const split = base.match(/^(level\d+(?:_[a-z0-9]+)?)__(.+)\.png$/i);
    if (!split) {
      console.warn('Skipping unexpected name: ' + base);
      return;
    }
    const level = Number(split[1].match(/\d+/)[0]);
    if (!LEVELS.includes(level)) return;
    let body = split[2];
    let view = 'single';
    if (body.endsWith('_front')) { view = 'front'; body = body.slice(0, -6); }
    else if (body.endsWith('_back')) { view = 'back'; body = body.slice(0, -5); }
    if (LEFT_OUT.has(body)) {
      console.log('Left out, as intended: ' + base);
      return;
    }
    const roomSplit = body.match(/^(bathroom|bedroom|kitchen|loungeroom)_(.+)$/);
    if (!roomSplit) {
      console.warn('Skipping, no room in name: ' + base);
      return;
    }
    const key = level + ':' + body;
    if (!groups.has(key)) {
      groups.set(key, {
        level, set: split[1], room: roomSplit[1], stem: roomSplit[2], body, views: {}, files: {},
      });
    }
    const group = groups.get(key);
    group.views[view] = file;
    group.files[view] = base.replace(/\.png$/i, '');
  });
  return [...groups.values()].sort((a, b) => a.level - b.level || a.body.localeCompare(b.body));
}

function classify(group) {
  const full = group.room + '_' + group.stem;
  const hasBack = !!(group.views.front && group.views.back);
  let spec = null;
  if (/wall_phone$/.test(group.stem)) {
    spec = {
      kind: 'phone', wall: [1, 2], icon: '▣', price: PRICE(160, 180, 200),
      interaction: { kind: 'mood', label: 'Make a call', need: 'social' },
      desc: (n) => 'A ' + n + ' for a quick call.',
    };
  } else if (/lamp$|floor_lantern$/.test(group.stem)) {
    const floorLamp = group.room === 'loungeroom' || /floor_lamp$|lava_lamp$|floor_lantern$/.test(group.stem);
    spec = TYPES.find((type) => type.kind === (floorLamp ? 'floorLamp' : 'bedsideLamp'));
  } else if (group.room === 'bathroom' && /vanity_.*sink$|adobe_sink$|rococo_sink$|deco_sink$/.test(group.stem)) {
    spec = TYPES.find((type) => type.kind === 'vanitySink');
  } else if (group.room === 'bathroom' && /_sink$/.test(group.stem)) {
    spec = {
      kind: 'sink', grid: [1, 1], draw: { maxWTw: 1.15, maxHTw: 2.1 }, icon: '▤',
      price: PRICE(220, 240, 260),
      interaction: { kind: 'mood', label: 'Wash up', need: 'hygiene' },
      desc: (n) => 'A ' + n + ' for a quick wash.',
    };
  } else if (group.room === 'kitchen' && /_sink$/.test(group.stem)) {
    spec = {
      kind: 'counter', grid: [3, 1], draw: { maxWTw: 2.44, maxHTw: 3.2 }, icon: '▤',
      price: PRICE(280, 310, 340),
      interaction: { kind: 'mood', label: 'Wash up', need: 'hygiene' },
      desc: (n) => 'A ' + n + ' for washing up.',
    };
  } else if (/striped_shelf$/.test(group.stem)) {
    spec = TYPES.find((type) => type.kind === 'shelf');
    spec = Object.assign({}, spec, { grid: [1, 1], draw: { maxWTw: 1.15, maxHTw: 2.1 } });
  } else {
    spec = TYPES.find((type) => type.test.test(group.stem));
  }
  // A single picture with no floor type hangs on the wall. A known floor
  // piece that arrived with only one view stays on the floor.
  if (!spec && !hasBack) spec = wallType(group.room, group.stem);
  if (!spec) throw new Error('No type for ' + full);
  const override = OVERRIDES[full] || {};
  const name = titleName(group.stem);
  const price = override.price || priceFor(spec.price, group.level);
  if (!price) throw new Error('No price for level ' + group.level + ' ' + full);
  return {
    id: 'angle-l' + group.level + '-' + full.replace(/_/g, '-'),
    name,
    level: group.level,
    room: group.room,
    icon: spec.icon,
    price,
    file: group.forceSingle ? group.files.single : group.set + '__' + full,
    back: hasBack && !group.forceSingle,
    grid: override.grid || spec.grid || null,
    wall: override.wall || spec.wall || null,
    draw: override.draw || spec.draw || null,
    interaction: spec.interaction,
    desc: spec.desc(name.toLowerCase().replace(/\bcrt\b/g, 'CRT').replace(/\btv\b/g, 'TV')),
    kind: spec.kind,
  };
}

function copySprites(groups) {
  groups.forEach((group) => {
    const folder = path.join(ROOT, 'assets', 'Furniture', 'Level ' + group.level + ' furni');
    fs.mkdirSync(folder, { recursive: true });
    Object.values(group.views).forEach((file) => {
      const dest = path.join(folder, path.basename(file));
      fs.copyFileSync(file, dest);
    });
  });
}

function writeCatalog(items) {
  const out = path.join(ROOT, 'furniture-batches.js');
  const header = `/* ============================================================
   furniture-batches.js — levelled furniture added in batches
   Generated by tools/add-furniture-batch.js. To add the next
   batch, run that script; do not hand-edit this list.
   Each row is one shop piece. Its pictures are registered below
   and drawn as they were painted (no rescale, no colour key).
   ============================================================ */
'use strict';

const FURNITURE_BATCHES = `;
  const footer = `;

// One picture per view. A piece with no back uses its only picture
// for both turns. leavePixels keeps the painted pixels as they are.
FURNITURE_BATCHES.forEach((item) => {
  const folder = 'assets/Furniture/Level ' + item.level + ' furni/';
  const sides = item.back
    ? { front: item.file + '_front', back: item.file + '_back' }
    : { single: item.file };
  Object.keys(sides).forEach((side) => {
    const cropId = side === 'single' ? item.id : item.id + '-' + side;
    if (typeof ASSET_FILES === 'undefined' || ASSET_FILES[cropId]) return;
    ASSET_FILES[cropId] = folder + sides[side] + '.png';
    ASSET_CROPS[cropId] = {
      img: cropId, x: 0, y: 0, w: 1, h: 1,
      leavePixels: true, preserveBounds: true, preserveComponents: true,
    };
  });
});
`;
  const body = JSON.stringify(items.map((item) => {
    const row = {
      id: item.id, name: item.name, level: item.level, room: item.room,
      icon: item.icon, price: item.price, file: item.file, back: item.back,
      desc: item.desc, interaction: item.interaction,
    };
    if (item.grid) row.grid = item.grid;
    if (item.wall) row.wall = item.wall;
    if (item.draw) row.draw = item.draw;
    return row;
  }), null, 2);
  fs.writeFileSync(out, header + body + footer);
}

function keptRows(levels) {
  const file = path.join(ROOT, 'furniture-batches.js');
  if (!fs.existsSync(file)) return [];
  const text = fs.readFileSync(file, 'utf8');
  const marker = 'const FURNITURE_BATCHES = ';
  const start = text.indexOf(marker);
  const end = text.indexOf(';\n\n// One picture');
  if (start < 0 || end < 0) return [];
  const rows = JSON.parse(text.slice(start + marker.length, end));
  const drop = new Set(levels);
  return rows.filter((row) => !drop.has(row.level));
}

function main() {
  parseIndex(INDEX);
  const files = collectSprites(path.resolve(FROM));
  const groups = groupSprites(files);
  if (!groups.length) {
    console.error('No level ' + LEVELS.join(', ') + ' sprites found in ' + FROM);
    process.exit(1);
  }
  groups.forEach((group) => {
    const views = Object.keys(group.views);
    const hasFront = views.includes('front');
    const hasBack = views.includes('back');
    if (hasFront === hasBack) return;
    const only = hasFront ? 'front' : 'back';
    console.log(group.body + ' has only a ' + only + ' view; that picture is used for both turns');
    group.views.single = group.views[only];
    group.files.single = group.files[only];
    delete group.views[only];
    delete group.files[only];
    group.forceSingle = true;
  });
  const kept = keptRows(LEVELS);
  const items = kept.concat(groups.map(classify))
    .sort((a, b) => a.level - b.level || String(a.id).localeCompare(String(b.id)));
  copySprites(groups);
  writeCatalog(items);
  if (kept.length) console.log('Kept ' + kept.length + ' pieces from other levels');
  const byLevel = {};
  items.forEach((item) => {
    byLevel[item.level] = byLevel[item.level] || { items: 0, sprites: 0, floor: 0, wall: 0, decor: 0 };
    const bucket = byLevel[item.level];
    bucket.items += 1;
    bucket.sprites += item.back ? 2 : 1;
    if (item.wall) bucket.wall += 1;
    else bucket.floor += 1;
    if (item.interaction && item.interaction.kind === 'decor') bucket.decor += 1;
  });
  console.log('Wrote furniture-batches.js');
  Object.keys(byLevel).sort().forEach((level) => {
    const bucket = byLevel[level];
    console.log('Level ' + level + ': ' + bucket.items + ' items, ' + bucket.sprites +
      ' sprites (' + bucket.floor + ' floor, ' + bucket.wall + ' wall, ' + bucket.decor + ' decor)');
  });
  items.forEach((item) => {
    const where = item.wall ? 'wall ' + item.wall.join('x') : 'floor ' + item.grid.join('x');
    const use = item.interaction.kind === 'decor' ? 'decor' :
      item.interaction.kind === 'dressup' ? 'dressup' :
      item.interaction.kind === 'skill' ? item.interaction.skillId :
      item.interaction.need;
    console.log('  L' + item.level + ' ' + item.name + ' [' + item.room + '] ' + where + ' ' + use + ' ' + item.price);
  });
}

main();
