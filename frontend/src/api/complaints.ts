import type {
  Complaint,
  ComplaintComment,
  ComplaintFormValues,
  ComplaintStatus,
} from "../types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const complaintApi = {
  list: () => request<Complaint[]>("/api/complaints"),
  create: (values: ComplaintFormValues) =>
    request<Complaint>("/api/complaints", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  update: (id: number, values: { status?: ComplaintStatus; assignee?: string }) =>
    request<Complaint>(`/api/complaints/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  delete: (id: number, token: string) =>
    request<void>(`/api/complaints/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }),
  comments: (id: number) =>
    request<ComplaintComment[]>(`/api/complaints/${id}/comments`),
  addComment: (id: number, text: string, author: string) =>
    request<ComplaintComment>(`/api/complaints/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, text }),
    }),
};
