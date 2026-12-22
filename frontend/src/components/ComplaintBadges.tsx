import type { ComplaintPriority, ComplaintStatus } from "../types";

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  return <span className={`badge status-${status.toLowerCase().replace(" ", "-")}`}><i />{status}</span>;
}

export function PriorityBadge({ priority }: { priority: ComplaintPriority }) {
  return <span className={`badge priority-${priority.toLowerCase()}`}>{priority}</span>;
}
