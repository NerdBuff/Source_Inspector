// Client-side PDF text-layer extraction with pdfjs-dist — one string per page.
//
// This reads the PDF's embedded text layer only. Scanned pages and handwritten
// answers have no text layer and will not be captured; that is the future
// OCR / vision path. Whatever text is found feeds the same review pipeline as
// pasted text — it is evidence, not truth, until a human approves it.

import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export type PdfExtraction = {
  pages: string[];
  pageCount: number;
};

export async function extractPdfPages(file: File): Promise<PdfExtraction> {
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;
  const pages: string[] = [];

  try {
    for (let n = 1; n <= pageCount; n += 1) {
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();

      // pdf.js returns positioned text fragments; `hasEOL` marks line breaks.
      const lines: string[] = [];
      let current = "";
      for (const item of content.items) {
        if ("str" in item) {
          current += item.str;
          if (item.hasEOL) {
            lines.push(current);
            current = "";
          }
        }
      }
      if (current.length > 0) lines.push(current);

      pages.push(lines.join("\n"));
      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  return { pages, pageCount };
}
