import type { Complaint } from "../types";
import { PriorityBadge, StatusBadge } from "./ComplaintBadges";

type Props = {
  items: Complaint[];
  onSelect: (item: Complaint) => void;
};

export default function ComplaintTable({ items, onSelect }: Props) {
  if (!items.length) return <div className="empty-state">No complaints found.</div>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Complaint</th><th>Location</th><th>Category</th><th>Priority</th><th>Status</th><th>Assigned to</th><th></th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} onClick={() => onSelect(item)}>
              <td><strong>{item.title}</strong><small>#{String(item.id).padStart(4, "0")}</small></td>
              <td>{item.location}</td><td>{item.category}</td>
              <td><PriorityBadge priority={item.priority} /></td>
              <td><StatusBadge status={item.status} /></td>
              <td>{item.assignee || <span className="muted">Unassigned</span>}</td><td>›</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
