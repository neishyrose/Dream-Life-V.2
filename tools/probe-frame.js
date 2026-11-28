// Throwaway probe: does a frame sheet already carry transparency, and how big is
// its outer margin, so the crop settings can be checked rather than guessed.
const fs = require('fs');
const zlib = require('zlib');

function decode(file) {
  const buf = fs.readFileSync(file);
  let pos = 8;
  let width = 0, height = 0, depth = 0, colour = 0;
  const chunks = [];
  while (pos + 8 <= buf.length) {
    const length = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.slice(pos + 8, pos + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      colour = data[9];
    } else if (type === 'IDAT') chunks.push(data);
    else if (type === 'IEND') break;
    pos += 12 + length;
  }
  const channels = colour === 6 ? 4 : colour === 2 ? 3 : 0;
  if (depth !== 8 || !channels) throw new Error('unsupported');
  const raw = zlib.inflateSync(Buffer.concat(chunks));
  const stride = width * channels;
  const out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const line = raw.slice(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    const current = out.slice(y * stride, (y + 1) * stride);
    const prior = y ? out.slice((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let i = 0; i < stride; i += 1) {
      const a = i >= channels ? current[i - channels] : 0;
      const b = prior[i];
      const c = i >= channels ? prior[i - channels] : 0;
      let value = line[i];
      if (filter === 1) value += a;
      else if (filter === 2) value += b;
      else if (filter === 3) value += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      current[i] = value & 0xff;
    }
  }
  return { width, height, channels, out };
}

for (const file of process.argv.slice(2)) {
  const img = decode(file);
  const alpha = (x, y) => {
    const i = (y * img.width + x) * img.channels;
    return img.channels === 4 ? img.out[i + 3] : 255;
  };
  let clear = 0;
  for (let i = 3; i < img.out.length; i += img.channels) if (img.out[i] <= 8) clear += 1;
  // the hollow middle: is it see-through, or is it painted over?
  console.log(file.split('/').pop(), img.width + 'x' + img.height,
    'corners', alpha(0, 0), alpha(img.width - 1, 0), alpha(0, img.height - 1),
    'centre', alpha(img.width >> 1, img.height >> 1),
    'clear %', (clear / (img.width * img.height) * 100).toFixed(1));
}
