import { describe, expect, it } from 'vitest';
import { parseWoofVoices } from '../src/lib/voice/woofVoices';

// A minimal .npy file, as numpy writes one: the magic, a header dict and the raw float32 data.
function npy(values: number[], shape: number[]): Uint8Array {
  const shapeText = shape.length === 1 ? `(${shape[0]},)` : `(${shape.join(', ')})`;
  let header = `{'descr': '<f4', 'fortran_order': False, 'shape': ${shapeText}, }`;
  // numpy pads the header to a 16-byte boundary with spaces and a newline; any padding parses here.
  while ((10 + header.length + 1) % 16 !== 0) header += ' ';
  header += '\n';
  const bytes = new Uint8Array(10 + header.length + values.length * 4);
  bytes.set([0x93, 0x4e, 0x55, 0x4d, 0x50, 0x59, 1, 0], 0);
  new DataView(bytes.buffer).setUint16(8, header.length, true);
  for (let i = 0; i < header.length; i += 1) bytes[10 + i] = header.charCodeAt(i);
  new Float32Array(bytes.buffer, 10 + header.length, values.length).set(values);
  return bytes;
}

// A zip with stored (uncompressed) entries, like numpy's savez.
function zip(entries: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const encoder = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = encoder.encode(entry.name);
    const local = new Uint8Array(30 + name.length + entry.data.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint32(18, entry.data.length, true);
    lv.setUint32(22, entry.data.length, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    local.set(entry.data, 30 + name.length);
    locals.push(local);

    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(20, entry.data.length, true);
    cv.setUint32(24, entry.data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    central.set(name, 46);
    centrals.push(central);

    offset += local.length;
  }
  const centralSize = centrals.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  const out = new Uint8Array(offset + centralSize + 22);
  let at = 0;
  for (const part of [...locals, ...centrals, end]) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

describe('woof voice file', () => {
  it('reads each voice vector out of the npz', async () => {
    const voices = await parseWoofVoices(
      zip([
        { name: 'juno.npy', data: npy([0.5, -1, 2], [3]) },
        { name: 'mira.npy', data: npy([1, 2, 3, 4], [2, 2]) },
      ]),
    );
    expect(Object.keys(voices).sort()).toEqual(['juno', 'mira']);
    expect(Array.from(voices.juno!)).toEqual([0.5, -1, 2]);
    expect(Array.from(voices.mira!)).toEqual([1, 2, 3, 4]);
  });

  it('rejects something that is not a zip', async () => {
    await expect(parseWoofVoices(new Uint8Array(10))).rejects.toThrow('not a zip file');
  });
});
