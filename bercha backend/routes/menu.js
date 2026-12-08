const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { MenuMySql, CategoryMySql, ShopMySql } = require('../models/mysql');
const { formatMenu } = require('../utils/mongoLike');

const uploadDir = path.join(__dirname, '../uploads/menu');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ filename: req.file.filename, path: `/uploads/menu/${req.file.filename}` });
});

router.post('/', async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.category !== undefined) {
      body.categoryId = body.category ? Number(body.category) : null;
    }
    delete body.category;
    if (body.seller !== undefined) {
      body.sellerId = body.seller ? Number(body.seller) : null;
    }
    delete body.seller;
    delete body._id;

    const menu = await MenuMySql.create({
      name: body.name,
      description: body.description,
      price: body.price,
      categoryId: body.categoryId,
      image: body.image,
      available: body.available !== undefined ? body.available : true,
      sellerId: body.sellerId,
    });
    const full = await MenuMySql.findByPk(menu.id, {
      include: [
        { model: CategoryMySql, as: 'category' },
        { model: ShopMySql, as: 'seller' },
      ],
    });
    res.status(201).json(formatMenu(full));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const menus = await MenuMySql.findAll({
      include: [
        { model: CategoryMySql, as: 'category' },
        { model: ShopMySql, as: 'seller' },
      ],
      order: [['name', 'ASC']],
    });
    res.json(menus.map(formatMenu));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const menu = await MenuMySql.findByPk(req.params.id, {
      include: [
        { model: CategoryMySql, as: 'category' },
        { model: ShopMySql, as: 'seller' },
      ],
    });
    if (!menu) return res.status(404).json({ message: 'Menu not found' });
    res.json(formatMenu(menu));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const menu = await MenuMySql.findByPk(req.params.id);
    if (!menu) return res.status(404).json({ message: 'Menu not found' });

    const patch = { ...req.body };
    if (patch.category !== undefined) {
      patch.categoryId = patch.category ? Number(patch.category) : null;
      delete patch.category;
    }
    if (patch.seller !== undefined) {
      patch.sellerId = patch.seller ? Number(patch.seller) : null;
      delete patch.seller;
    }
    await menu.update(patch);
    const full = await MenuMySql.findByPk(menu.id, {
      include: [
        { model: CategoryMySql, as: 'category' },
        { model: ShopMySql, as: 'seller' },
      ],
    });
    res.json(formatMenu(full));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const menu = await MenuMySql.findByPk(req.params.id);
    if (!menu) return res.status(404).json({ message: 'Menu not found' });
    await menu.destroy();
    res.json({ message: 'Menu deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
