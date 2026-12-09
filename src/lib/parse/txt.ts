import { textToChapters, titleFromFilename } from "../text";
import type { ParsedBook } from "../types";
import { ParseError } from "./errors";

export async function parseTxt(file: File): Promise<ParsedBook> {
  const text = await file.text();
  const title = titleFromFilename(file.name);
  const chapters = textToChapters(text, title);
  if (!chapters.length) throw new ParseError("empty");
  return { title, format: "txt", chapters };
}
