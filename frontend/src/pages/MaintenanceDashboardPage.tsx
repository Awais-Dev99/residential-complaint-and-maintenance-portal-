import ComplaintTable from "../components/ComplaintTable";
import StatCard from "../components/StatCard";
import type { Complaint } from "../types";

type Props = {
  complaints: Complaint[];
  onSelect: (complaint: Complaint) => void;
  onViewAll: () => void;
};

export default function MaintenanceDashboardPage({ complaints, onSelect, onViewAll }: Props) {
  const open = complaints.filter((item) => item.status === "Open").length;
  const progress = complaints.filter((item) => item.status === "In Progress").length;
  const resolved = complaints.filter((item) => item.status === "Resolved").length;

  return (
    <div className="content">
      <div className="page-heading"><div><p>Maintenance workspace</p><h1>My work dashboard</h1></div></div>
      <div className="stats">
        <StatCard label="New assignments" value={open} tone="amber" icon="◷" />
        <StatCard label="Currently working" value={progress} tone="blue" icon="↻" />
        <StatCard label="Completed" value={resolved} tone="green" icon="✓" />
        <StatCard label="Assigned to me" value={complaints.length} tone="purple" icon="▤" />
      </div>
      <section className="panel">
        <div className="panel-heading"><h2>My assigned complaints</h2><button onClick={onViewAll}>View queue <span>→</span></button></div>
        <ComplaintTable items={complaints.slice(0, 5)} onSelect={onSelect} />
      </section>
    </div>
  );
}
