import { MAX_UPLOAD_MB } from "../plans";
import type { ParsedBook } from "../types";
import { ParseError } from "./errors";

export { ParseError } from "./errors";
export type { ParseErrorCode } from "./errors";

/**
 * Parse an uploaded file into a structured book, entirely in the browser.
 * Nothing is sent to the server until the user saves, keeping raw files off
 * our infrastructure.
 */
export async function parseFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<ParsedBook> {
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new ParseError("size");
  }

  const name = file.name.toLowerCase();

  if (name.endsWith(".txt") || file.type === "text/plain") {
    const { parseTxt } = await import("./txt");
    return parseTxt(file);
  }
  if (name.endsWith(".epub") || file.type === "application/epub+zip") {
    const { parseEpub } = await import("./epub");
    return parseEpub(file);
  }
  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const { parsePdf } = await import("./pdf");
    return parsePdf(file, onProgress);
  }

  throw new ParseError("type");
}

export function sanitizeParsedBook(book: ParsedBook): ParsedBook {
  // Defensive: cap sizes and strip empties before display/storage.
  const chapters = book.chapters
    .map((c) => ({
      title: c.title.slice(0, 200),
      sentences: c.sentences.map((s) => s.slice(0, 2000)).filter(Boolean),
    }))
    .filter((c) => c.sentences.length > 0);
  return {
    ...book,
    title: book.title.slice(0, 200) || "Untitled",
    author: book.author?.slice(0, 200),
    chapters,
  };
}
