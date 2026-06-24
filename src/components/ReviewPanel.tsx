import type { EvidenceItem, EvidenceRole, ReviewStatus } from "../types";
import { EVIDENCE_ROLES, REVIEW_STATUSES, ROLE_LABELS, STATUS_LABELS } from "../types";

type ReviewPanelProps = {
  item: EvidenceItem | null;
  onChangeText: (id: string, text: string) => void;
  onChangeRole: (id: string, role: EvidenceRole) => void;
  onChangeStatus: (id: string, status: ReviewStatus) => void;
  onChangeNotes: (id: string, notes: string) => void;
};

export function ReviewPanel({
  item,
  onChangeText,
  onChangeRole,
  onChangeStatus,
  onChangeNotes,
}: ReviewPanelProps) {
  if (!item) {
    return (
      <section className="pane review-panel">
        <header className="pane-head">
          <h2>Review</h2>
        </header>
        <div className="empty">Select a row to review and edit it.</div>
      </section>
    );
  }

  const sourceRefText = formatSourceRef(item);

  return (
    <section className="pane review-panel">
      <header className="pane-head">
        <h2>Review</h2>
        <span className="pane-sub">{item.id}</span>
      </header>

      <div className="review-body">
        <div className="review-meta">
          <span>Method: {item.method}</span>
          <span>Confidence: {item.confidence.toFixed(2)}</span>
          {sourceRefText && <span>Source: {sourceRefText}</span>}
        </div>

        <label className="field">
          <span className="field-label">Evidence text</span>
          <textarea
            className="field-textarea"
            value={item.text}
            onChange={(event) => onChangeText(item.id, event.target.value)}
            spellCheck={false}
          />
        </label>

        <label className="field">
          <span className="field-label">Role</span>
          <select
            className="field-select"
            value={item.role}
            onChange={(event) =>
              onChangeRole(item.id, event.target.value as EvidenceRole)
            }
          >
            {EVIDENCE_ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </label>

        <div className="field">
          <span className="field-label">Review status</span>
          <div className="status-buttons">
            {REVIEW_STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                className={`status-btn status-btn-${status}${
                  item.reviewStatus === status ? " status-btn-active" : ""
                }`}
                onClick={() => onChangeStatus(item.id, status)}
              >
                {STATUS_LABELS[status]}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`safe-flag${
            item.safeForDownstreamUse ? " safe-flag-on" : " safe-flag-off"
          }`}
        >
          {item.safeForDownstreamUse
            ? "✓ Safe for downstream use"
            : "✗ Not safe for downstream use"}
          <span className="safe-note">
            Only <strong>trusted</strong> rows are exported as safe.
          </span>
        </div>

        <label className="field">
          <span className="field-label">Notes</span>
          <textarea
            className="field-textarea field-notes"
            value={item.notes}
            onChange={(event) => onChangeNotes(item.id, event.target.value)}
            placeholder="Reviewer notes…"
            spellCheck={false}
          />
        </label>
      </div>
    </section>
  );
}

function formatSourceRef(item: EvidenceItem): string {
  const ref = item.sourceRef;
  if (!ref) return "";
  const parts: string[] = [];
  if (ref.page != null) parts.push(`page ${ref.page}`);
  if (ref.lineStart != null && ref.lineEnd != null) {
    parts.push(
      ref.lineStart === ref.lineEnd
        ? `line ${ref.lineStart}`
        : `lines ${ref.lineStart}–${ref.lineEnd}`,
    );
  }
  if (parts.length === 0 && ref.region) {
    parts.push(`region ${ref.region.join(", ")}`);
  }
  return parts.join(" · ");
}
