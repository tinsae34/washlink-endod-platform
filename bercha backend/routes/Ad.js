const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { AdMySql } = require('../models/mysql');

const uploadDir = path.resolve(__dirname, '../uploads/ad');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({ storage });

const formatAd = (a) => {
  const p = a.get ? a.get({ plain: true }) : a;
  return {
    _id: p.id,
    title: p.title,
    description: p.description,
    images: p.images,
    active: p.active,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
};

router.post('/', upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded' });
    }

    const imagePaths = req.files.map((file) => `/uploads/ad/${file.filename}`);

    const activeRaw = req.body.active;
    const active = activeRaw === undefined ? true : activeRaw === true || activeRaw === 'true';

    const newAd = await AdMySql.create({
      title: req.body.title,
      description: req.body.description,
      images: imagePaths,
      active,
    });

    res.status(201).json(formatAd(newAd));
  } catch (err) {
    console.error('Error creating ad:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const ads = await AdMySql.findAll({ order: [['createdAt', 'DESC']] });
    res.json(ads.map(formatAd));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const ad = await AdMySql.findByPk(req.params.id);
    if (!ad) return res.status(404).json({ message: 'Ad not found' });
    res.json(formatAd(ad));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', upload.array('images', 10), async (req, res) => {
  try {
    const ad = await AdMySql.findByPk(req.params.id);
    if (!ad) return res.status(404).json({ message: 'Ad not found' });

    const patch = { ...req.body };
    delete patch.images;
    if (req.files && req.files.length > 0) {
      patch.images = req.files.map((file) => `/uploads/ad/${file.filename}`);
    }
    if (patch.active !== undefined) {
      patch.active = patch.active === true || patch.active === 'true';
    }

    await ad.update(patch);
    await ad.reload();
    res.json(formatAd(ad));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ad = await AdMySql.findByPk(req.params.id);
    if (!ad) return res.status(404).json({ message: 'Ad not found' });
    await ad.destroy();
    res.json({ message: 'Ad deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
