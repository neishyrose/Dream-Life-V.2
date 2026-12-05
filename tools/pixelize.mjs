#!/usr/bin/env node
/* ---------- pixelize a sprite sheet for the console's screens ----------
   One pass over a PNG: it is nearest-neighbour scaled down to its exact
   virtual grid size, its edges are cut to a single bit of alpha (a pixel is
   either there or it is not), and its colours are matched to the one shared
   palette the game's UI is drawn in. The art then sits on the same grid as
   the screens' borders, bars and letters instead of being a photograph of a
   different size.

   Usage:
     node tools/pixelize.mjs <in.png> <out.png> [--width 180] [--scale 2]
                             [--keep-alpha]

   --width W     scale down to W virtual pixels across (proportional height)
   --scale N     or divide both sides by N, rounded down
   (neither)     the picture is only cleaned: alpha and palette
   --keep-alpha  keep the soft alpha instead of cutting it to one bit

   PNG only, with no packages: it decodes and encodes with node's own zlib. */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { inflateSync, deflateSync } from 'node:zlib';

// The one palette every sprite is matched into: the screens' pastels, their
// inks, and the deep outlines. Twenty-four colours, shared with the UI.
const PALETTE = [
  [0x1c, 0x2d, 0x3a], [0x2b, 0x1b, 0x3d], [0x24, 0x1f, 0x1c], [0x47, 0x2f, 0x1f],
  [0x3d, 0x1e, 0x28], [0x6e, 0x65, 0x60], [0x72, 0x55, 0x8f], [0x4a, 0x7f, 0x9d],
  [0x58, 0x9e, 0x75], [0x9f, 0x62, 0x74], [0xb4, 0x9c, 0xca], [0x88, 0xbe, 0xd9],
  [0x9e, 0xd3, 0xb2], [0xb9, 0x8b, 0x68], [0xc0, 0xb7, 0xb1], [0xe2, 0xa3, 0xb3],
  [0xe2, 0xd4, 0xf0], [0xcb, 0xea, 0xf8], [0xd2, 0xf2, 0xdb], [0xf9, 0xd1, 0xd6],
  [0xdf, 0xec, 0xfa], [0xf5, 0xef, 0xeb], [0xfd, 0xf1, 0xd6], [0xff, 0xff, 0xff],
];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function decodePng(buffer) {
  const signature = '89504e470d0a1a0a';
  if (buffer.subarray(0, 8).toString('hex') !== signature) throw new Error('not a PNG');
  let offset = 8;
  let width = 0;
  let height = 0;
  let depth = 8;
  let colorType = 6;
  let interlace = 0;
  const parts = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'IDAT') {
      parts.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }
  if (depth !== 8) throw new Error('only 8-bit PNGs: ' + depth + '-bit found');
  if (colorType !== 2 && colorType !== 6) throw new Error('only RGB or RGBA PNGs');
  if (interlace) throw new Error('interlaced PNGs are not cut yet');
  const channels = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(parts));
  const stride = width * channels;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const line = new Uint8Array(stride);
  let previous = new Uint8Array(stride);
  let position = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[position];
    position += 1;
    for (let i = 0; i < stride; i += 1) line[i] = raw[position + i];
    position += stride;
    for (let i = 0; i < stride; i += 1) {
      const a = i >= channels ? line[i - channels] : 0;
      const b = previous[i];
      const c = i >= channels ? previous[i - channels] : 0;
      if (filter === 1) line[i] = (line[i] + a) & 0xff;
      else if (filter === 2) line[i] = (line[i] + b) & 0xff;
      else if (filter === 3) line[i] = (line[i] + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        line[i] = (line[i] + predictor) & 0xff;
      }
    }
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      const source = x * channels;
      pixels[at] = line[source];
      pixels[at + 1] = line[source + 1];
      pixels[at + 2] = line[source + 2];
      pixels[at + 3] = channels === 4 ? line[source + 3] : 255;
    }
    previous = line.slice();
  }
  return { width, height, pixels };
}

function encodePng(width, height, pixels) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;   // no filter: the art is already flat
    for (let x = 0; x < width; x += 1) {
      const from = (y * width + x) * 4;
      const to = y * (stride + 1) + 1 + x * 4;
      raw[to] = pixels[from];
      raw[to + 1] = pixels[from + 1];
      raw[to + 2] = pixels[from + 2];
      raw[to + 3] = pixels[from + 3];
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;    // eight bits a channel
  header[9] = 6;    // RGBA
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function nearestPalette(r, g, b) {
  let best = 0;
  let bestDistance = Infinity;
  for (let index = 0; index < PALETTE.length; index += 1) {
    const [pr, pg, pb] = PALETTE[index];
    const distance = (r - pr) * (r - pr) + (g - pg) * (g - pg) + (b - pb) * (b - pb);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  }
  return PALETTE[best];
}

function pixelize(image, options) {
  const { width, height, pixels } = image;
  let outWidth = width;
  let outHeight = height;
  if (options.width) {
    outWidth = Math.max(1, Math.round(options.width));
    outHeight = Math.max(1, Math.round((height * outWidth) / width));
  } else if (options.scale > 1) {
    outWidth = Math.max(1, Math.floor(width / options.scale));
    outHeight = Math.max(1, Math.floor(height / options.scale));
  }
  const out = new Uint8ClampedArray(outWidth * outHeight * 4);
  for (let y = 0; y < outHeight; y += 1) {
    const sourceY = Math.min(height - 1, Math.floor(((y + 0.5) * height) / outHeight));
    for (let x = 0; x < outWidth; x += 1) {
      const sourceX = Math.min(width - 1, Math.floor(((x + 0.5) * width) / outWidth));
      const from = (sourceY * width + sourceX) * 4;
      const to = (y * outWidth + x) * 4;
      const alpha = pixels[from + 3];
      const solid = options.keepAlpha ? alpha >= 8 : alpha >= 128;
      if (!solid) {
        // Cut away: one bit of alpha, so an edge pixel is either a whole
        // pixel or it is not there at all.
        out[to] = 0;
        out[to + 1] = 0;
        out[to + 2] = 0;
        out[to + 3] = 0;
        continue;
      }
      const [r, g, b] = nearestPalette(pixels[from], pixels[from + 1], pixels[from + 2]);
      out[to] = r;
      out[to + 1] = g;
      out[to + 2] = b;
      out[to + 3] = options.keepAlpha ? Math.max(8, alpha) : 255;
    }
  }
  return { width: outWidth, height: outHeight, pixels: out };
}

function main(argv) {
  const positional = [];
  const options = { width: 0, scale: 0, keepAlpha: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--width') options.width = Number(argv[++index]) || 0;
    else if (arg === '--scale') options.scale = Number(argv[++index]) || 0;
    else if (arg === '--keep-alpha') options.keepAlpha = true;
    else if (arg.startsWith('--')) throw new Error('unknown option ' + arg);
    else positional.push(arg);
  }
  if (positional.length !== 2) {
    console.error('usage: node tools/pixelize.mjs <in.png> <out.png> '
      + '[--width 180] [--scale 2] [--keep-alpha]');
    process.exit(1);
  }
  const image = decodePng(readFileSync(positional[0]));
  const result = pixelize(image, options);
  mkdirSync(dirname(positional[1]), { recursive: true });
  writeFileSync(positional[1], encodePng(result.width, result.height, result.pixels));
  console.log(positional[0] + ' ' + image.width + 'x' + image.height
    + ' → ' + positional[1] + ' ' + result.width + 'x' + result.height
    + ' (' + PALETTE.length + ' colours, 1-bit alpha)');
}

main(process.argv.slice(2));
