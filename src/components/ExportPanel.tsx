import { useMemo, useState } from "react";
import type { SourceInspection } from "../types";
import { copyJson, downloadJson, toJson } from "../export";

type ExportPanelProps = {
  inspection: SourceInspection | null;
};

function filename(inspection: SourceInspection): string {
  const slug =
    inspection.source.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40) || "source";
  return `source_inspection_${slug}.json`;
}

export function ExportPanel({ inspection }: ExportPanelProps) {
  const [copied, setCopied] = useState(false);

  const json = useMemo(
    () => (inspection ? toJson(inspection) : ""),
    [inspection],
  );

  const trustedCount = inspection
    ? inspection.evidence.filter((item) => item.safeForDownstreamUse).length
    : 0;

  async function handleCopy() {
    if (!json) return;
    await copyJson(json);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function handleDownload() {
    if (!inspection) return;
    downloadJson(json, filename(inspection));
  }

  return (
    <section className="pane export-panel">
      <header className="pane-head">
        <h2>Export</h2>
        {inspection && (
          <span className="pane-sub">
            {trustedCount} of {inspection.evidence.length} safe
          </span>
        )}
      </header>

      {!inspection ? (
        <div className="empty">Process a source to enable export.</div>
      ) : (
        <div className="export-body">
          <div className="export-actions">
            <button type="button" className="btn" onClick={handleCopy}>
              {copied ? "Copied!" : "Copy JSON"}
            </button>
            <button type="button" className="btn" onClick={handleDownload}>
              Download JSON
            </button>
          </div>
          <pre className="json-preview">{json}</pre>
        </div>
      )}
    </section>
  );
}
