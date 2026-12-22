import pg from "pg";
import { seedComplaints } from "./seedData.js";
import { hashPassword } from "./utils/auth.js";

const { Pool } = pg;
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function initializeDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required. Copy backend/.env.example to backend/.env and configure PostgreSQL.");
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS complaints (
      id SERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL,
      location TEXT NOT NULL, category TEXT NOT NULL,
      priority TEXT NOT NULL, status TEXT NOT NULL, resident TEXT NOT NULL,
      assignee TEXT, created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS complaint_comments (
      id SERIAL PRIMARY KEY, complaint_id INTEGER REFERENCES complaints(id) ON DELETE CASCADE,
      author TEXT NOT NULL, text TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS accounts (
      id SERIAL PRIMARY KEY, role TEXT NOT NULL CHECK (role IN ('resident','administrator','maintenance')),
      username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, name TEXT NOT NULL,
      initials TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL,
      specialties TEXT NOT NULL DEFAULT '[]', created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS auth_tokens (
      token TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  const seedAccounts = [
    ["administrator", "admin", "admin123", "Sarah Khan", "SK", "Administrator account", "Manage complaints and maintenance staff.", "[]"],
    ["maintenance", "usman", "staff123", "Usman Khan", "UK", "Maintenance staff account", "Plumbing and cleaning assignments.", '["Plumbing","Cleaning"]'],
    ["maintenance", "bilal", "staff123", "Bilal Raza", "BR", "Maintenance staff account", "Electrical, HVAC, and security assignments.", '["Electrical","HVAC","Security"]'],
  ];
  for (const [role, username, password, name, initials, title, description, specialties] of seedAccounts) {
    await pool.query(
      `INSERT INTO accounts (role, username, password_hash, name, initials, title, description, specialties)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (username) DO NOTHING`,
      [role, username, hashPassword(password), name, initials, title, description, specialties],
    );
  }
  const count = await pool.query("SELECT COUNT(*)::int AS count FROM complaints");
  if (count.rows[0].count === 0) {
    for (const complaint of seedComplaints) {
      await pool.query(
        `INSERT INTO complaints (title, description, location, category, priority, status, resident, assignee, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [complaint.title, complaint.description, complaint.location, complaint.category, complaint.priority, complaint.status, complaint.resident, complaint.assignee, complaint.created_at],
      );
    }
  }
}
