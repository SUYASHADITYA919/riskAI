import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import supplierRoutes from "./routes/suppliers.js";
import alertRoutes from "./routes/alerts.js";
import internalRoutes from "./routes/internal.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "riskai-express" });
});

app.use("/api/suppliers", supplierRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/internal", internalRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/riskai";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected:", MONGODB_URI);
    app.listen(PORT, () =>
      console.log(`Express API running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });