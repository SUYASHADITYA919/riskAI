import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    eventId: { type: String, index: true },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier" },
    supplierName: { type: String, required: true },
    tier: { type: Number, default: 2 },
    category: { type: String, required: true },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      required: true,
    },
    riskScore: { type: Number, required: true },
    summary: { type: String, required: true },
    recommendedActions: [{ type: String }],
    agentTrace: [{ type: String }],
    status: {
      type: String,
      enum: ["open", "acknowledged", "mitigated"],
      default: "open",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Alert", alertSchema);