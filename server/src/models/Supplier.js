import mongoose from "mongoose";

const riskHistorySchema = new mongoose.Schema(
  {
    score: { type: Number, required: true },
    category: { type: String, default: "general" },
    reason: { type: String, required: true },
    recordedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true },
    tier: { type: Number, enum: [1, 2, 3], required: true },
    region: { type: String, required: true },
    country: { type: String, required: true },
    category: { type: String, required: true },
    components: [{ type: String }],
    leadTimeDays: { type: Number, default: 14 },
    safetyStockDays: { type: Number, default: 10 },
    annualSpendUsd: { type: Number, default: 500000 },
    isBackupApproved: { type: Boolean, default: false },
    riskScore: { type: Number, min: 0, max: 100, default: 20 },
    status: {
      type: String,
      enum: ["healthy", "watch", "at_risk", "critical"],
      default: "healthy",
    },
    lastEvaluatedAt: { type: Date, default: Date.now },
    riskHistory: [riskHistorySchema],
  },
  { timestamps: true }
);

export default mongoose.model("Supplier", supplierSchema);