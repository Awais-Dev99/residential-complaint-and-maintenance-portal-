import type { Complaint, ComplaintComment } from "./types.js";

export const seedComplaints: Complaint[] = [
  { id: 1, title: "Water leakage near lift", description: "Continuous water leak from the ceiling beside Lift B.", location: "Building A - 3rd Floor", category: "Plumbing", priority: "High", status: "In Progress", resident: "Awais Ahmed", assignee: "Usman Khan", created_at: "2026-12-16T08:30:00.000Z" },
  { id: 2, title: "Lobby light flickering", description: "The main lobby lights flicker throughout the evening.", location: "Building B - Ground Floor", category: "Electrical", priority: "Medium", status: "Open", resident: "Jasim Younis", assignee: null, created_at: "2026-12-15T16:10:00.000Z" },
  { id: 3, title: "AC not cooling", description: "Apartment AC has stopped cooling effectively.", location: "Building C - Apartment 204", category: "HVAC", priority: "High", status: "Resolved", resident: "Talha Zaheer Malik", assignee: "Bilal Raza", created_at: "2026-12-14T11:20:00.000Z" },
];

export const seedComments: ComplaintComment[] = [
  { id: 1, complaint_id: 1, author: "Usman Khan", text: "Plumber has been assigned and is inspecting the pipe.", created_at: "2026-12-16T09:15:00.000Z" },
];
