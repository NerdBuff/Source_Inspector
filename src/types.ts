// Core data model for Source Inspector.
//
// Guardrail: machine-extracted evidence (text split today, vision/OCR later) is
// never trusted until a human reviews it. Only `trusted` rows are marked
// `safeForDownstreamUse`.

export const APP_VERSION = "0.1.0";

export type ReviewStatus = "pending" | "trusted" | "unclear" | "rejected";

export type EvidenceRole =
  | "unknown"
  | "student_answer"
  | "teacher_prompt"
  | "lesson_note"
  | "vocab"
  | "grammar"
  | "diary";

export type ExtractionMethod =
  | "manual_paste"
  | "text_file"
  | "markdown_file"
  | "text_split"
  | "demo"
  | "pdf_text"
  | "vision_gemini"
  | "vision_chatgpt"
  | "ocr";

export type SourceKind =
  | "pasted_text"
  | "markdown"
  | "text_file"
  | "demo"
  | "image"
  | "pdf_page"
  | "screenshot";

export type SourceRef = {
  lineStart?: number;
  lineEnd?: number;
  page?: number;
  region?: [number, number, number, number];
  imageId?: string;
};

export type EvidenceItem = {
  id: string;
  text: string;
  role: EvidenceRole;
  method: ExtractionMethod;
  confidence: number;
  reviewStatus: ReviewStatus;
  safeForDownstreamUse: boolean;
  notes: string;
  sourceRef?: SourceRef;
  createdAt: string;
  updatedAt: string;
};

export type SourceMetadata = {
  id: string;
  name: string;
  kind: SourceKind;
  capturedAt: string;
  characterCount?: number;
  lineCount?: number;
  pageCount?: number;
};

export type SourceInspection = {
  appVersion: string;
  source: SourceMetadata;
  evidence: EvidenceItem[];
};

// Ordered lists that drive the UI (filters, dropdowns, status controls).
export const REVIEW_STATUSES: ReviewStatus[] = [
  "pending",
  "trusted",
  "unclear",
  "rejected",
];

export const EVIDENCE_ROLES: EvidenceRole[] = [
  "unknown",
  "student_answer",
  "teacher_prompt",
  "lesson_note",
  "vocab",
  "grammar",
  "diary",
];

export const STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: "Pending",
  trusted: "Trusted",
  unclear: "Unclear",
  rejected: "Rejected",
};

export const ROLE_LABELS: Record<EvidenceRole, string> = {
  unknown: "Unknown",
  student_answer: "Student answer",
  teacher_prompt: "Teacher prompt",
  lesson_note: "Lesson note",
  vocab: "Vocab",
  grammar: "Grammar",
  diary: "Diary",
};
