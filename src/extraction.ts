// Simple text-split extraction for the MVP.
//
// Pipeline: split by line -> trim -> drop blank / numbering-only lines ->
// strip leading list numbers -> infer a role -> emit one pending evidence row
// per meaningful line. All rows start unreviewed and not safe for downstream use.

import type {
  EvidenceItem,
  EvidenceRole,
  ExtractionMethod,
  SourceRef,
} from "./types";

// Hiragana, Katakana, CJK ideographs, and half-width Katakana.
const JAPANESE_RE = /[぀-ヿ㐀-䶿一-鿿ｦ-ﾟ]/;

// A line that is nothing but a list marker, e.g. "1.", "2)", "(3)".
const NUMBERING_ONLY_RE = /^\(?\d+[.)\-:]?$/;

// A leading list marker on a content line, e.g. "1. " in "1. 週末に...".
// Requires a delimiter + whitespace so plain content like "100 points" is kept.
const LEADING_NUMBER_RE = /^\(?\d+[.)\-:]\s+/;

const QUESTION_ENDINGS = ["か。", "か？", "か?"];

const CONFIDENCE_ROLE_MATCH = 0.9;
const CONFIDENCE_UNKNOWN = 0.6;

function isJapanese(text: string): boolean {
  return JAPANESE_RE.test(text);
}

// Returns the meaningful content of a line, or null if it should be ignored.
function cleanLine(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return null;
  if (NUMBERING_ONLY_RE.test(trimmed)) return null;
  const content = trimmed.replace(LEADING_NUMBER_RE, "").trim();
  return content.length === 0 ? null : content;
}

function inferRole(text: string, prevRole: EvidenceRole | null): EvidenceRole {
  if (QUESTION_ENDINGS.some((ending) => text.endsWith(ending))) {
    return "teacher_prompt";
  }
  if (prevRole === "teacher_prompt" && isJapanese(text)) {
    return "student_answer";
  }
  return "unknown";
}

// One raw source line plus where it came from. PDFs also carry a page number.
type RawLine = {
  text: string;
  line: number; // 1-indexed line in the (combined) source
  page?: number; // 1-indexed PDF page
};

// Shared core: clean each line, infer a role, emit one pending evidence row.
function buildEvidence(
  rawLines: RawLine[],
  method: ExtractionMethod,
): EvidenceItem[] {
  const now = new Date().toISOString();
  const items: EvidenceItem[] = [];
  let prevRole: EvidenceRole | null = null;
  let counter = 0;

  for (const raw of rawLines) {
    const content = cleanLine(raw.text);
    if (content === null) continue;

    const role = inferRole(content, prevRole);
    counter += 1;

    const sourceRef: SourceRef = { lineStart: raw.line, lineEnd: raw.line };
    if (raw.page != null) sourceRef.page = raw.page;

    items.push({
      id: `ev_${String(counter).padStart(3, "0")}`,
      text: content,
      role,
      method,
      confidence: role === "unknown" ? CONFIDENCE_UNKNOWN : CONFIDENCE_ROLE_MATCH,
      reviewStatus: "pending",
      safeForDownstreamUse: false,
      notes: "",
      sourceRef,
      createdAt: now,
      updatedAt: now,
    });

    prevRole = role;
  }

  return items;
}

// Text intake (paste, .txt, .md, demo): split a flat string by line.
export function extractEvidence(
  sourceText: string,
  method: ExtractionMethod,
): EvidenceItem[] {
  const rawLines = sourceText
    .split(/\r?\n/)
    .map((text, index) => ({ text, line: index + 1 }));
  return buildEvidence(rawLines, method);
}

// PDF intake: per-page text in, page-tagged evidence out. Returns the combined
// source text too, so the preview's line numbers stay aligned with sourceRef.
export function extractPdfEvidence(
  pages: string[],
  method: ExtractionMethod = "pdf_text",
): { text: string; evidence: EvidenceItem[] } {
  const rawLines: RawLine[] = [];
  let line = 0;
  pages.forEach((pageText, pageIndex) => {
    for (const text of pageText.split(/\r?\n/)) {
      line += 1;
      rawLines.push({ text, line, page: pageIndex + 1 });
    }
  });

  const text = rawLines.map((raw) => raw.text).join("\n");
  return { text, evidence: buildEvidence(rawLines, method) };
}
