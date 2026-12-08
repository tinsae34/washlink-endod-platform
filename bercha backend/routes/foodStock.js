const express = require("express");
const router = express.Router();
const controller = require("../controllers/foodStockController");

// CRUD routes
router.post("/", controller.createStock);
router.get("/", controller.getAllStock);
router.get("/:id", controller.getStockById);
router.put("/:id/quantity", controller.updateStockQuantity);
router.post("/:stockId/link-menu", controller.linkMenuToStock);
router.delete("/:id", controller.deleteStock);

module.exports = router;
