// Shared text helpers used by all parsers. Pure functions, no DOM/Node deps.

/** Collapse whitespace and trim. */
export function normalize(text: string): string {
  return text.replace(/ /g, " ").replace(/\s+/g, " ").trim();
}

const MAX_SENTENCE_LEN = 320;

/**
 * Split text into sentence-sized units for TTS. Keeps terminal punctuation,
 * and further breaks very long sentences at clause boundaries so the
 * highlight and "click to start" stay responsive.
 */
export function splitIntoSentences(text: string): string[] {
  const clean = normalize(text);
  if (!clean) return [];

  const raw =
    clean.match(/[^.!?…]+[.!?…]+["'»”’)\]]*|\S[^.!?…]*$/g) ?? [clean];

  const sentences: string[] = [];
  for (const part of raw) {
    const s = part.trim();
    if (!s) continue;
    if (s.length <= MAX_SENTENCE_LEN) {
      sentences.push(s);
      continue;
    }
    // Break long sentences at commas / semicolons / colons.
    let buffer = "";
    for (const clause of s.split(/(?<=[,;:])\s+/)) {
      if ((buffer + " " + clause).trim().length > MAX_SENTENCE_LEN && buffer) {
        sentences.push(buffer.trim());
        buffer = clause;
      } else {
        buffer = buffer ? `${buffer} ${clause}` : clause;
      }
    }
    if (buffer.trim()) sentences.push(buffer.trim());
  }
  return sentences;
}

// Heading that likely marks a chapter, across supported languages.
const CHAPTER_HEADING =
  /^\s*(chapter|cap[ií]tulo|chapitre|part(?:e)?|book|livro|libro|livre)\b.*$/i;

/**
 * Turn a flat text blob into chapters. If it contains lines that look like
 * chapter headings, split on them; otherwise return a single chapter.
 */
export function textToChapters(
  text: string,
  fallbackTitle: string,
): { title: string; sentences: string[] }[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const headingIndexes: number[] = [];
  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.length > 0 && trimmed.length <= 80 && CHAPTER_HEADING.test(trimmed)) {
      headingIndexes.push(i);
    }
  });

  if (headingIndexes.length >= 2) {
    const chapters: { title: string; sentences: string[] }[] = [];
    for (let h = 0; h < headingIndexes.length; h++) {
      const start = headingIndexes[h];
      const end = headingIndexes[h + 1] ?? lines.length;
      const title = lines[start].trim();
      const body = lines.slice(start + 1, end).join(" ");
      const sentences = splitIntoSentences(body);
      if (sentences.length) chapters.push({ title, sentences });
    }
    if (chapters.length) return chapters;
  }

  const sentences = splitIntoSentences(text);
  return sentences.length ? [{ title: fallbackTitle, sentences }] : [];
}

/** Derive a readable title from a filename (strip extension & separators). */
export function titleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  return base || "Untitled";
}
