// Assembling and exporting the reviewed inspection as JSON.

import { APP_VERSION } from "./types";
import type { EvidenceItem, SourceInspection, SourceMetadata } from "./types";

export function buildInspection(
  source: SourceMetadata,
  evidence: EvidenceItem[],
): SourceInspection {
  return {
    appVersion: APP_VERSION,
    source,
    evidence,
  };
}

export function toJson(inspection: SourceInspection): string {
  return JSON.stringify(inspection, null, 2);
}

export async function copyJson(json: string): Promise<void> {
  await navigator.clipboard.writeText(json);
}

export function downloadJson(json: string, filename: string): void {
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
