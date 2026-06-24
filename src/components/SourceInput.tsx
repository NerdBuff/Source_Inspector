import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { SourceKind } from "../types";
import { DEMO_SOURCE_NAME, DEMO_SOURCE_TEXT } from "../demo";

type SourceInputProps = {
  onProcess: (text: string, kind: SourceKind, name: string) => void;
  onProcessPdf: (file: File) => Promise<void>;
};

// Future vision/OCR intake. Shown disabled so the workflow is visible but the
// app never pretends to have reviewed machine output it cannot yet produce.
const FUTURE_INTAKE = [
  "Upload image",
  "Upload screenshot",
  "Gemini Vision",
  "ChatGPT Vision",
];

export function SourceInput({ onProcess, onProcessPdf }: SourceInputProps) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  function handleProcess() {
    if (text.trim().length === 0) return;
    setError(null);
    onProcess(text, "pasted_text", "Pasted text");
  }

  function handleLoadDemo() {
    setError(null);
    setText(DEMO_SOURCE_TEXT);
    onProcess(DEMO_SOURCE_TEXT, "demo", DEMO_SOURCE_NAME);
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    const content = await file.text();
    const isMarkdown = /\.md$/i.test(file.name);
    setText(content);
    onProcess(content, isMarkdown ? "markdown" : "text_file", file.name);
    event.target.value = "";
  }

  async function handlePdf(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      await onProcessPdf(file);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read this PDF.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  return (
    <section className="source-input">
      <div className="source-input-head">
        <h2>Source intake</h2>
        <p className="hint">
          Paste text, load the demo, or upload a <code>.txt</code> /{" "}
          <code>.md</code> / <code>.pdf</code> file, then process it into
          evidence rows.
        </p>
      </div>

      <textarea
        className="paste-area"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste source text here…"
        spellCheck={false}
      />

      <div className="source-input-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleProcess}
          disabled={busy || text.trim().length === 0}
        >
          Process Source
        </button>
        <button
          type="button"
          className="btn"
          onClick={handleLoadDemo}
          disabled={busy}
        >
          Load Demo
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
        >
          Upload .txt / .md
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => pdfInputRef.current?.click()}
          disabled={busy}
        >
          {busy ? "Extracting PDF…" : "Upload PDF"}
        </button>
        {text.length > 0 && !busy && (
          <button type="button" className="btn btn-ghost" onClick={() => setText("")}>
            Clear
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,text/plain,text/markdown"
          onChange={handleFile}
          hidden
        />
        <input
          ref={pdfInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handlePdf}
          hidden
        />
      </div>

      {error && <p className="intake-error">{error}</p>}

      <div className="future-intake">
        <span className="future-label">Coming soon</span>
        {FUTURE_INTAKE.map((label) => (
          <button
            key={label}
            type="button"
            className="btn btn-future"
            disabled
            title="Planned: vision &amp; OCR extraction (reviewed before downstream use)"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
