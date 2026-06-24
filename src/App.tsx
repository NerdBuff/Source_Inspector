import { useMemo, useState } from "react";
import "./App.css";
import { APP_VERSION } from "./types";
import type {
  EvidenceItem,
  EvidenceRole,
  ExtractionMethod,
  ReviewStatus,
  SourceKind,
  SourceMetadata,
} from "./types";
import { extractEvidence, extractPdfEvidence } from "./extraction";
import { buildInspection } from "./export";
import { SourceInput } from "./components/SourceInput";
import { SourcePreview } from "./components/SourcePreview";
import { EvidenceTable } from "./components/EvidenceTable";
import type { StatusFilter } from "./components/EvidenceTable";
import { ReviewPanel } from "./components/ReviewPanel";
import { ExportPanel } from "./components/ExportPanel";

const KIND_TO_METHOD: Record<SourceKind, ExtractionMethod> = {
  pasted_text: "manual_paste",
  markdown: "markdown_file",
  text_file: "text_file",
  demo: "demo",
  // Reachable only once vision/OCR intake ships.
  image: "ocr",
  pdf_page: "ocr",
  screenshot: "vision_gemini",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
}

function buildSource(
  text: string,
  kind: SourceKind,
  name: string,
  pageCount?: number,
): SourceMetadata {
  return {
    id: `src_${kind}_${slugify(name) || Math.random().toString(36).slice(2, 8)}`,
    name,
    kind,
    capturedAt: new Date().toISOString(),
    characterCount: text.length,
    lineCount: text.split(/\r?\n/).length,
    ...(pageCount != null ? { pageCount } : {}),
  };
}

function App() {
  const [sourceText, setSourceText] = useState("");
  const [source, setSource] = useState<SourceMetadata | null>(null);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");

  function loadResult(
    text: string,
    meta: SourceMetadata,
    rows: EvidenceItem[],
  ) {
    setSourceText(text);
    setSource(meta);
    setEvidence(rows);
    setSelectedId(rows[0]?.id ?? null);
    setFilter("all");
  }

  function handleProcess(text: string, kind: SourceKind, name: string) {
    const rows = extractEvidence(text, KIND_TO_METHOD[kind]);
    loadResult(text, buildSource(text, kind, name), rows);
  }

  async function handleProcessPdf(file: File) {
    // Lazy-load pdf.js (~600 kB) only when a PDF is actually uploaded.
    const { extractPdfPages } = await import("./pdf");
    const { pages, pageCount } = await extractPdfPages(file);
    const { text, evidence } = extractPdfEvidence(pages, "pdf_text");
    if (text.trim().length === 0) {
      throw new Error(
        "No selectable text found — this PDF looks scanned or handwritten. " +
          "Text-layer extraction can't read it (OCR is a future version).",
      );
    }
    loadResult(text, buildSource(text, "pdf_page", file.name, pageCount), evidence);
  }

  function updateItem(id: string, patch: Partial<EvidenceItem>) {
    setEvidence((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...patch, updatedAt: new Date().toISOString() }
          : item,
      ),
    );
  }

  function handleStatus(id: string, status: ReviewStatus) {
    // Review rule: only trusted rows are safe for downstream use.
    updateItem(id, {
      reviewStatus: status,
      safeForDownstreamUse: status === "trusted",
    });
  }

  const counts = useMemo<Record<StatusFilter, number>>(() => {
    const base: Record<StatusFilter, number> = {
      all: evidence.length,
      pending: 0,
      trusted: 0,
      unclear: 0,
      rejected: 0,
    };
    for (const item of evidence) base[item.reviewStatus] += 1;
    return base;
  }, [evidence]);

  const visibleItems = useMemo(
    () =>
      filter === "all"
        ? evidence
        : evidence.filter((item) => item.reviewStatus === filter),
    [evidence, filter],
  );

  const selectedItem = evidence.find((item) => item.id === selectedId) ?? null;

  const highlight =
    selectedItem?.sourceRef?.lineStart != null &&
    selectedItem.sourceRef.lineEnd != null
      ? {
          start: selectedItem.sourceRef.lineStart,
          end: selectedItem.sourceRef.lineEnd,
        }
      : null;

  const inspection = source ? buildInspection(source, evidence) : null;

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-title">
          <h1>Source Inspector</h1>
          <span className="app-version">v{APP_VERSION}</span>
        </div>
        <p className="app-tagline">
          Turn raw source material into reviewed evidence. Extracted text is
          evidence, not truth — only <strong>trusted</strong> rows export as safe
          for downstream use.
        </p>
      </header>

      <SourceInput onProcess={handleProcess} onProcessPdf={handleProcessPdf} />

      <main className="panes">
        <SourcePreview source={source} text={sourceText} highlight={highlight} />
        <EvidenceTable
          items={visibleItems}
          counts={counts}
          filter={filter}
          selectedId={selectedId}
          onFilter={setFilter}
          onSelect={setSelectedId}
        />
        <div className="right-column">
          <ReviewPanel
            item={selectedItem}
            onChangeText={(id, text) => updateItem(id, { text })}
            onChangeRole={(id, role: EvidenceRole) => updateItem(id, { role })}
            onChangeStatus={handleStatus}
            onChangeNotes={(id, notes) => updateItem(id, { notes })}
          />
          <ExportPanel inspection={inspection} />
        </div>
      </main>
    </div>
  );
}

export default App;
