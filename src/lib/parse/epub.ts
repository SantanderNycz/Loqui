import { splitIntoSentences, titleFromFilename } from "../text";
import type { Chapter, ParsedBook } from "../types";
import { ParseError } from "./errors";

/** getElementsByTagName that tolerates the Dublin Core `dc:` prefix. */
function firstText(root: Document | Element, ...tags: string[]): string | undefined {
  for (const tag of tags) {
    const el = root.getElementsByTagName(tag)[0];
    const text = el?.textContent?.trim();
    if (text) return text;
  }
  return undefined;
}

function resolvePath(baseDir: string, href: string): string {
  const parts = (baseDir + decodeURIComponent(href.split("#")[0])).split("/");
  const out: string[] = [];
  for (const p of parts) {
    if (p === "" || p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return out.join("/");
}

function extractText(doc: Document): string {
  const body = doc.body ?? doc.documentElement;
  body.querySelectorAll("script, style, nav, head").forEach((n) => n.remove());
  const blocks = body.querySelectorAll(
    "h1,h2,h3,h4,h5,h6,p,li,blockquote,div,td,figcaption",
  );
  if (blocks.length) {
    return Array.from(blocks)
      .map((b) => b.textContent?.trim() ?? "")
      .filter(Boolean)
      .join("\n");
  }
  return body.textContent ?? "";
}

export async function parseEpub(file: File): Promise<ParsedBook> {
  const { default: JSZip } = await import("jszip");
  let zip: Awaited<ReturnType<typeof JSZip.loadAsync>>;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new ParseError("parse");
  }

  const parser = new DOMParser();

  const containerXml = await zip.file("META-INF/container.xml")?.async("string");
  if (!containerXml) throw new ParseError("parse");
  const container = parser.parseFromString(containerXml, "application/xml");
  const opfPath = container
    .getElementsByTagName("rootfile")[0]
    ?.getAttribute("full-path");
  if (!opfPath) throw new ParseError("parse");

  const opfXml = await zip.file(opfPath)?.async("string");
  if (!opfXml) throw new ParseError("parse");
  const opf = parser.parseFromString(opfXml, "application/xml");
  const baseDir = opfPath.includes("/")
    ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1)
    : "";

  const title =
    firstText(opf, "dc:title", "title") ?? titleFromFilename(file.name);
  const author = firstText(opf, "dc:creator", "creator");

  const manifest = new Map<string, string>();
  for (const item of Array.from(opf.getElementsByTagName("item"))) {
    const id = item.getAttribute("id");
    const href = item.getAttribute("href");
    if (id && href) manifest.set(id, href);
  }

  const spine = Array.from(opf.getElementsByTagName("itemref"))
    .map((ref) => ref.getAttribute("idref"))
    .filter((v): v is string => Boolean(v));

  const chapters: Chapter[] = [];
  let index = 0;
  for (const idref of spine) {
    const href = manifest.get(idref);
    if (!href) continue;
    const path = resolvePath(baseDir, href);
    const html = await zip.file(path)?.async("string");
    if (!html) continue;

    let doc: Document;
    try {
      doc = parser.parseFromString(html, "application/xhtml+xml");
      if (doc.getElementsByTagName("parsererror").length) {
        doc = parser.parseFromString(html, "text/html");
      }
    } catch {
      doc = parser.parseFromString(html, "text/html");
    }

    const heading = firstText(doc, "h1", "h2", "h3", "title");
    const text = extractText(doc);
    const sentences = splitIntoSentences(text);
    if (sentences.length) {
      index += 1;
      chapters.push({ title: heading || `${index}`, sentences });
    }
  }

  if (!chapters.length) throw new ParseError("empty");
  return { title, author, format: "epub", chapters };
}
