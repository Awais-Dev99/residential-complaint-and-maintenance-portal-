import ComplaintTable from "../components/ComplaintTable";
import StatCard from "../components/StatCard";
import type { Complaint } from "../types";

type Props = {
  complaints: Complaint[];
  onSelect: (complaint: Complaint) => void;
  onNewComplaint: () => void;
  onViewAll: () => void;
};

export default function ResidentDashboardPage({ complaints, onSelect, onNewComplaint, onViewAll }: Props) {
  const open = complaints.filter((item) => item.status === "Open").length;
  const progress = complaints.filter((item) => item.status === "In Progress").length;
  const resolved = complaints.filter((item) => item.status === "Resolved").length;

  return (
    <div className="content">
      <div className="page-heading"><div><p>Resident overview</p><h1>My dashboard</h1></div><button className="primary" onClick={onNewComplaint}>＋ New Complaint</button></div>
      <div className="stats">
        <StatCard label="Open complaints" value={open} tone="amber" icon="◷" />
        <StatCard label="In progress" value={progress} tone="blue" icon="↻" />
        <StatCard label="Resolved" value={resolved} tone="green" icon="✓" />
        <StatCard label="My complaints" value={complaints.length} tone="purple" icon="▤" />
      </div>
      <section className="panel">
        <div className="panel-heading"><h2>My recent complaints</h2><button onClick={onViewAll}>View all <span>→</span></button></div>
        <ComplaintTable items={complaints.slice(0, 5)} onSelect={onSelect} />
      </section>
    </div>
  );
}
