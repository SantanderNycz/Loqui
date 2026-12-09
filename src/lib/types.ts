export type BookFormat = "txt" | "epub" | "pdf";

export interface Chapter {
  title: string;
  /** Sentence-level units — the granularity of TTS playback & highlighting. */
  sentences: string[];
}

export interface ParsedBook {
  title: string;
  author?: string;
  format: BookFormat;
  chapters: Chapter[];
}

/** Shape stored in the DB (chapters serialized) and returned to the reader. */
export interface BookRecord {
  id: string;
  title: string;
  author: string | null;
  format: BookFormat;
  chapterCount: number;
  currentChapter: number;
  currentSentence: number;
  createdAt: string;
}

export interface BookWithChapters extends BookRecord {
  chapters: Chapter[];
}
