import { randomBytes } from "crypto";
import { Router, type Request, type Response, type NextFunction } from "express";
import { pool } from "../database.js";
import { hashPassword, verifyPassword } from "../utils/auth.js";

type AuthenticatedRequest = Request & { account?: { id: number; role: string } };

function serializeAccount(row: any) {
  return {
    id: row.id,
    role: row.role,
    username: row.username,
    name: row.name,
    initials: row.initials,
    title: row.title,
    description: row.description,
    specialties: JSON.parse(row.specialties || "[]") as string[],
  };
}

async function createSession(accountId: number) {
  const token = randomBytes(32).toString("hex");
  await pool.query("INSERT INTO auth_tokens (token, account_id) VALUES ($1,$2)", [token, accountId]);
  return token;
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Please log in." });
  const result = await pool.query(
    `SELECT accounts.id, accounts.role FROM auth_tokens
     JOIN accounts ON accounts.id = auth_tokens.account_id WHERE token=$1`,
    [token],
  );
  if (!result.rows[0]) return res.status(401).json({ error: "Your session has expired." });
  req.account = result.rows[0];
  next();
}

export function requireAdministrator(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.account?.role !== "administrator") {
    return res.status(403).json({ error: "Administrator access required." });
  }
  next();
}

const router = Router();

router.post("/register", async (req, res) => {
  const { name, username, password } = req.body;
  if (!name || !username || !password || password.length < 6) {
    return res.status(400).json({ error: "Name, username, and a 6-character password are required." });
  }
  const normalizedUsername = String(username).trim().toLowerCase();
  const initials = String(name).trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  try {
    const result = await pool.query(
      `INSERT INTO accounts (role, username, password_hash, name, initials, title, description, specialties)
       VALUES ('resident',$1,$2,$3,$4,'Resident account','Submit and track your complaints.','[]') RETURNING *`,
      [normalizedUsername, hashPassword(password), name.trim(), initials],
    );
    const account = serializeAccount(result.rows[0]);
    res.status(201).json({ account, token: await createSession(account.id) });
  } catch (error: any) {
    if (error?.code === "23505") return res.status(409).json({ error: "That username is already in use." });
    throw error;
  }
});

router.post("/login", async (req, res) => {
  const { username, password, authority } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Username and password are required." });
  const result = await pool.query("SELECT * FROM accounts WHERE username=$1", [String(username).trim().toLowerCase()]);
  const row = result.rows[0];
  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: "Incorrect username or password." });
  }
  if (authority && row.role === "resident") return res.status(403).json({ error: "Use the resident login for this account." });
  if (!authority && row.role !== "resident") return res.status(403).json({ error: "Use the authority login for this account." });
  const account = serializeAccount(row);
  res.json({ account, token: await createSession(account.id) });
});

router.get("/maintenance", requireAuth, requireAdministrator, async (_req, res) => {
  const result = await pool.query("SELECT * FROM accounts WHERE role='maintenance' ORDER BY name");
  res.json(result.rows.map(serializeAccount));
});

router.post("/maintenance", requireAuth, requireAdministrator, async (req, res) => {
  const { name, username, password, specialties } = req.body;
  if (!name || !username || !password || password.length < 6 || !Array.isArray(specialties) || !specialties.length) {
    return res.status(400).json({ error: "Name, username, 6-character password, and specialties are required." });
  }
  const normalizedUsername = String(username).trim().toLowerCase();
  const initials = String(name).trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  try {
    const result = await pool.query(
      `INSERT INTO accounts (role, username, password_hash, name, initials, title, description, specialties)
       VALUES ('maintenance',$1,$2,$3,$4,'Maintenance staff account',$5,$6) RETURNING *`,
      [normalizedUsername, hashPassword(password), name.trim(), initials, `${specialties.join(", ")} assignments.`, JSON.stringify(specialties)],
    );
    res.status(201).json(serializeAccount(result.rows[0]));
  } catch (error: any) {
    if (error?.code === "23505") return res.status(409).json({ error: "That username is already in use." });
    throw error;
  }
});

router.delete("/maintenance/:id", requireAuth, requireAdministrator, async (req, res) => {
  const result = await pool.query("DELETE FROM accounts WHERE id=$1 AND role='maintenance' RETURNING id", [Number(req.params.id)]);
  if (!result.rows[0]) return res.status(404).json({ error: "Maintenance staff account not found." });
  res.status(204).send();
});

export default router;
