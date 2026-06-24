# Source Inspector

A local-first tool for turning raw source material into **reviewed evidence**.

Load source content, inspect the extracted rows, mark each item as `trusted`,
`unclear`, or `rejected`, and export reviewed JSON for downstream tools to use.

> **Core guardrail:** machine-extracted text is *evidence, not truth*. Nothing is
> trusted until a human reviews it. Only `trusted` rows export as
> `safeForDownstreamUse: true`.

```
Raw source → text extraction → human review → trusted evidence JSON → downstream tools
```

## Run it

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check + production build
npm run preview  # serve the production build
```

No backend, no database, no accounts — all state lives in the browser.

## How it works

1. **Intake** — paste text, click **Load Demo**, or upload a `.txt` / `.md` / `.pdf` file.
2. **Process** — the source is split into evidence rows (one per meaningful line).
3. **Review** — select a row to edit its text, change its role, add notes, and set
   its status. Status drives the safety flag:
   - `trusted` → `safeForDownstreamUse: true`
   - `pending` / `unclear` / `rejected` → `safeForDownstreamUse: false`
4. **Export** — preview, copy, or download the reviewed inspection as JSON.

### Extraction logic (MVP)

Lines are trimmed; blank and numbering-only lines are dropped; leading list
numbers (`1.`, `2)`) are stripped. Roles are then inferred:

- Lines ending in `か。` → `teacher_prompt`
- Japanese lines immediately after a prompt → `student_answer`
- Everything else → `unknown`

All rows start as `pending` and not safe for downstream use.

### PDF import (v0.2)

Uploading a `.pdf` extracts its **text layer** client-side with
[`pdfjs-dist`](https://github.com/mozilla/pdf.js) — no upload, no backend. Each
page's text is split into evidence rows tagged with their `page` number
(`method: "pdf_text"`, `kind: "pdf_page"`). Japanese is handled correctly, and
question lines (`…か。` / `…か？`) are tagged `teacher_prompt` just like pasted text.

> **Text-layer only.** Scanned pages and handwritten answers have no text layer
> and won't be extracted — the app says so instead of guessing. Reading those is
> the future OCR / vision path (v0.3+). pdf.js (~600 kB) is lazy-loaded only when
> you actually upload a PDF.

## Project structure

```
src/
  App.tsx            # state + three-pane layout
  types.ts           # data model (ReviewStatus, EvidenceRole, etc.)
  demo.ts            # built-in demo source
  extraction.ts      # text-split extraction + role inference (shared core)
  pdf.ts             # client-side PDF text-layer extraction (pdfjs-dist)
  export.ts          # build / serialize / copy / download JSON
  components/
    SourceInput.tsx    # paste / demo / file upload + future vision buttons
    SourcePreview.tsx  # original source with line numbers
    EvidenceTable.tsx  # extracted rows + status filter
    ReviewPanel.tsx    # selected-row editor
    ExportPanel.tsx    # JSON preview / copy / download
    StatusBadge.tsx    # colored review-status pill
```

## Vision roadmap

The data model already carries vision/OCR fields (`confidence`, `region`,
`imageId`, `vision_gemini` / `vision_chatgpt` / `ocr` methods) so future versions
can grow into image-based extraction. Vision output enters the **same review
pipeline** — it is evidence to be approved, never trusted automatically.

- **v0.2** PDF text extraction ✅ (text-layer, `pdfjs-dist`, lazy-loaded)
- **v0.3** image upload + OCR
- **v0.4** Gemini vision extraction
- **v0.5** ChatGPT Vision extraction
- **v0.6** bounding-box review for visual regions
- **v0.7** adapter presets (Japanese homework, PRD decisions, receipts, etc.)
