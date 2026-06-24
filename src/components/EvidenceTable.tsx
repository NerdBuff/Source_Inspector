import type { EvidenceItem, ReviewStatus } from "../types";
import { REVIEW_STATUSES, ROLE_LABELS, STATUS_LABELS } from "../types";
import { StatusBadge } from "./StatusBadge";

export type StatusFilter = ReviewStatus | "all";

type EvidenceTableProps = {
  items: EvidenceItem[]; // already filtered for display
  counts: Record<StatusFilter, number>;
  filter: StatusFilter;
  selectedId: string | null;
  onFilter: (filter: StatusFilter) => void;
  onSelect: (id: string) => void;
};

const FILTERS: StatusFilter[] = ["all", ...REVIEW_STATUSES];

export function EvidenceTable({
  items,
  counts,
  filter,
  selectedId,
  onFilter,
  onSelect,
}: EvidenceTableProps) {
  return (
    <section className="pane evidence-table">
      <header className="pane-head">
        <h2>Evidence rows</h2>
        <span className="pane-sub">{counts.all} total</span>
      </header>

      <div className="filter-bar">
        {FILTERS.map((value) => (
          <button
            key={value}
            type="button"
            className={`chip${filter === value ? " chip-active" : ""}`}
            onClick={() => onFilter(value)}
          >
            {value === "all" ? "All" : STATUS_LABELS[value]}
            <span className="chip-count">{counts[value]}</span>
          </button>
        ))}
      </div>

      {counts.all === 0 ? (
        <div className="empty">
          No evidence yet. Load a source and process it.
        </div>
      ) : items.length === 0 ? (
        <div className="empty">No rows match this filter.</div>
      ) : (
        <ul className="rows">
          {items.map((item) => (
            <li
              key={item.id}
              className={`row${item.id === selectedId ? " row-active" : ""}`}
              onClick={() => onSelect(item.id)}
            >
              <div className="row-top">
                <StatusBadge status={item.reviewStatus} />
                <span className="row-role">{ROLE_LABELS[item.role]}</span>
                {item.safeForDownstreamUse && (
                  <span className="row-safe" title="Safe for downstream use">
                    ✓ safe
                  </span>
                )}
              </div>
              <div className="row-text">{item.text}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
