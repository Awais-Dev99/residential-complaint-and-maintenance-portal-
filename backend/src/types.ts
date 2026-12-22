export type Complaint = {
  id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  priority: "Low" | "Medium" | "High";
  status: "Open" | "In Progress" | "Resolved";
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
