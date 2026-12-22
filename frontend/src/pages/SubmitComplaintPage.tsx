import { FormEvent, useState } from "react";
import type { ComplaintFormValues } from "../types";

type Props = {
  residentName: string;
  onSubmit: (values: ComplaintFormValues) => Promise<boolean>;
  onCancel: () => void;
};

export default function SubmitComplaintPage({ residentName, onSubmit, onCancel }: Props) {
  const initialForm: ComplaintFormValues = {
    title: "",
    description: "",
    location: "",
    category: "Plumbing",
    priority: "Medium",
    resident: residentName,
  };
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (await onSubmit(form)) setForm(initialForm);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="content">
      <div className="page-heading"><div><p>Resident service</p><h1>Submit a complaint</h1></div></div>
      <section className="form-panel">
        <form onSubmit={submit}>
          <label>Complaint title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Brief summary of the issue" /></label>
          <label>Description<textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe the issue and where it is located" /></label>
          <div className="form-grid">
            <label>Location<input required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Building, floor or apartment" /></label>
            <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Plumbing</option><option>Electrical</option><option>HVAC</option><option>Cleaning</option><option>Security</option><option>Other</option></select></label>
            <label>Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as ComplaintFormValues["priority"] })}><option>Low</option><option>Medium</option><option>High</option></select></label>
          </div>
          <div className="form-actions"><button type="button" className="secondary" onClick={onCancel}>Cancel</button><button className="primary" type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit complaint"}</button></div>
        </form>
      </section>
    </div>
  );
}
