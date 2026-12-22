import { useEffect, useMemo, useState } from "react";
import { authApi } from "./api/auth";
import { complaintApi } from "./api/complaints";
import ComplaintDrawer from "./components/ComplaintDrawer";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import AccountPage from "./pages/AccountPage";
import AdministratorDashboardPage from "./pages/AdministratorDashboardPage";
import ComplaintsPage from "./pages/ComplaintsPage";
import MaintenanceDashboardPage from "./pages/MaintenanceDashboardPage";
import ResidentDashboardPage from "./pages/ResidentDashboardPage";
import StaffManagementPage from "./pages/StaffManagementPage";
import SubmitComplaintPage from "./pages/SubmitComplaintPage";
import type { Account, AuthSession, Complaint, ComplaintFormValues, MaintenanceStaffFormValues, PageView } from "./types";

export default function App() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [view, setView] = useState<PageView>("dashboard");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const stored = window.localStorage.getItem("maintainx-session");
      return stored ? JSON.parse(stored) as AuthSession : null;
    } catch {
      window.localStorage.removeItem("maintainx-session");
      return null;
    }
  });
  const [maintenanceStaff, setMaintenanceStaff] = useState<Account[]>([]);
  const account = session?.account ?? null;

  async function loadComplaints() {
    try {
      setComplaints(await complaintApi.list());
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load complaints.");
    }
  }

  useEffect(() => { void loadComplaints(); }, []);

  async function loadMaintenanceStaff() {
    if (!session || session.account.role !== "administrator") return;
    try {
      setMaintenanceStaff(await authApi.listMaintenance(session.token));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load maintenance staff.");
    }
  }

  useEffect(() => {
    if (session?.account.role === "administrator") void loadMaintenanceStaff();
  }, [session]);

  const accountComplaints = useMemo(() => {
    if (!account) return [];
    if (account.role === "resident") return complaints.filter((item) => item.resident === account.name);
    if (account.role === "maintenance") return complaints.filter((item) => item.assignee === account.name);
    return complaints;
  }, [account, complaints]);

  const filteredComplaints = useMemo(() => accountComplaints.filter((item) =>
    `${item.title} ${item.location} ${item.category}`.toLowerCase().includes(search.toLowerCase()),
  ), [accountComplaints, search]);

  function handleAuthenticated(nextSession: AuthSession) {
    window.localStorage.setItem("maintainx-session", JSON.stringify(nextSession));
    setSession(nextSession);
    setView("dashboard");
    setSearch("");
  }

  function logout() {
    window.localStorage.removeItem("maintainx-session");
    setSession(null);
    setSelected(null);
    setView("dashboard");
  }

  async function createMaintenanceStaff(values: MaintenanceStaffFormValues) {
    if (!session) return false;
    try {
      const created = await authApi.createMaintenance(session.token, values);
      setMaintenanceStaff((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
      setError("");
      return true;
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create staff account.");
      return false;
    }
  }

  async function deleteMaintenanceStaff(id: number) {
    if (!session) return false;
    try {
      await authApi.deleteMaintenance(session.token, id);
      setMaintenanceStaff((current) => current.filter((item) => item.id !== id));
      setError("");
      return true;
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete staff account.");
      return false;
    }
  }

  async function submitComplaint(values: ComplaintFormValues) {
    try {
      await complaintApi.create(values);
      await loadComplaints();
      setView("complaints");
      return true;
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit complaint.");
      return false;
    }
  }

  function handleUpdated(updated: Complaint) {
    setSelected(updated);
    setComplaints((current) => current.map((item) => item.id === updated.id ? updated : item));
  }

  function handleDeleted(id: number) {
    setComplaints((current) => current.filter((item) => item.id !== id));
    setSelected(null);
  }

  if (!account || !session) return <AccountPage onAuthenticated={handleAuthenticated} />;

  return (
    <div className="app-shell">
      <Sidebar account={account} view={view} onNavigate={setView} onLogout={logout} />
      <main>
        <TopBar account={account} search={search} onSearch={setSearch} />
        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError("")}>×</button></div>}
        {view === "dashboard" && account.role === "resident" && <ResidentDashboardPage complaints={accountComplaints} onSelect={setSelected} onNewComplaint={() => setView("submit")} onViewAll={() => setView("complaints")} />}
        {view === "dashboard" && account.role === "administrator" && <AdministratorDashboardPage complaints={accountComplaints} onSelect={setSelected} onViewAll={() => setView("complaints")} />}
        {view === "dashboard" && account.role === "maintenance" && <MaintenanceDashboardPage complaints={accountComplaints} onSelect={setSelected} onViewAll={() => setView("complaints")} />}
        {view === "complaints" && <ComplaintsPage complaints={filteredComplaints} onSelect={setSelected} onNewComplaint={() => setView("submit")} canSubmit={account.role === "resident"} />}
        {view === "submit" && account.role === "resident" && <SubmitComplaintPage residentName={account.name} onSubmit={submitComplaint} onCancel={() => setView("dashboard")} />}
        {view === "staff" && account.role === "administrator" && <StaffManagementPage staff={maintenanceStaff} onCreate={createMaintenanceStaff} onDelete={deleteMaintenanceStaff} />}
      </main>
      {selected && <ComplaintDrawer account={account} token={session.token} staff={maintenanceStaff} complaint={selected} onClose={() => setSelected(null)} onUpdated={handleUpdated} onDeleted={handleDeleted} />}
    </div>
  );
}
