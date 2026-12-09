// Copies the pdf.js worker into /public so it can be served same-origin
// (referenced as /pdf.worker.min.mjs). Runs before dev and build.
import { copyFile, mkdir, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const candidates = [
  "node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
  "node_modules/pdfjs-dist/build/pdf.worker.mjs",
];
const dest = join(root, "public", "pdf.worker.min.mjs");

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

let copied = false;
await mkdir(join(root, "public"), { recursive: true });
for (const rel of candidates) {
  const src = join(root, rel);
  if (await exists(src)) {
    await copyFile(src, dest);
    console.log(`[copy-pdf-worker] ${rel} -> public/pdf.worker.min.mjs`);
    copied = true;
    break;
  }
}
if (!copied) {
  console.warn(
    "[copy-pdf-worker] pdfjs-dist worker not found; PDF parsing may fail until deps are installed.",
  );
}
