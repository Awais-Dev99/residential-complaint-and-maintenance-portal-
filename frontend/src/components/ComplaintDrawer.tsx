import { FormEvent, useEffect, useState } from "react";
import { getRelevantMaintenanceStaff } from "../accounts";
import { complaintApi } from "../api/complaints";
import type { Account, Complaint, ComplaintComment, ComplaintStatus } from "../types";
import { PriorityBadge, StatusBadge } from "./ComplaintBadges";

type Props = {
  account: Account;
  token: string;
  staff: Account[];
  complaint: Complaint;
  onClose: () => void;
  onUpdated: (complaint: Complaint) => void;
  onDeleted: (id: number) => void;
};

export default function ComplaintDrawer({ account, token, staff, complaint, onClose, onUpdated, onDeleted }: Props) {
  const [comments, setComments] = useState<ComplaintComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const relevantStaff = getRelevantMaintenanceStaff(complaint.category, staff);

  useEffect(() => {
    complaintApi.comments(complaint.id).then(setComments).catch((error: Error) => {
      window.alert(error.message);
    });
  }, [complaint.id]);

  async function updateComplaint(values: { status?: ComplaintStatus; assignee?: string }) {
    try {
      onUpdated(await complaintApi.update(complaint.id, values));
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not update complaint.");
    }
  }

  async function postComment(event: FormEvent) {
    event.preventDefault();
    if (!commentText.trim()) return;
    try {
      const comment = await complaintApi.addComment(complaint.id, commentText, account.name);
      setComments((current) => [...current, comment]);
      setCommentText("");
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not add comment.");
    }
  }

  async function deleteComplaint() {
    if (!window.confirm(`Delete complaint #${String(complaint.id).padStart(4, "0")}?\nThis cannot be undone.`)) return;
    try {
      await complaintApi.delete(complaint.id, token);
      onDeleted(complaint.id);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not delete complaint.");
    }
  }

  return (
    <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <aside className="drawer">
        <div className="drawer-head">
          <div><p>Complaint #{String(complaint.id).padStart(4, "0")}</p><h2>{complaint.title}</h2></div>
          <button onClick={onClose}>×</button>
        </div>
        <div className="drawer-body">
          <div className="detail-badges"><StatusBadge status={complaint.status} /><PriorityBadge priority={complaint.priority} /></div>
          <p className="description">{complaint.description}</p>
          <dl>
            <div><dt>Location</dt><dd>{complaint.location}</dd></div>
            <div><dt>Category</dt><dd>{complaint.category}</dd></div>
            <div><dt>Resident</dt><dd>{complaint.resident}</dd></div>
            <div><dt>Assigned to</dt><dd>{account.role === "administrator"
              ? <select className="assignment-select" value={complaint.assignee || ""} onChange={(event) => updateComplaint({ assignee: event.target.value })}>
                  <option value="">Unassigned</option>
                  {relevantStaff.map((staff) => <option key={staff.name} value={staff.name}>{staff.name} — {staff.specialties.join(", ")}</option>)}
                </select>
              : complaint.assignee || "Unassigned"}</dd></div>
          </dl>
          {account.role === "resident"
            ? <div className="status-control"><span>Status</span><strong>{complaint.status}</strong></div>
            : <label className="status-control">Status
              <select value={complaint.status} onChange={(event) => updateComplaint({ status: event.target.value as ComplaintStatus })}>
                <option>Open</option><option>In Progress</option><option>Resolved</option>
              </select>
            </label>}
          <section className="comments">
            <h3>Comments &amp; history</h3>
            {comments.map((comment) => (
              <div className="comment" key={comment.id}>
                <div className="comment-avatar">{comment.author.slice(0, 2).toUpperCase()}</div>
                <div><strong>{comment.author}</strong><time>{new Date(comment.created_at).toLocaleString()}</time><p>{comment.text}</p></div>
              </div>
            ))}
          </section>
          <form className="comment-form" onSubmit={postComment}>
            <input value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Add an update..." />
            <button>Send</button>
          </form>
          {account.role === "administrator" && <button className="delete-complaint" onClick={deleteComplaint}>Delete complaint</button>}
        </div>
      </aside>
    </div>
  );
}
