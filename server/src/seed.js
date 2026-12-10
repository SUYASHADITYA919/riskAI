import "dotenv/config";
import mongoose from "mongoose";
import Supplier from "./models/Supplier.js";
import Alert from "./models/Alert.js";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/riskai";

const sampleSuppliers = [
  {
    name: "Rotterdam Precision Components",
    code: "SUP-RTM-01",
    tier: 1,
    region: "Europe",
    country: "Netherlands",
    category: "Precision Mechanics",
    components: ["CNC Housings", "Hydraulic Actuators"],
    leadTimeDays: 18,
    safetyStockDays: 8,
    annualSpendUsd: 4200000,
    riskScore: 34,
    status: "healthy",
  },
  {
    name: "Hsinchu Silicon Foundry Ltd",
    code: "SUP-HSN-02",
    tier: 1,
    region: "East Asia",
    country: "Taiwan",
    category: "Semiconductors",
    components: ["Automotive MCUs", "Power ICs"],
    leadTimeDays: 35,
    safetyStockDays: 12,
    annualSpendUsd: 8900000,
    riskScore: 52,
    status: "watch",
  },
  {
    name: "Pune Forgings & Alloys Pvt Ltd",
    code: "SUP-PUN-03",
    tier: 2,
    region: "South Asia",
    country: "India",
    category: "Precision Mechanics",
    components: ["Alloy Castings", "Drive Shafts"],
    leadTimeDays: 14,
    safetyStockDays: 21,
    annualSpendUsd: 2100000,
    isBackupApproved: true,
    riskScore: 22,
    status: "healthy",
  },
  {
    name: "Shenzhen Lithium Cell Works",
    code: "SUP-SZX-04",
    tier: 2,
    region: "East Asia",
    country: "China",
    category: "Battery Materials",
    components: ["LFP Cathode Packs", "BMS Boards"],
    leadTimeDays: 28,
    safetyStockDays: 7,
    annualSpendUsd: 6400000,
    riskScore: 74,
    status: "at_risk",
  },
  {
    name: "Atacama Copper & Minerals SA",
    code: "SUP-ATC-05",
    tier: 3,
    region: "South America",
    country: "Chile",
    category: "Raw Materials",
    components: ["Refined Copper Cathode", "Lithium Carbonate"],
    leadTimeDays: 42,
    safetyStockDays: 15,
    annualSpendUsd: 3700000,
    riskScore: 41,
    status: "watch",
  },
  {
    name: "Monterrey Auto Electronics",
    code: "SUP-MTY-06",
    tier: 1,
    region: "North America",
    country: "Mexico",
    category: "Semiconductors",
    components: ["Sensor Modules", "Wiring Harnesses"],
    leadTimeDays: 10,
    safetyStockDays: 18,
    annualSpendUsd: 5100000,
    isBackupApproved: true,
    riskScore: 19,
    status: "healthy",
  },
];

async function run() {
  await mongoose.connect(MONGODB_URI);
  await Supplier.deleteMany({});
  await Alert.deleteMany({});

  const inserted = await Supplier.insertMany(sampleSuppliers);
  await Alert.create({
    eventId: "seed-evt-001",
    supplierId: inserted[3]._id,
    supplierName: inserted[3].name,
    tier: 2,
    category: "logistics_climate",
    severity: "high",
    riskScore: 74,
    summary: "Typhoon warning and customs backlog at Shenzhen ports delaying LFP cathode shipments by 9 days.",
    recommendedActions: [
      "Draw down 7-day buffer stock at assembly plant",
      "Expedite air-freight batch for critical BMS boards",
    ],
    agentTrace: [
      "Checked supplier profile: Shenzhen Lithium Cell Works (Tier 2, 7 days safety stock)",
      "Detected safety stock < 9-day delay -> elevated to high severity",
    ],
    status: "open",
  });

  console.log(`Seeded ${inserted.length} suppliers and 1 initial alert.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});