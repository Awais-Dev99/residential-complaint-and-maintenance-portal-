import { Router } from "express";
import { pool } from "../database.js";
import { requireAdministrator, requireAuth } from "./auth.js";

const router = Router();

router.get("/", async (_req, res) => {
  const result = await pool.query("SELECT * FROM complaints ORDER BY created_at DESC");
  res.json(result.rows);
});

router.post("/", async (req, res) => {
  const { title, description, location, category, priority, resident } = req.body;
  if (!title || !description || !location || !category || !priority) {
    return res.status(400).json({ error: "Please complete all required fields." });
  }
  const result = await pool.query(
    `INSERT INTO complaints (title, description, location, category, priority, status, resident)
     VALUES ($1,$2,$3,$4,$5,'Open',$6) RETURNING *`,
    [title, description, location, category, priority, resident || "Resident"],
  );
  res.status(201).json(result.rows[0]);
});

router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { status, assignee } = req.body;
  const result = await pool.query(
    `UPDATE complaints SET status = COALESCE($1,status), assignee = COALESCE($2,assignee)
     WHERE id=$3 RETURNING *`,
    [status ?? null, assignee ?? null, id],
  );
  if (!result.rows[0]) return res.status(404).json({ error: "Complaint not found" });
  res.json(result.rows[0]);
});

router.delete("/:id", requireAuth, requireAdministrator, async (req, res) => {
  const result = await pool.query("DELETE FROM complaints WHERE id=$1 RETURNING id", [Number(req.params.id)]);
  if (!result.rows[0]) return res.status(404).json({ error: "Complaint not found." });
  res.status(204).send();
});

router.get("/:id/comments", async (req, res) => {
  const complaintId = Number(req.params.id);
  const result = await pool.query("SELECT * FROM complaint_comments WHERE complaint_id=$1 ORDER BY created_at", [complaintId]);
  res.json(result.rows);
});

router.post("/:id/comments", async (req, res) => {
  const complaintId = Number(req.params.id);
  const { author, text } = req.body;
  if (!text) return res.status(400).json({ error: "Comment text is required." });
  const result = await pool.query(
    "INSERT INTO complaint_comments (complaint_id, author, text) VALUES ($1,$2,$3) RETURNING *",
    [complaintId, author || "Staff", text],
  );
  res.status(201).json(result.rows[0]);
});

export default router;
