import ComplaintTable from "../components/ComplaintTable";
import StatCard from "../components/StatCard";
import type { Complaint } from "../types";

type Props = {
  complaints: Complaint[];
  onSelect: (complaint: Complaint) => void;
  onViewAll: () => void;
};

export default function AdministratorDashboardPage({ complaints, onSelect, onViewAll }: Props) {
  const open = complaints.filter((item) => item.status === "Open").length;
  const progress = complaints.filter((item) => item.status === "In Progress").length;
  const unassigned = complaints.filter((item) => !item.assignee).length;

  return (
    <div className="content">
      <div className="page-heading"><div><p>Administration</p><h1>Operations dashboard</h1></div></div>
      <div className="stats">
        <StatCard label="Open complaints" value={open} tone="amber" icon="◷" />
        <StatCard label="In progress" value={progress} tone="blue" icon="↻" />
        <StatCard label="Unassigned" value={unassigned} tone="purple" icon="◎" />
        <StatCard label="All complaints" value={complaints.length} tone="green" icon="▤" />
      </div>
      <section className="panel">
        <div className="panel-heading"><h2>Live complaint queue</h2><button onClick={onViewAll}>Manage all <span>→</span></button></div>
        <ComplaintTable items={complaints.slice(0, 5)} onSelect={onSelect} />
      </section>
    </div>
  );
}
