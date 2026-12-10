import express from "express";
import Supplier from "../models/Supplier.js";
import Alert from "../models/Alert.js";
import SignalLog from "../models/SignalLog.js";
import { verifyAgentSecret } from "../middleware/verifyAgentSecret.js";

const router = express.Router();

function scoreToStatus(score) {
  if (score >= 80) return "critical";
  if (score >= 60) return "at_risk";
  if (score >= 40) return "watch";
  return "healthy";
}

router.post("/risk-update", verifyAgentSecret, async (req, res, next) => {
  try {
    const { event, recommended_actions = [], agent_trace = [] } = req.body;

    if (!event || !event.event_id) {
      return res.status(400).json({ error: "Missing required event payload" });
    }

    let supplier = null;
    if (event.supplier_id) {
      supplier = await Supplier.findById(event.supplier_id);
    }
    if (!supplier && event.supplier_name) {
      supplier = await Supplier.findOne({
        name: { $regex: event.supplier_name, $options: "i" },
      });
    }

    if (supplier) {
      supplier.riskScore = event.risk_score;
      supplier.status = scoreToStatus(event.risk_score);
      supplier.lastEvaluatedAt = new Date();
      supplier.riskHistory.push({
        score: event.risk_score,
        category: event.category,
        reason: event.summary,
        recordedAt: new Date(),
      });
      if (supplier.riskHistory.length > 50) {
        supplier.riskHistory = supplier.riskHistory.slice(-50);
      }
      await supplier.save();
    }

    let alert = null;
    if (event.risk_score >= 60) {
      alert = await Alert.create({
        eventId: event.event_id,
        supplierId: supplier?._id,
        supplierName: supplier?.name || event.supplier_name,
        tier: supplier?.tier || event.tier || 2,
        category: event.category,
        severity: event.severity,
        riskScore: event.risk_score,
        summary: event.summary,
        recommendedActions: recommended_actions,
        agentTrace: agent_trace,
        status: "open",
      });
    }

    const signalLog = await SignalLog.create({
      eventId: event.event_id,
      source: event.source || "agent_pipeline",
      headline: event.headline || "",
      content: event.content || event.summary || "",
      supplierId: supplier?._id,
      supplierName: supplier?.name || event.supplier_name,
      category: event.category,
      severity: event.severity,
      sentimentScore: event.sentiment_score ?? 0,
      confidence: event.confidence ?? 0.8,
      riskScore: event.risk_score,
      recommendedActions: recommended_actions,
      agentTrace: agent_trace,
      alertTriggered: Boolean(alert),
    });

    res.json({
      ok: true,
      matchedSupplier: supplier?.name || null,
      alertCreated: Boolean(alert),
      alertId: alert?._id || null,
      signalLogId: signalLog._id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;