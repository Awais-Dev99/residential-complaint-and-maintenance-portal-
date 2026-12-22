import type { Account, AuthSession, MaintenanceStaffFormValues } from "../types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function authorized(token: string): RequestInit {
  return { headers: { Authorization: `Bearer ${token}` } };
}

export const authApi = {
  register: (values: { name: string; username: string; password: string }) =>
    request<AuthSession>("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  login: (username: string, password: string, authority: boolean) =>
    request<AuthSession>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, authority }),
    }),
  listMaintenance: (token: string) =>
    request<Account[]>("/api/auth/maintenance", authorized(token)),
  createMaintenance: (token: string, values: MaintenanceStaffFormValues) =>
    request<Account>("/api/auth/maintenance", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(values),
    }),
  deleteMaintenance: (token: string, id: number) =>
    request<void>(`/api/auth/maintenance/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }),
};
