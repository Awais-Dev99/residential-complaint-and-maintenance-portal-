export type ComplaintStatus = "Open" | "In Progress" | "Resolved";
export type ComplaintPriority = "Low" | "Medium" | "High";
export type PageView = "dashboard" | "complaints" | "submit" | "staff";
export type AccountRole = "resident" | "administrator" | "maintenance";

export type Account = {
  id: number;
  role: AccountRole;
  username: string;
  name: string;
  initials: string;
  title: string;
  description: string;
  specialties: string[];
};

export type AuthSession = {
  account: Account;
  token: string;
};

export type MaintenanceStaffFormValues = {
  name: string;
  username: string;
  password: string;
  specialties: string[];
};

export type Complaint = {
  id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  resident: string;
  assignee: string | null;
  created_at: string;
};

export type ComplaintComment = {
  id: number;
  complaint_id: number;
  author: string;
  text: string;
  created_at: string;
};

export type ComplaintFormValues = {
  title: string;
  description: string;
  location: string;
  category: string;
  priority: ComplaintPriority;
  resident: string;
};
