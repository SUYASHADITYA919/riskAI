import express from "express";
import Supplier from "../models/Supplier.js";

const router = express.Router();

// GET /api/suppliers?tier=1&search=rotterdam
router.get("/", async (req, res) => {
  try {
    const { tier, status, search } = req.query;
    const filter = {};
    if (tier) filter.tier = Number(tier);
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { region: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } },
        { components: { $regex: search, $options: "i" } },
      ];
    }

    const suppliers = await Supplier.find(filter).sort({ riskScore: -1 });
    res.json(suppliers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/suppliers/backups?category=Semiconductors&excludeRegion=Europe
router.get("/backups", async (req, res) => {
  try {
    const { category, excludeRegion } = req.query;
    const filter = { riskScore: { $lt: 45 } };
    if (category) filter.category = { $regex: category, $options: "i" };
    if (excludeRegion) filter.region = { $ne: excludeRegion };

    const backups = await Supplier.find(filter).sort({ riskScore: 1 }).limit(5);
    res.json(backups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/suppliers/:id
router.get("/:id", async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ error: "Supplier not found" });
    res.json(supplier);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/suppliers
router.post("/", async (req, res) => {
  try {
    const created = await Supplier.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;