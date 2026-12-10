import express from "express";
import Alert from "../models/Alert.js";
import Supplier from "../models/Supplier.js";
import SignalLog from "../models/SignalLog.js";

const router = express.Router();

// GET /api/alerts
router.get("/", async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const alerts = await Alert.find(filter).sort({ createdAt: -1 }).limit(50);
    res.json(alerts);
  } catch (err) {
    next(err);
  }
});

// GET /api/alerts/signals
router.get("/signals", async (_req, res, next) => {
  try {
    const logs = await SignalLog.find().sort({ processedAt: -1 }).limit(30);
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/alerts/:id/status
router.patch("/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await Alert.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Alert not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// POST /api/alerts/analyze-signal (React UI -> forwards to Python FastAPI)
router.post("/analyze-signal", async (req, res, next) => {
  try {
    const { headline, content, source = "ui_simulator", supplierId } = req.body;
    const suppliers = await Supplier.find({}, "name tier _id");
    const target = supplierId
      ? suppliers.find((s) => s._id.toString() === supplierId)
      : null;

    const pyUrl = process.env.AGENT_SERVICE_URL || "http://localhost:8000";
    const response = await fetch(`${pyUrl}/agents/process-signal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        headline,
        content,
        source,
        supplier_id: target ? target._id.toString() : null,
        supplier_tier: target ? target.tier : 2,
        known_suppliers: suppliers.map((s) => s.name),
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(502).json({ error: "Agent service error", details: text });
    }

    const result = await response.json();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;