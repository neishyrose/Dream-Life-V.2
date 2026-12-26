// Builds the published site into dist/.
//
// The game is plain files, so this is almost a straight copy. The one real job is
// size: the art comes to about 260 MB and a published site is capped at 100, so
// every picture that is kept far larger than it is ever drawn at is scaled down
// on the way in, file by file and folder by folder. Every other file is copied
// byte for byte, so the site cannot fail to upload for want of room.
//
// PNG work uses Node's own zlib rather than an npm package, so the build cannot
// fail for want of a dependency.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist');

// Never published: the build's own output and the iOS app project.
const SKIP = new Set(['dist', 'node_modules', '.git', 'MyDreamLife', 'MyDreamLife.xcodeproj']);

// The sheets worth scaling, and the width to scale them to. Each is drawn at a
// fraction of this and never at full size - the keyboard at most about 400 px
// wide, the lit key about 100, a wall about 400 - so these still leave more
// detail than a phone screen can show.
const SCALE = [
  ['assets/Button Icons/Keyboard iphone.png', 1200],
  ['assets/Button Icons/Keyboard iphone numbers.png', 1200],
  ['assets/Button Icons/Keyboard iphone emojis.png', 1200],
  ['assets/Button Icons/Back settings and save buttons.png', 800],
  // The pictures that sit on their own at the top of assets: the pets, the card
  // frame, the room and its icons, and the two stills. Each is drawn inside the
  // console or on a card, never at the size it is kept.
  ['assets/Pets/Golden retriever Dog.png', 700],
  ['assets/Pets/White Maltese Dog.png', 700],
  ['assets/Pets/White Cat.png', 700],
  ['assets/Pets/Brown Cat.png', 700],
  ['assets/Pets/Black Cat.png', 700],
  ['assets/Pets/Black Sausage Dog.png', 700],
  ['assets/Room/Thinner outline.png', 800],
  ['assets/Furni Multi Angles.png', 1000],
  ['assets/Room Icons.png', 700],
  ['assets/Icons 2.png', 700],
  ['assets/Pets icons.png', 700],
  ['assets/Borders/Gold Card Frame.png', 700],
  ['assets/Borders/Silver Card Frame.png', 700],
  ['assets/Borders/Dress Up Frame:border.png', 700],
  ['assets/Check Mark and Cross Mark.png', 700],
  // The slip is drawn at about 420 px across but carries printed text inside its
  // own boxes, so it is kept at its native width.
  ['assets/pastel_paycheck.png', 1258],
  ['assets/Gift box image still.png', 700],
  ['assets/2X multiplier Still image.png', 700],
  ['assets/IMG_0629.png', 1000],
  ['assets/IMG_0691.png', 512],
];

// Whole folders whose art is kept far larger than it is drawn: everything in
// them that is wider than the width given is scaled to it. The console shell is
// drawn at about 500 px across, a room piece at about 200, a jar at about 100,
// a charm or a flower at about 40, so these still leave more detail than a phone
// screen can show. The walls and floors are the bulk of the art: thirty sheets
// at about 2260 px, each drawn into a room never more than about 400 px across.
const FOLDER_SCALE = [
  ['assets/console', 768],
  // The street is four paintings the size of the whole screen plus a lit copy
  // for each shop, so it is brought down to the width a phone shows it at: the
  // map and the rooms inside are the heaviest thing in the published site.
  ['assets/Town Map', 520],
  ['assets/Furniture', 900],
  ['assets/Card Outfits', 700],
  ['assets/Avatars', 760],
  ['assets/Charms', 320],
  ['assets/Flowers', 320],
  ['assets/mood-jars', 450],
  ['assets/star-jar', 450],
  ['assets/streaks', 640],
  ['assets/Hobby Items', 760],
  ['assets/Button Icons', 640],
  ['assets/Walls and Floors', 800],
];

function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) copyTree(source, target);
    else if (entry.isFile()) fs.copyFileSync(source, target);
  }
}

// ---- PNG in and out, with zlib only -----------------------------------------

const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

function readPng(file) {
  const buf = fs.readFileSync(file);
  let pos = 8;
  let width = 0, height = 0, depth = 0, colorType = 0, interlace = 0;
  const idat = [];
  let palette = null, trns = null;
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'PLTE') palette = Buffer.from(data);
    else if (type === 'tRNS') trns = Buffer.from(data);
    else if (type === 'IDAT') idat.push(Buffer.from(data));
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  // Anything that is not a plain 8-bit, non-interlaced image is left alone.
  if (depth !== 8 || interlace !== 0) throw new Error('unsupported depth or interlace');
  const channels = CHANNELS[colorType];
  if (!channels) throw new Error('unsupported colour type');
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const out = Buffer.alloc(height * stride);
  let offset = 0;
  let previous = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[offset++];
    const line = Buffer.from(raw.subarray(offset, offset + stride));
    offset += stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= channels ? line[i - channels] : 0;
      const b = previous[i];
      const c = i >= channels ? previous[i - channels] : 0;
      let v = line[i];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
      }
      line[i] = v & 255;
    }
    line.copy(out, y * stride);
    previous = line;
  }
  return { width, height, colorType, channels, palette, trns, data: out };
}

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'ascii');
  let crc = -1;
  for (let i = 0; i < 4; i++) crc = CRC_TABLE[(crc ^ type.charCodeAt(i)) & 255] ^ (crc >>> 8);
  for (const byte of data) crc = CRC_TABLE[(crc ^ byte) & 255] ^ (crc >>> 8);
  const tail = Buffer.alloc(4);
  tail.writeInt32BE(crc ^ -1, 0);
  return Buffer.concat([head, data, tail]);
}

// Always writes 8-bit RGBA, which every browser and every canvas here takes.
function writeRgbaPng(file, width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  fs.writeFileSync(file, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    // Level 6 rather than 9: a file comes out a few per cent larger and the
    // build runs several times faster, which is what keeps a preview with more
    // than a thousand pictures in it from sitting there and timing out.
    chunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0)),
  ]));
}

function toRgba(image) {
  const { width, height, colorType, channels, palette, trns, data } = image;
  if (colorType === 6) return data;
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0, p = 0; i < width * height; i++, p += channels) {
    const o = i * 4;
    if (colorType === 3) {
      const index = data[p];
      const base = index * 3;
      out[o] = palette ? palette[base] : 0;
      out[o + 1] = palette ? palette[base + 1] : 0;
      out[o + 2] = palette ? palette[base + 2] : 0;
      out[o + 3] = trns && index < trns.length ? trns[index] : 255;
    } else if (colorType === 2) {
      out[o] = data[p];
      out[o + 1] = data[p + 1];
      out[o + 2] = data[p + 2];
      out[o + 3] = 255;
    } else if (colorType === 0) {
      out[o] = data[p];
      out[o + 1] = data[p];
      out[o + 2] = data[p];
      out[o + 3] = 255;
    } else if (colorType === 4) {
      out[o] = data[p];
      out[o + 1] = data[p];
      out[o + 2] = data[p];
      out[o + 3] = data[p + 1];
    }
  }
  return out;
}

// Box filter: each output pixel is the average of the block it covers, which is
// the right filter for shrinking artwork and keeps pixel-art edges clean.
function downscale(file, targetWidth) {
  const image = readPng(file);
  if (image.width <= targetWidth) return 0;
  const source = toRgba(image);
  const scale = targetWidth / image.width;
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const out = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    const y0 = Math.floor(y / scale);
    const y1 = Math.min(image.height, Math.max(y0 + 1, Math.floor((y + 1) / scale)));
    for (let x = 0; x < width; x++) {
      const x0 = Math.floor(x / scale);
      const x1 = Math.min(image.width, Math.max(x0 + 1, Math.floor((x + 1) / scale)));
      let r = 0, g = 0, b = 0, a = 0, count = 0;
      for (let sy = y0; sy < y1; sy++) {
        for (let sx = x0; sx < x1; sx++) {
          const i = (sy * image.width + sx) * 4;
          r += source[i];
          g += source[i + 1];
          b += source[i + 2];
          a += source[i + 3];
          count++;
        }
      }
      const o = (y * width + x) * 4;
      out[o] = Math.round(r / count);
      out[o + 1] = Math.round(g / count);
      out[o + 2] = Math.round(b / count);
      out[o + 3] = Math.round(a / count);
    }
  }

  const before = fs.statSync(file).size;
  writeRgbaPng(file, width, height, out);
  return before - fs.statSync(file).size;
}

// A picture's width, read from its header without inflating it, so a folder of
// hundreds of sheets can be looked over quickly and only the ones worth cutting
// are ever decoded.
function pngWidth(file) {
  const handle = fs.openSync(file, 'r');
  try {
    const head = Buffer.alloc(24);
    fs.readSync(handle, head, 0, 24, 0);
    return head.readUInt32BE(16);
  } finally {
    fs.closeSync(handle);
  }
}

// Under this size a cut picture saves almost nothing and only costs time.
const SCALE_MIN_BYTES = 160 * 1024;

// Every .png under a folder, one at a time, so a whole group of art can be cut
// to a width without listing each file. The scale call is the build's own, which
// keeps the running total and leaves alone anything it cannot re-encode.
function scaleFolder(dir, width, scaleOne) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scaleFolder(file, width, scaleOne);
      continue;
    }
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.png')) continue;
    if (fs.statSync(file).size < SCALE_MIN_BYTES) continue;
    try {
      if (pngWidth(file) <= width * 1.05) continue;
    } catch (error) {
      // A sheet whose header will not read is left as it is.
      continue;
    }
    scaleOne(file, width);
  }
}

function folderSize(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) total += folderSize(file);
    else if (entry.isFile()) total += fs.statSync(file).size;
  }
  return total;
}

function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  copyTree(ROOT, OUT);

  let saved = 0;
  const scaleOne = (file, width) => {
    try {
      const bytes = downscale(file, width);
      saved += bytes;
      console.log('scaled ' + path.relative(OUT, file) + ' to ' + width + 'px, saved ' + Math.round(bytes / 1024) + ' KB');
    } catch (error) {
      // A sheet that will not re-encode is left as it was rather than failing the
      // whole build.
      console.log('left as is: ' + path.relative(OUT, file) + ' (' + error.message + ')');
    }
  };

  for (const [relative, width] of SCALE) {
    const file = path.join(OUT, relative);
    if (!fs.existsSync(file)) {
      console.log('missing: ' + relative);
      continue;
    }
    scaleOne(file, width);
  }

  for (const [folder, width] of FOLDER_SCALE) {
    const dir = path.join(OUT, folder);
    if (!fs.existsSync(dir)) continue;
    scaleFolder(dir, width, scaleOne);
  }

  const size = folderSize(OUT);
  console.log('total saved: ' + (saved / 1048576).toFixed(1) + ' MB');
  console.log('site size: ' + (size / 1048576).toFixed(1) + ' MB');
  if (size > 100 * 1048576) console.log('over the 100 MB a published site may be');
}

main();
