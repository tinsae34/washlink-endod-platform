// Import statements using ES Modules
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";

import { connectDB, sequelize } from "./config/dbConnect.js";
import shopperRoutes from "./routes/shopperRoutes.js";
import shopperProductRoutes from "./routes/shopperProductRoutes.js";
import paymentRoutes from "./routes/ShoperPaymentRoutes.js";

// Import models so Sequelize is aware of them before syncing
import "./models/Shopper.js";
import "./models/shopperProduct.js";
import "./models/ShopperPaymentAccount.js";
dotenv.config();
const app = express();
const __dirname = path.resolve();

// ✅ Enable CORS
app.use(
  cors({
    origin: "http://localhost:3000", // your frontend origin
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());

// Routes
app.use("/api/shoppers", shopperRoutes);
app.use("/api/shopper-products", shopperProductRoutes);
app.use("/api/shopper/payment-accounts", paymentRoutes);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  await connectDB();

  // 🛠️ MODIFIED: Force a full database sync to fix corrupted table state.
  // This will drop all tables and recreate them from your model definitions.
  // **WARNING:** This will ERASE all data in your database.
  // After the first successful run, change this back to `alter: true`.
  try {
    await sequelize.sync({ alter: true }); // <-- THIS IS THE KEY CHANGE
    console.log("Database connected & tables synced successfully (forced).");
  } catch (err) {
    console.error("❌ Error syncing models:", err);
  }

  console.log(`Server running on http://localhost:${PORT}`);
});