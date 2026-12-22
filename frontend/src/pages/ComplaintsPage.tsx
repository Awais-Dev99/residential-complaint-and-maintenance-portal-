import ComplaintTable from "../components/ComplaintTable";
import type { Complaint } from "../types";

type Props = {
  complaints: Complaint[];
  onSelect: (complaint: Complaint) => void;
  onNewComplaint: () => void;
  canSubmit: boolean;
};

export default function ComplaintsPage({ complaints, onSelect, onNewComplaint, canSubmit }: Props) {
  return (
    <div className="content">
      <div className="page-heading"><div><p>Management</p><h1>Complaints</h1></div>{canSubmit && <button className="primary" onClick={onNewComplaint}>＋ New Complaint</button>}</div>
      <section className="panel"><ComplaintTable items={complaints} onSelect={onSelect} /></section>
    </div>
  );
}
