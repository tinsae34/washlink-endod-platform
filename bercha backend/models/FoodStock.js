const mongoose = require("mongoose");

const foodStockSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true }, // e.g. "Tomato", "Beef", "Onion"
    category: {
      type: String,
      enum: [
  "አትክልት",       // Vegetables
  "ፍራፍሬ",      // Fruits
  "ሥጋ",          // Meat
  "ዓሣ",          // Seafood
  "ወተት እና ወተት ምርቶች", // Dairy
  "እሾህ / ዱቄት", // Grains / Cereal
  "ቅመም እና ሐምሌ", // Spices & Herbs
  "ዘይት እና ስብ", // Oil & Fat
  "ስኳር እና ጣፋጭ ነገር", // Sugar & Sweeteners
  "መጠጥ",        // Beverages
 
  "ሌሎች"         // Other Stock
],

      default: "ሌሎች",
    },
    unit: { type: String, required: true, default: "kg" }, // e.g. 'kg', 'litre', 'pcs'
    quantity: { type: Number, required: true, default: 0 }, // current stock amount

    // Optional: link to menus that use this ingredient
    usedInMenus: [
      {
        menu: { type: mongoose.Schema.Types.ObjectId, ref: "Menu" },
        unitsNeeded: { type: Number, required: true }, // amount needed per menu item
      },
    ],
  },
  { timestamps: true }
);

// 🔧 Helper method — deduct stock for a menu order
foodStockSchema.statics.deductForMenu = async function (menuId, quantityOrdered) {
  const stocks = await this.find({ "usedInMenus.menu": menuId });

  for (const stock of stocks) {
    const usage = stock.usedInMenus.find((u) => u.menu.toString() === menuId.toString());
    if (!usage) continue;

    const totalUsed = usage.unitsNeeded * quantityOrdered;
    stock.quantity = Math.max(0, stock.quantity - totalUsed);
    await stock.save();
  }
};

module.exports = mongoose.model("FoodStock", foodStockSchema);
