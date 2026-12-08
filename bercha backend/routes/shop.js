const express = require('express');
const { Op } = require('sequelize');
const jwt = require('jsonwebtoken');
const router = express.Router();
const { ShopMySql, ShopStockMySql, MenuMySql, CategoryMySql, PayoutMySql } = require('../models/mysql');
const { formatShop, formatMenu } = require('../utils/mongoLike');

const verifyShopManager = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No authentication token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const shopId = Number(decoded.shopId);
    const shop = await ShopMySql.findByPk(shopId);

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    req.shop = shop;
    req.shopId = shop.id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid authentication token' });
  }
};

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const shop = await ShopMySql.findOne({ where: { managerUsername: username } });

    if (!shop) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await shop.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!shop.isActive) {
      return res.status(403).json({ message: 'Shop is inactive' });
    }

    const token = jwt.sign(
      { shopId: shop.id, username: shop.managerUsername },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      shop: {
        _id: shop.id,
        name: shop.name,
        location: shop.location,
        phone: shop.phone,
        email: shop.email,
        isActive: shop.isActive,
        manager: {
          username: shop.managerUsername,
          fullName: shop.managerFullName,
        },
        createdAt: shop.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, location, phone, email, manager } = req.body;

    if (!name || !location?.address || !location?.city || !phone || !manager?.username || !manager?.password || !manager?.fullName) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existingShop = await ShopMySql.findOne({ where: { managerUsername: manager.username } });
    if (existingShop) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const shop = await ShopMySql.create({
      name,
      location,
      phone,
      email,
      managerUsername: manager.username,
      managerPassword: manager.password,
      managerFullName: manager.fullName,
    });

    res.status(201).json({
      message: 'Shop created successfully',
      shop: {
        id: shop.id,
        name: shop.name,
        location: shop.location,
        manager: {
          username: shop.managerUsername,
          fullName: shop.managerFullName,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const shops = await ShopMySql.findAll({ order: [['name', 'ASC']] });
    res.json(shops.map((s) => formatShop(s)));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/inventory/my-stock', verifyShopManager, async (req, res) => {
  try {
    const inventory = await ShopStockMySql.getShopInventory(req.shopId);
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/stock/:menuId', verifyShopManager, async (req, res) => {
  try {
    const { menuId } = req.params;
    const { inStock, quantity } = req.body;

    const menu = await MenuMySql.findByPk(menuId);
    if (!menu) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    let stock = await ShopStockMySql.findOne({ where: { shopId: req.shopId, menuId: Number(menuId) } });

    if (!stock) {
      stock = await ShopStockMySql.create({
        shopId: req.shopId,
        menuId: Number(menuId),
        inStock: inStock !== undefined ? inStock : true,
        quantity: quantity || 0,
        lastUpdated: new Date(),
        updatedBy: req.shop.managerUsername,
      });
    } else {
      await stock.update({
        inStock: inStock !== undefined ? inStock : stock.inStock,
        quantity: quantity !== undefined ? quantity : stock.quantity,
        lastUpdated: new Date(),
        updatedBy: req.shop.managerUsername,
      });
      await stock.reload();
    }

    const menuRow = await MenuMySql.findByPk(menuId, { attributes: ['id', 'name', 'price'] });
    const stockPlain = stock.get({ plain: true });
    res.json({
      message: 'Stock updated successfully',
      stock: {
        ...stockPlain,
        _id: stockPlain.id,
        shop: stockPlain.shopId,
        menu: menuRow ? { _id: menuRow.id, name: menuRow.name, price: menuRow.price } : null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/stock/bulk-update', verifyShopManager, async (req, res) => {
  try {
    const { updates } = req.body;

    if (!Array.isArray(updates)) {
      return res.status(400).json({ message: 'Updates must be an array' });
    }

    let count = 0;
    for (const update of updates) {
      const { menuId, inStock, quantity } = update;

      let stock = await ShopStockMySql.findOne({ where: { shopId: req.shopId, menuId: Number(menuId) } });

      if (!stock) {
        await ShopStockMySql.create({
          shopId: req.shopId,
          menuId: Number(menuId),
          inStock: inStock !== undefined ? inStock : true,
          quantity: quantity || 0,
          lastUpdated: new Date(),
          updatedBy: req.shop.managerUsername,
        });
      } else {
        await stock.update({
          inStock: inStock !== undefined ? inStock : stock.inStock,
          quantity: quantity !== undefined ? quantity : stock.quantity,
          lastUpdated: new Date(),
          updatedBy: req.shop.managerUsername,
        });
      }
      count += 1;
    }

    res.json({
      message: 'Bulk stock update completed',
      updated: count,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/menu/:menuId/available-shops', async (req, res) => {
  try {
    const { menuId } = req.params;

    const availableShops = await ShopStockMySql.getAvailableShops(menuId);

    res.json(availableShops);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/search/by-location', async (req, res) => {
  try {
    const { city, menuId } = req.query;

    const shops = await ShopMySql.findAll({ where: { isActive: true } });

    const list = city
      ? shops.filter((s) => {
          const c = s.location?.city;
          return c && new RegExp(String(city), 'i').test(c);
        })
      : shops;

    if (menuId) {
      const shopIds = list.map((s) => s.id);
      const stockData = await ShopStockMySql.findAll({
        where: {
          shopId: { [Op.in]: shopIds },
          menuId: Number(menuId),
          inStock: true,
          quantity: { [Op.gt]: 0 },
        },
        include: [{ model: ShopMySql, as: 'shop', attributes: ['id', 'name', 'location', 'phone'] }],
      });
      return res.json(
        stockData.map((r) => {
          const p = r.get({ plain: true });
          return {
            ...p,
            _id: p.id,
            shop: p.shop ? formatShop(p.shop) : null,
          };
        })
      );
    }

    res.json(list.map((s) => formatShop(s)));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/my-products', verifyShopManager, async (req, res) => {
  try {
    const products = await MenuMySql.findAll({
      where: { sellerId: req.shopId },
      include: [{ model: CategoryMySql, as: 'category', attributes: ['name'] }],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      count: products.length,
      products: products.map(formatMenu),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/add-product', verifyShopManager, async (req, res) => {
  try {
    const { name, description, price, category, image } = req.body;

    if (!name || !price) {
      return res.status(400).json({ message: 'Name and price are required' });
    }

    const product = await MenuMySql.create({
      name,
      description,
      price,
      categoryId: category ? Number(category) : null,
      image,
      sellerId: req.shopId,
      available: true,
    });

    const full = await MenuMySql.findByPk(product.id, {
      include: [
        { model: CategoryMySql, as: 'category' },
        { model: ShopMySql, as: 'seller' },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: formatMenu(full),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/my-products/:productId', verifyShopManager, async (req, res) => {
  try {
    const { productId } = req.params;
    const updates = req.body;

    const product = await MenuMySql.findOne({
      where: { id: Number(productId), sellerId: req.shopId },
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found or not owned by you' });
    }

    const allowed = ['name', 'description', 'price', 'image', 'available'];
    const patch = {};
    allowed.forEach((field) => {
      if (updates[field] !== undefined) patch[field] = updates[field];
    });
    if (updates.category !== undefined) {
      patch.categoryId = updates.category ? Number(updates.category) : null;
    }

    await product.update(patch);
    const full = await MenuMySql.findByPk(product.id, {
      include: [
        { model: CategoryMySql, as: 'category' },
        { model: ShopMySql, as: 'seller' },
      ],
    });

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: formatMenu(full),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/my-products/:productId', verifyShopManager, async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await MenuMySql.findOne({
      where: { id: Number(productId), sellerId: req.shopId },
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found or not owned by you' });
    }

    await product.destroy();

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/earnings', verifyShopManager, async (req, res) => {
  try {
    const shop = await ShopMySql.findByPk(req.shopId);

    res.json({
      success: true,
      earnings: {
        shopName: shop.name,
        totalEarnings: shop.totalEarnings || 0,
        pendingPayout: shop.pendingPayout || 0,
        paidOut: shop.paidOut || 0,
        hasBankAccount: !!(shop.bankAccount && shop.bankAccount.accountNumber),
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/bank-account', verifyShopManager, async (req, res) => {
  try {
    const { holderName, bankName, accountNumber } = req.body;

    if (!holderName || !bankName || !accountNumber) {
      return res.status(400).json({ message: 'All bank account fields are required' });
    }

    const shop = await ShopMySql.findByPk(req.shopId);

    await shop.update({
      bankAccount: {
        holderName,
        bankName,
        accountNumber,
      },
    });
    await shop.reload();

    res.json({
      success: true,
      message: 'Bank account updated successfully',
      bankAccount: shop.bankAccount,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/payouts', verifyShopManager, async (req, res) => {
  try {
    const payouts = await PayoutMySql.findAll({
      where: { sellerId: req.shopId },
      order: [['createdAt', 'DESC']],
    });

    const shop = await ShopMySql.findByPk(req.shopId);

    const formatPayout = (p) => {
      const x = p.get({ plain: true });
      return {
        _id: x.id,
        seller: x.sellerId,
        amount: x.amount,
        status: x.status,
        processedAt: x.processedAt,
        reference: x.reference,
        notes: x.notes,
        processedBy: x.processedBy,
        createdAt: x.createdAt,
        updatedAt: x.updatedAt,
      };
    };

    res.json({
      success: true,
      summary: {
        totalEarnings: shop.totalEarnings || 0,
        pendingPayout: shop.pendingPayout || 0,
        paidOut: shop.paidOut || 0,
      },
      payouts: payouts.map(formatPayout),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const shop = await ShopMySql.findByPk(req.params.id);

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    res.json(formatShop(shop));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
