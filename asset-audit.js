// Temporary audit: lists which source images are trimmed / despilled at load time.
const fs = require('fs');
const vm = require('vm');

const source = fs.readFileSync('data.js', 'utf8');
const sandbox = { console, setTimeout, clearTimeout, Math, Object, Array, JSON, Number, String, Set, Map, Int32Array, Uint8Array, Float32Array };
sandbox.window = sandbox;
sandbox.document = {
  createElement: () => ({
    width: 0, height: 0,
    getContext: () => ({
      drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray(4) }),
      putImageData() {}, clearRect() {}, fillRect() {}, save() {}, restore() {},
      translate() {}, scale() {}, beginPath() {}, rect() {}, clip() {},
    }),
  }),
};
sandbox.Image = function Image() {};
sandbox.Uint8ClampedArray = Uint8ClampedArray;
vm.createContext(sandbox);
vm.runInContext(source, sandbox, { filename: 'data.js' });
vm.runInContext('this.__files = ASSET_FILES; this.__crops = ASSET_CROPS;', sandbox);

const ASSET_FILES = sandbox.__files;
const ASSET_CROPS = sandbox.__crops;
if (!ASSET_FILES || !ASSET_CROPS) throw new Error('globals not found');

function ops(crop) {
  const keyed = [];
  const despilled = [];
  const trimmed = [];
  const other = [];
  if (!crop.skipBackgroundRemoval) keyed.push('border flood-fill');
  if (crop.enclosedKey) keyed.push('enclosed green key');
  if (crop.removeEnclosedBg) keyed.push('enclosed background key');
  if (crop.removeGreen) keyed.push('green key');
  if (crop.despillGreen) despilled.push('despill green');
  if (crop.removeMagenta) keyed.push('magenta key');
  if (crop.despillMagenta) despilled.push('despill magenta');
  if (crop.removeStrongMagenta) keyed.push('strong magenta key');
  if (crop.autoChromaKey) keyed.push('auto chroma key');
  if (crop.screenFloodKey) keyed.push('screen flood key');
  if (crop.removeNeonGreen !== false && !crop.skipNeonScreenKey) keyed.push('neon green key');
  if (crop.removeNeonMagenta !== false && !crop.skipNeonScreenKey) keyed.push('neon magenta key');
  if (crop.edgeGreenCleanup) despilled.push('edge green cleanup');
  if (crop.edgeMagentaCleanup) despilled.push('edge magenta cleanup');
  if (crop.darkShadowMask) keyed.push('dark shadow mask');
  if (!crop.preserveComponents) trimmed.push('drop stray pieces');
  if (crop.largestComponentOnly) trimmed.push('largest piece only');
  if (crop.componentAnchor) trimmed.push('anchor piece only');
  if (crop.trimToMainBounds) trimmed.push('trim to main bounds');
  if (crop.repairHairGaps) other.push('hair gap repair');
  if (crop.fadeRight) other.push('right fade');
  if (crop.xKeep) other.push('side crop');
  if (crop.flip) other.push('mirror');
  if (crop.frameHeight) other.push('framed to ' + crop.frameHeight + 'px');
  if (crop.avatarFrame) other.push('avatar frame');
  if (crop.edgeLine) other.push('painted edge line');
  if (crop.maxSide) other.push('downscale to ' + crop.maxSide + 'px');
  if (!crop.preserveBounds) trimmed.push('trim to sprite bounds');
  return { keyed, despilled, trimmed, other };
}

const byFile = new Map();
Object.entries(ASSET_CROPS).forEach(([id, crop]) => {
  const file = ASSET_FILES[crop.img];
  if (!file) return;
  if (!byFile.has(file)) byFile.set(file, []);
  byFile.get(file).push({ id, img: crop.img, ops: ops(crop) });
});

const rows = [...byFile.entries()].map(([file, crops]) => ({ file, crops }));
rows.sort((a, b) => a.file.localeCompare(b.file));

const counts = { sprites: 0, despilled: 0, trimmed: 0, keyed: 0 };
rows.forEach((row) => row.crops.forEach((c) => {
  counts.sprites++;
  if (c.ops.despilled.length) counts.despilled++;
  if (c.ops.trimmed.length) counts.trimmed++;
  if (c.ops.keyed.length) counts.keyed++;
}));

const md = [];
md.push('# Sprites the game cuts, keys, despills and trims at load time');
md.push('');
md.push('Generated from `data.js` (`ASSET_FILES` + `ASSET_CROPS`) and the `processRegion()` pipeline.');
md.push('');
md.push('- Source images: **' + rows.length + '**');
md.push('- Sprites cut from them: **' + counts.sprites + '**');
md.push('- Sprites with colour keying (pixels erased): **' + counts.keyed + '**');
md.push('- Sprites that are despilled (colour altered): **' + counts.despilled + '**');
md.push('- Sprites that are trimmed (canvas cut): **' + counts.trimmed + '**');
md.push('');
md.push('## Per source image');
md.push('');
const despillRows = rows.filter((row) => row.crops.some((c) => c.ops.despilled.length));
const trimRows = rows.filter((row) => row.crops.some((c) => c.ops.trimmed.length));

md.push('## 1. Images whose sprites are despilled (colour altered)');
md.push('');
md.push('These are the ones where the pipeline rewrites pixel colours, not just alpha: the green cast on an anti-aliased edge is pulled back to the sprite\'s own colour. ' + despillRows.length + ' images.');
md.push('');
despillRows.forEach((row) => {
  const ids = row.crops.filter((c) => c.ops.despilled.length);
  md.push('- `' + row.file + '` — ' + ids.map((c) => c.id).join(', '));
});
md.push('');
md.push('## 2. Images whose sprites are trimmed (canvas cut)');
md.push('');
md.push('The sprite is cut down to its content box, or to its largest connected piece. ' + trimRows.length + ' images.');
md.push('');
trimRows.forEach((row) => {
  const ids = row.crops.filter((c) => c.ops.trimmed.length);
  md.push('- `' + row.file + '` — ' + ids.map((c) => c.id).join(', '));
});
md.push('');
md.push('## 3. Every source image, sprite by sprite');
md.push('');
rows.forEach((row) => {
  const despill = row.crops.filter((c) => c.ops.despilled.length).length;
  const trim = row.crops.filter((c) => c.ops.trimmed.length).length;
  const key = row.crops.filter((c) => c.ops.keyed.length).length;
  md.push('### ' + row.file);
  md.push('');
  md.push('`' + row.crops.length + '` sprite(s) · keyed ' + key + ' · despilled ' + despill + ' · trimmed ' + trim);
  md.push('');
  row.crops.forEach((c) => {
    const parts = [];
    if (c.ops.keyed.length) parts.push('key: ' + c.ops.keyed.join(', '));
    if (c.ops.despilled.length) parts.push('despill: ' + c.ops.despilled.join(', '));
    if (c.ops.trimmed.length) parts.push('trim: ' + c.ops.trimmed.join(', '));
    if (c.ops.other.length) parts.push('also: ' + c.ops.other.join(', '));
    md.push('- **' + c.id + '** (`' + c.img + '`) — ' + parts.join(' · '));
  });
  md.push('');
});

fs.writeFileSync('/scratchpad/Asset processing list.md', md.join('\n'));
fs.writeFileSync('audit-out.md', md.join('\n'));
console.log(md.slice(0, 12).join('\n'));
console.log('despill images: ' + despillRows.length + ', trim images: ' + trimRows.length);
