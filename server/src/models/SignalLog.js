import mongoose from "mongoose";

const signalLogSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, index: true },
    source: { type: String, default: "manual_test" },
    headline: { type: String, default: "" },
    content: { type: String, required: true },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier" },
    supplierName: { type: String, default: "Unknown" },
    category: { type: String, default: "general" },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    sentimentScore: { type: Number, default: 0 },
    confidence: { type: Number, default: 0.8 },
    riskScore: { type: Number, default: 0 },
    recommendedActions: [{ type: String }],
    agentTrace: [{ type: String }],
    alertTriggered: { type: Boolean, default: false },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("SignalLog", signalLogSchema);