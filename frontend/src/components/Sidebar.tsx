import type { Account, PageView } from "../types";

type Props = {
  account: Account;
  view: PageView;
  onNavigate: (view: PageView) => void;
  onLogout: () => void;
};

export default function Sidebar({ account, view, onNavigate, onLogout }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">M</div><span>MaintainX</span></div>
      <nav>
        <button className={view === "dashboard" ? "active" : ""} onClick={() => onNavigate("dashboard")}><span>▦</span> Dashboard</button>
        <button className={view === "complaints" ? "active" : ""} onClick={() => onNavigate("complaints")}><span>▤</span> Complaints</button>
        {account.role === "resident" && <button className={view === "submit" ? "active" : ""} onClick={() => onNavigate("submit")}><span>＋</span> Submit Complaint</button>}
        {account.role === "administrator" && <button className={view === "staff" ? "active" : ""} onClick={() => onNavigate("staff")}><span>♙</span> Staff Accounts</button>}
      </nav>
      <div className="profile">
        <div className="avatar">{account.initials}</div>
        <div><strong>{account.name}</strong><small>{account.title.replace(" account", "")}</small></div>
        <button onClick={onLogout} title="Log out">↪</button>
      </div>
    </aside>
  );
}
