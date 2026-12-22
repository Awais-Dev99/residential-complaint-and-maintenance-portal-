import { FormEvent, useState } from "react";
import type { Account, MaintenanceStaffFormValues } from "../types";

type Props = {
  staff: Account[];
  onCreate: (values: MaintenanceStaffFormValues) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
};

const specialties = ["Plumbing", "Electrical", "HVAC", "Cleaning", "Security"];

export default function StaffManagementPage({ staff, onCreate, onDelete }: Props) {
  const [form, setForm] = useState<MaintenanceStaffFormValues>({ name: "", username: "", password: "", specialties: [] });
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (await onCreate(form)) setForm({ name: "", username: "", password: "", specialties: [] });
    } finally {
      setSubmitting(false);
    }
  }

  function toggleSpecialty(specialty: string) {
    setForm((current) => ({
      ...current,
      specialties: current.specialties.includes(specialty)
        ? current.specialties.filter((item) => item !== specialty)
        : [...current.specialties, specialty],
    }));
  }

  return (
    <div className="content">
      <div className="page-heading"><div><p>Administrator tools</p><h1>Maintenance staff accounts</h1></div></div>
      <div className="staff-layout">
        <section className="form-panel staff-form">
          <form onSubmit={submit}>
            <h2>Create staff account</h2>
            <label>Full name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label>Username<input required value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} /></label>
            <label>Password<input required type="password" minLength={6} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
            <fieldset><legend>Specialties</legend>{specialties.map((specialty) =>
              <label key={specialty}><input type="checkbox" checked={form.specialties.includes(specialty)} onChange={() => toggleSpecialty(specialty)} />{specialty}</label>,
            )}</fieldset>
            <button className="primary" disabled={submitting || !form.specialties.length}>{submitting ? "Creating..." : "Create account"}</button>
          </form>
        </section>
        <section className="panel staff-list">
          <div className="panel-heading"><h2>Current maintenance staff</h2><span>{staff.length} accounts</span></div>
          {staff.map((item) => <article key={item.id}>
            <div className="account-avatar">{item.initials}</div>
            <div><strong>{item.name}</strong><span>@{item.username} · {item.specialties.join(", ")}</span></div>
            <button onClick={() => void onDelete(item.id)}>Delete</button>
          </article>)}
          {!staff.length && <div className="empty-state">No maintenance staff accounts.</div>}
        </section>
      </div>
    </div>
  );
}
