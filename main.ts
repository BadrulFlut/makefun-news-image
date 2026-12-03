// make.fun bounty news-image-20261203: "Sum up 3 December's world news in one image".
// Node 22, standard library only. The picture is rendered ahead of time from design/frontpage.html
// (tools/render.sh) and committed as entry.png; this program copies it to /output/entry.png and checks it
// against the gate's limits, so a local run warns before submitting.
//
// Local run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const source = new URL('./entry.png', import.meta.url);
const target = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png');
copyFileSync(source, target);

for (const problem of checkPng(readFileSync(source))) console.error(`entry.png: ${problem}`);

/** Every reason the gate would refuse this PNG: size cap, dimensions, chunk CRCs, or truncated image data. */
function checkPng(buf: Buffer): string[] {
  const problems: string[] = [];
  if (buf.length > MAX_BYTES) problems.push(`${buf.length} bytes is over the ${MAX_BYTES}-byte cap`);
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 8 || !buf.subarray(0, 8).equals(sig)) return [...problems, 'not a PNG'];

  let at = 8;
  let width = 0;
  let height = 0;
  let sawEnd = false;
  const idat: Buffer[] = [];
  while (at + 12 <= buf.length) {
    const len = buf.readUInt32BE(at);
    const type = buf.toString('latin1', at + 4, at + 8);
    if (at + 12 + len > buf.length) {
      problems.push(`chunk ${type} runs past the end of the file`);
      break;
    }
    const crc = buf.readUInt32BE(at + 8 + len);
    if (crc32(buf.subarray(at + 4, at + 8 + len)) !== crc) problems.push(`chunk ${type} has a bad CRC`);
    if (type === 'IHDR') {
      width = buf.readUInt32BE(at + 8);
      height = buf.readUInt32BE(at + 12);
    } else if (type === 'IDAT') {
      idat.push(buf.subarray(at + 8, at + 8 + len));
    } else if (type === 'IEND') {
      sawEnd = true;
      break;
    }
    at += 12 + len;
  }
  if (!sawEnd) problems.push('no IEND chunk');
  if (width < 1 || height < 1 || width > MAX_SIDE || height > MAX_SIDE) problems.push(`${width}x${height} pixels is outside 1..${MAX_SIDE}`);
  try {
    // 8-bit RGB / RGBA without interlace: one filter byte per row plus 3 or 4 bytes a pixel.
    const raw = inflateSync(Buffer.concat(idat));
    const colorType = buf[25];
    const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
    if (channels > 0 && raw.length !== height * (1 + width * channels)) problems.push(`image data holds ${raw.length} bytes, header needs ${height * (1 + width * channels)}`);
  } catch {
    problems.push('image data does not inflate');
  }
  return problems;
}

function crc32(data: Uint8Array): number {
  let c = ~0;
  for (const byte of data) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}
