// Build then zip dist/ into whoknows.zip — exactly what Chrome Web Store wants.
// Pure Node, no external zip CLI required.

import { execSync } from "node:child_process";
import { createWriteStream, existsSync, readFileSync, statSync, readdirSync, lstatSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Deflate } from "node:zlib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

console.log("→ npm run build");
execSync("npm run build", { cwd: ROOT, stdio: "inherit" });

const DIST = path.resolve(ROOT, "dist");
if (!existsSync(DIST)) {
  console.error(`dist/ missing at ${DIST}`);
  process.exit(1);
}

const out = path.resolve(ROOT, "whoknows.zip");
console.log(`→ zipping → ${out}`);

// Hand-roll a ZIP file — node has no built-in zip and we don't want to add a dep.
// PKZIP spec; "stored" entries (no compression) are simplest and fast for tiny payloads.
import { deflateRawSync } from "node:zlib";

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function dosTime(d = new Date()) {
  return ((d.getHours() & 0x1f) << 11) | ((d.getMinutes() & 0x3f) << 5) | ((d.getSeconds() / 2) & 0x1f);
}
function dosDate(d = new Date()) {
  return (((d.getFullYear() - 1980) & 0x7f) << 9) | (((d.getMonth() + 1) & 0xf) << 5) | (d.getDate() & 0x1f);
}

function walk(dir, base = "") {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    const st = lstatSync(full);
    if (st.isDirectory()) out.push(...walk(full, rel));
    else if (st.isFile()) out.push({ full, rel });
  }
  return out;
}

const files = walk(DIST);
const localChunks = [];
const central = [];
let offset = 0;

for (const { full, rel } of files) {
  const data = readFileSync(full);
  const compressed = deflateRawSync(data);
  const crc = crc32(data);
  const time = dosTime();
  const date = dosDate();
  const nameBuf = Buffer.from(rel, "utf8");

  // Local file header
  const lfh = Buffer.alloc(30);
  lfh.writeUInt32LE(0x04034b50, 0);      // signature
  lfh.writeUInt16LE(20, 4);               // version needed
  lfh.writeUInt16LE(0, 6);                // flags
  lfh.writeUInt16LE(8, 8);                // method = deflate
  lfh.writeUInt16LE(time, 10);
  lfh.writeUInt16LE(date, 12);
  lfh.writeUInt32LE(crc, 14);
  lfh.writeUInt32LE(compressed.length, 18);
  lfh.writeUInt32LE(data.length, 22);
  lfh.writeUInt16LE(nameBuf.length, 26);
  lfh.writeUInt16LE(0, 28);               // extra field length

  localChunks.push(lfh, nameBuf, compressed);

  // Central directory header
  const cdh = Buffer.alloc(46);
  cdh.writeUInt32LE(0x02014b50, 0);
  cdh.writeUInt16LE(20, 4);               // version made by
  cdh.writeUInt16LE(20, 6);               // version needed
  cdh.writeUInt16LE(0, 8);                // flags
  cdh.writeUInt16LE(8, 10);               // method
  cdh.writeUInt16LE(time, 12);
  cdh.writeUInt16LE(date, 14);
  cdh.writeUInt32LE(crc, 16);
  cdh.writeUInt32LE(compressed.length, 20);
  cdh.writeUInt32LE(data.length, 24);
  cdh.writeUInt16LE(nameBuf.length, 28);
  cdh.writeUInt16LE(0, 30);               // extra
  cdh.writeUInt16LE(0, 32);               // comment len
  cdh.writeUInt16LE(0, 34);               // disk number
  cdh.writeUInt16LE(0, 36);               // internal attrs
  cdh.writeUInt32LE(0, 38);               // external attrs
  cdh.writeUInt32LE(offset, 42);          // local header offset

  central.push(cdh, nameBuf);

  offset += lfh.length + nameBuf.length + compressed.length;
}

const localPart = Buffer.concat(localChunks);
const centralPart = Buffer.concat(central);

// End of central directory record
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(0, 4);                 // disk number
eocd.writeUInt16LE(0, 6);                 // disk where central directory starts
eocd.writeUInt16LE(files.length, 8);      // number of CD records on disk
eocd.writeUInt16LE(files.length, 10);     // total CD records
eocd.writeUInt32LE(centralPart.length, 12);
eocd.writeUInt32LE(localPart.length, 16); // CD offset
eocd.writeUInt16LE(0, 20);                // comment length

const zip = Buffer.concat([localPart, centralPart, eocd]);
const ws = createWriteStream(out);
ws.write(zip);
ws.end();
ws.on("finish", () => {
  const size = statSync(out).size;
  console.log(`✔ wrote ${out} (${(size / 1024).toFixed(1)} KB, ${files.length} files)`);
  console.log(`\nUpload this file to https://chrome.google.com/webstore/devconsole/`);
});
