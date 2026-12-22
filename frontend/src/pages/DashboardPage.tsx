import ComplaintTable from "../components/ComplaintTable";
import StatCard from "../components/StatCard";
import type { Complaint } from "../types";

type Props = {
  complaints: Complaint[];
  onSelect: (complaint: Complaint) => void;
  onNewComplaint: () => void;
  onViewAll: () => void;
};

export default function DashboardPage({ complaints, onSelect, onNewComplaint, onViewAll }: Props) {
  const counts = {
    open: complaints.filter((item) => item.status === "Open").length,
    progress: complaints.filter((item) => item.status === "In Progress").length,
    resolved: complaints.filter((item) => item.status === "Resolved").length,
  };

  return (
    <div className="content">
      <div className="page-heading"><div><p>Overview</p><h1>Dashboard</h1></div><button className="primary" onClick={onNewComplaint}>＋ New Complaint</button></div>
      <div className="stats">
        <StatCard label="Open complaints" value={counts.open} tone="amber" icon="◷" />
        <StatCard label="In progress" value={counts.progress} tone="blue" icon="↻" />
        <StatCard label="Resolved" value={counts.resolved} tone="green" icon="✓" />
        <StatCard label="Total complaints" value={complaints.length} tone="purple" icon="▤" />
      </div>
      <section className="panel">
        <div className="panel-heading"><h2>Recent complaints</h2><button onClick={onViewAll}>View all <span>→</span></button></div>
        <ComplaintTable items={complaints.slice(0, 5)} onSelect={onSelect} />
      </section>
    </div>
  );
}
