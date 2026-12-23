/*
 * voices.npz holds Woof's two voice vectors as numpy arrays in a zip. The browser has no numpy,
 * so this reads them here: the zip's central directory, then each .npy header (a float32 array
 * with a shape), enough for the voice file only. Entries are stored uncompressed (numpy's
 * savez); deflated ones are unpacked with the browser's own DecompressionStream.
 */

type ZipEntry = { name: string; method: number; compressedSize: number; offset: number };

function zipEntries(bytes: Uint8Array): ZipEntry[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // The end-of-central-directory record sits after the entries, before an optional comment.
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65_535); i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) throw new Error('voices.npz: not a zip file');
  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const entries: ZipEntry[] = [];
  for (let entry = 0; entry < count; entry += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) throw new Error('voices.npz: bad central directory');
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    entries.push({ name, method, compressedSize, offset: localOffset });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

async function entryBytes(bytes: Uint8Array, entry: ZipEntry): Promise<Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(entry.offset, true) !== 0x04034b50) throw new Error('voices.npz: bad local header');
  const nameLength = view.getUint16(entry.offset + 26, true);
  const extraLength = view.getUint16(entry.offset + 28, true);
  const start = entry.offset + 30 + nameLength + extraLength;
  const raw = bytes.subarray(start, start + entry.compressedSize);
  if (entry.method === 0) return raw;
  if (entry.method !== 8) throw new Error(`voices.npz: unsupported compression ${entry.method}`);
  const stream = new Blob([raw as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// A .npy file: the magic, a header length, then a Python dict ("descr": "<f4", "shape": ...).
function npyFloats(bytes: Uint8Array): Float32Array {
  // Magic: \x93NUMPY (compared as bytes; \x93 is not valid UTF-8).
  const magic = [0x93, 0x4e, 0x55, 0x4d, 0x50, 0x59];
  if (!magic.every((byte, index) => bytes[index] === byte)) throw new Error('voices.npz: not a .npy entry');
  const major = bytes[6]!;
  const headerLength =
    major === 1 ? bytes[8]! | (bytes[9]! << 8) : bytes[8]! | (bytes[9]! << 8) | (bytes[10]! << 16) | (bytes[11]! << 24);
  const headerStart = major === 1 ? 10 : 12;
  const header = new TextDecoder().decode(bytes.subarray(headerStart, headerStart + headerLength));
  if (!header.includes("'<f4'") && !header.includes('"<f4"'))
    throw new Error(`voices.npz: unsupported dtype ${header}`);
  const dataStart = headerStart + headerLength;
  const copy = bytes.slice(dataStart);
  return new Float32Array(copy.buffer, copy.byteOffset, copy.byteLength / 4);
}

/** One float32 vector per voice ("juno", "mira"). */
export async function parseWoofVoices(bytes: Uint8Array): Promise<Record<string, Float32Array>> {
  const voices: Record<string, Float32Array> = {};
  for (const entry of zipEntries(bytes)) {
    if (!entry.name.endsWith('.npy')) continue;
    voices[entry.name.slice(0, -4)] = npyFloats(await entryBytes(bytes, entry));
  }
  return voices;
}
