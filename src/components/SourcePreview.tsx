import type { SourceMetadata } from "../types";

type SourcePreviewProps = {
  source: SourceMetadata | null;
  text: string;
  // 1-indexed line range of the selected evidence row, for highlighting.
  highlight: { start: number; end: number } | null;
};

export function SourcePreview({ source, text, highlight }: SourcePreviewProps) {
  if (!source) {
    return (
      <section className="pane source-preview">
        <header className="pane-head">
          <h2>Source preview</h2>
        </header>
        <div className="empty">No source loaded yet.</div>
      </section>
    );
  }

  const lines = text.split(/\r?\n/);

  return (
    <section className="pane source-preview">
      <header className="pane-head">
        <h2>Source preview</h2>
        <span className="pane-sub">
          {source.name} · {source.kind}
        </span>
      </header>
      <div className="source-meta">
        {source.pageCount != null && <span>{source.pageCount} pages</span>}
        <span>{source.characterCount ?? text.length} chars</span>
        <span>{source.lineCount ?? lines.length} lines</span>
      </div>
      <pre className="source-lines">
        {lines.map((line, index) => {
          const lineNumber = index + 1;
          const isHighlit =
            highlight !== null &&
            lineNumber >= highlight.start &&
            lineNumber <= highlight.end;
          return (
            <div
              key={lineNumber}
              className={`source-line${isHighlit ? " source-line-active" : ""}`}
            >
              <span className="line-no">{lineNumber}</span>
              <span className="line-text">{line || " "}</span>
            </div>
          );
        })}
      </pre>
    </section>
  );
}
