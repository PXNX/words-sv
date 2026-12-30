/*
 * TinyASR's JSON words and how they become a transcript. `tinyasr_file_next` returns JSON arrays
 * of `{text, start, end}` objects, plus `join: true` for words written without a space before them
 * (Chinese characters, Khmer syllables). Pieces returned while audio is pushed are final words
 * too, so the caller accumulates every piece until `tinyasr_file_finish` and the last drain.
 */
export type TinyAsrWord = {
  text: string;
  start?: number;
  end?: number;
  join?: boolean;
};

export function parseTinyAsrWords(json: string): TinyAsrWord[] {
  const parsed: unknown = JSON.parse(json);
  if (!Array.isArray(parsed)) throw new Error('TinyASR returned a non-array word list');
  return parsed.map((item) => {
    if (!item || typeof item !== 'object') throw new Error('TinyASR returned a malformed word');
    const record = item as Record<string, unknown>;
    if (typeof record.text !== 'string') throw new Error('TinyASR returned a word without text');
    return {
      text: record.text,
      ...(typeof record.start === 'number' ? { start: record.start } : {}),
      ...(typeof record.end === 'number' ? { end: record.end } : {}),
      ...(record.join === true ? { join: true } : {}),
    };
  });
}

export function joinTinyAsrWords(words: readonly TinyAsrWord[]): string {
  let text = '';
  for (const word of words) {
    if (!word.text) continue;
    if (word.text === '\n' || word.text === '\n\n') {
      if (text && !text.endsWith('\n')) text += word.text;
      continue;
    }
    const needsSpace = text.length > 0 && !word.join && !/\s$/u.test(text);
    text += (needsSpace ? ' ' : '') + word.text;
  }
  return text.trim();
}
