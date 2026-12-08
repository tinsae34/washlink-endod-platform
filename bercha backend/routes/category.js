const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { CategoryMySql } = require('../models/mysql');
const { formatCategory } = require('../utils/mongoLike');

const uploadPath = path.join(__dirname, '../uploads/categories');
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, description } = req.body;
    const image = req.file ? `/uploads/categories/${req.file.filename}` : null;

    const category = await CategoryMySql.create({
      name,
      description,
      image,
    });

    res.status(201).json(formatCategory(category));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const categories = await CategoryMySql.findAll({ order: [['name', 'ASC']] });
    res.json(categories.map(formatCategory));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const category = await CategoryMySql.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(formatCategory(category));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await CategoryMySql.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    const updateData = { name, description };
    if (req.file) {
      updateData.image = `/uploads/categories/${req.file.filename}`;
    }
    await category.update(updateData);
    await category.reload();
    res.json(formatCategory(category));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const category = await CategoryMySql.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    const plain = category.get({ plain: true });
    if (plain.image) {
      const imagePath = path.join(__dirname, `../${plain.image}`);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    await category.destroy();
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
