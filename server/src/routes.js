import express from "express";
import { runQuery } from "./db.js";
import { queries } from "./queries.js";

const router = express.Router();

function safeRecord(record) {
  return record.toObject();
}

router.get("/health", async (_req, res) => {
  try {
    const rows = await runQuery("RETURN 1 AS ok");
    res.json({ status: "ok", database: rows[0]?.get("ok") === 1 });
  } catch (error) {
    res.status(503).json({ status: "error", message: "CognoDB is unreachable." });
  }
});

router.get("/skills", async (_req, res) => {
  try {
    const rows = await runQuery(queries.skills);
    res.json(rows.map(r => safeRecord(r)));
  } catch {
    res.status(500).json({ message: "Unable to load skills." });
  }
});

router.get("/roles", async (_req, res) => {
  try {
    const rows = await runQuery(queries.roles);
    res.json(rows.map(r => safeRecord(r)));
  } catch {
    res.status(500).json({ message: "Unable to load roles." });
  }
});

router.get("/locations", async (_req, res) => {
  try {
    const rows = await runQuery(queries.locations);
    res.json(rows.map(r => safeRecord(r)));
  } catch {
    res.status(500).json({ message: "Unable to load locations." });
  }
});

router.get("/candidates", async (req, res) => {
  const skill = String(req.query.skill || "").trim();
  const role = String(req.query.role || "").trim();
  const location = String(req.query.location || "").trim();

  try {
    const rows = await runQuery(queries.candidates, {
      skill,
      role,
      location,
      limit: 50
    });
    res.json(rows.map(r => safeRecord(r)));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to search candidates." });
  }
});

router.get("/candidates/:id", async (req, res) => {
  try {
    const rows = await runQuery(queries.candidateById, { id: req.params.id });
    if (!rows.length) {
      return res.status(404).json({ message: "Candidate not found." });
    }
    res.json(safeRecord(rows[0]));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to load candidate." });
  }
});

router.get("/insights/skill/:skill", async (req, res) => {
  try {
    const rows = await runQuery(queries.skillInsight, { skill: req.params.skill });
    res.json(rows.map(r => safeRecord(r)));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to run graph insight." });
  }
});

export default router;
