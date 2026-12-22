import "dotenv/config";
import cors from "cors";
import express from "express";
import complaintsRouter from "./routes/complaints.js";
import authRouter from "./routes/auth.js";
import { initializeDatabase } from "./database.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/complaints", complaintsRouter);
app.use("/api/auth", authRouter);

const port = Number(process.env.PORT || 4000);
initializeDatabase()
  .then(() => app.listen(port, () => console.log(`MaintainX API running at http://localhost:${port}`)))
  .catch((error) => {
    console.error("Database initialization failed:", error);
    process.exitCode = 1;
  });
