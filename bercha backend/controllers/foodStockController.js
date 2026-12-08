const { Op } = require('sequelize');
const { FoodStockMySql, MenuMySql } = require('../models/mysql');

const formatMenuMini = (m) => {
  if (!m) return null;
  const p = m.get ? m.get({ plain: true }) : m;
  return { _id: p.id, name: p.name, price: p.price };
};

const formatFoodStock = (stock, menuById) => {
  const p = stock.get ? stock.get({ plain: true }) : stock;
  const usedInMenus = (p.usedInMenus || []).map((u) => {
    const mid = Number(u.menu);
    const menu = menuById.get(mid);
    return {
      menu: menu ? formatMenuMini(menu) : u.menu,
      unitsNeeded: u.unitsNeeded,
    };
  });
  return {
    _id: p.id,
    name: p.name,
    category: p.category,
    unit: p.unit,
    quantity: p.quantity,
    usedInMenus,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
};

async function loadMenuMapForStocks(stocks) {
  const ids = new Set();
  for (const s of stocks) {
    const p = s.get({ plain: true });
    for (const u of p.usedInMenus || []) {
      if (u.menu != null) ids.add(Number(u.menu));
    }
  }
  if (ids.size === 0) return new Map();
  const menus = await MenuMySql.findAll({
    where: { id: { [Op.in]: [...ids] } },
    attributes: ['id', 'name', 'price'],
  });
  return new Map(menus.map((m) => [m.id, m]));
}

exports.createStock = async (req, res) => {
  try {
    const body = { ...req.body };
    if (!body.usedInMenus) body.usedInMenus = [];
    const stock = await FoodStockMySql.create(body);
    const menuById = await loadMenuMapForStocks([stock]);
    res.status(201).json({ message: 'Stock item created', stock: formatFoodStock(stock, menuById) });
  } catch (error) {
    console.error('Error creating stock:', error);
    res.status(500).json({ message: 'Error creating stock', error: error.message });
  }
};

exports.getAllStock = async (req, res) => {
  try {
    const stocks = await FoodStockMySql.findAll({ order: [['name', 'ASC']] });
    const menuById = await loadMenuMapForStocks(stocks);
    res.json(stocks.map((s) => formatFoodStock(s, menuById)));
  } catch (error) {
    console.error('Error fetching stock:', error);
    res.status(500).json({ message: 'Error fetching stock', error: error.message });
  }
};

exports.getStockById = async (req, res) => {
  try {
    const { id } = req.params;
    const stock = await FoodStockMySql.findByPk(id);
    if (!stock) return res.status(404).json({ message: 'Stock not found' });
    const menuById = await loadMenuMapForStocks([stock]);
    res.json(formatFoodStock(stock, menuById));
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stock item', error: error.message });
  }
};

exports.updateStockQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    const stock = await FoodStockMySql.findByPk(id);
    if (!stock) return res.status(404).json({ message: 'Stock not found' });
    await stock.update({ quantity });
    await stock.reload();
    const menuById = await loadMenuMapForStocks([stock]);
    res.json({ message: 'Stock quantity updated', stock: formatFoodStock(stock, menuById) });
  } catch (error) {
    res.status(500).json({ message: 'Error updating stock', error: error.message });
  }
};

exports.linkMenuToStock = async (req, res) => {
  try {
    const { stockId } = req.params;
    const { menuId, unitsNeeded } = req.body;

    const stock = await FoodStockMySql.findByPk(stockId);
    if (!stock) return res.status(404).json({ message: 'Stock not found' });

    const usedInMenus = [...(stock.usedInMenus || [])];
    const idx = usedInMenus.findIndex((u) => Number(u.menu) === Number(menuId));
    if (idx >= 0) {
      usedInMenus[idx] = { menu: Number(menuId), unitsNeeded };
    } else {
      usedInMenus.push({ menu: Number(menuId), unitsNeeded });
    }

    await stock.update({ usedInMenus });
    await stock.reload();
    const menuById = await loadMenuMapForStocks([stock]);
    res.json({ message: 'Menu linked to stock', stock: formatFoodStock(stock, menuById) });
  } catch (error) {
    res.status(500).json({ message: 'Error linking menu', error: error.message });
  }
};

exports.deleteStock = async (req, res) => {
  try {
    const { id } = req.params;
    const stock = await FoodStockMySql.findByPk(id);
    if (!stock) return res.status(404).json({ message: 'Stock not found' });
    await stock.destroy();
    res.json({ message: 'Stock deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting stock', error: error.message });
  }
};
