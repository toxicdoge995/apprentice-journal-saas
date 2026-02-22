// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pkg from "pg";

dotenv.config();
const { Pool } = pkg;

// Connect to Postgres
const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // e.g. "postgresql://user:password@localhost:4000/apprentice_journal"
});

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("Apprentice Journal API is running ✅");
});

// Add entry
app.post("/entries", async (req, res) => {
  const { user_id, content } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO entries (user_id, content) VALUES ($1, $2) RETURNING *",
      [user_id, content]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error saving entry");
  }
});

// Get entries by user
app.get("/entries/:user_id", async (req, res) => {
  const { user_id } = req.params;
  try {
    const result = await pool.query(
      "SELECT * FROM entries WHERE user_id = $1 ORDER BY created_at DESC",
      [user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching entries");
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});