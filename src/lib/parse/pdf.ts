import { textToChapters, titleFromFilename } from "../text";
import type { ParsedBook } from "../types";
import { ParseError } from "./errors";

export async function parsePdf(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<ParsedBook> {
  const pdfjs = await import("pdfjs-dist");
  // Worker is copied to /public by the `copy-pdf-worker` script (pre dev/build).
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  let pdf;
  try {
    pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  } catch {
    throw new ParseError("parse");
  }

  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    pages.push(text);
    onProgress?.(Math.round((i / pdf.numPages) * 100));
  }

  const fullText = pages.join("\n\n");
  const title = titleFromFilename(file.name);
  const chapters = textToChapters(fullText, title);
  if (!chapters.length) throw new ParseError("empty");
  return { title, format: "pdf", chapters };
}
