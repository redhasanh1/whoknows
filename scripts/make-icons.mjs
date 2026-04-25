// Generate flat 16/48/128 PNG icons with the whoknows lightning glyph.
// No native deps — uses Node's built-in zlib + a hand-rolled PNG encoder.
// We produce a solid violet rounded square with a white lightning bolt.

import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "..", "public", "icons");
mkdirSync(OUT, { recursive: true });

// CRC32 table.
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "binary");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function pngFromRgba(width, height, pixels) {
  // pixels: Uint8Array length width*height*4 (RGBA)
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8); // bit depth
  ihdr.writeUInt8(6, 9); // color type RGBA
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);

  // Add filter byte 0 at the start of every row.
  const stride = width * 4;
  const filtered = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    filtered[y * (stride + 1)] = 0;
    Buffer.from(pixels.buffer, pixels.byteOffset + y * stride, stride).copy(
      filtered,
      y * (stride + 1) + 1,
    );
  }
  const idat = deflateSync(filtered, { level: 9 });
  const iend = Buffer.alloc(0);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", iend),
  ]);
}

// Linear interpolation between two RGB triples.
function lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// Smooth alpha for anti-aliasing edges.
function aa(distance, edge) {
  const t = (edge - distance) / 1.0;
  return Math.max(0, Math.min(1, t));
}

// Determine if (x, y) lies inside a rounded square.
function insideRounded(x, y, w, h, r) {
  const dx = Math.max(r - x, x - (w - 1 - r), 0);
  const dy = Math.max(r - y, y - (h - 1 - r), 0);
  return Math.sqrt(dx * dx + dy * dy);
}

// Lightning bolt polygon as fractions of the icon size.
// Approximates the SVG path: M 0.53,0.17 L 0.31,0.55 L 0.47,0.55 L 0.41,0.83 L 0.72,0.44 L 0.53,0.44 Z
const BOLT = [
  [0.53, 0.17],
  [0.31, 0.55],
  [0.47, 0.55],
  [0.41, 0.83],
  [0.72, 0.44],
  [0.53, 0.44],
];

function pointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0],
      yi = poly[i][1];
    const xj = poly[j][0],
      yj = poly[j][1];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function makeIcon(size) {
  const pixels = new Uint8Array(size * size * 4);
  const radius = Math.round(size * 0.20);
  const top = [167, 139, 250]; // #a78bfa
  const bot = [124, 58, 237]; // #7c3aed

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const d = insideRounded(x, y, size, size, radius);
      const sqAlpha = aa(d, 1.0);
      if (sqAlpha === 0) {
        pixels[idx] = 0;
        pixels[idx + 1] = 0;
        pixels[idx + 2] = 0;
        pixels[idx + 3] = 0;
        continue;
      }

      const t = (x + y) / (2 * size); // diagonal gradient
      const col = lerp(top, bot, t);

      // Bolt mask.
      const px = x / size;
      const py = y / size;
      const inBolt = pointInPolygon(px, py, BOLT);
      const r = inBolt ? 255 : col[0];
      const g = inBolt ? 255 : col[1];
      const b = inBolt ? 255 : col[2];

      pixels[idx] = Math.round(r);
      pixels[idx + 1] = Math.round(g);
      pixels[idx + 2] = Math.round(b);
      pixels[idx + 3] = Math.round(sqAlpha * 255);
    }
  }

  return pngFromRgba(size, size, pixels);
}

for (const size of [16, 48, 128]) {
  const buf = makeIcon(size);
  const dst = path.join(OUT, `icon${size}.png`);
  writeFileSync(dst, buf);
  console.log(`wrote ${dst} (${buf.length} bytes)`);
}
