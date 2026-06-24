import type { ReviewStatus } from "../types";
import { STATUS_LABELS } from "../types";

type StatusBadgeProps = {
  status: ReviewStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>;
}
