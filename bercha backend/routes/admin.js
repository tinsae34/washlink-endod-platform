const express = require('express');
const router = express.Router();
const { AdminMySql } = require('../models/mysql');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Create first admin (for setup)
router.post('/create', async (req, res) => {
  const { username, password } = req.body;
  const exists = await AdminMySql.findOne({ where: { username } });
  if (exists) return res.status(400).json({ message: 'Admin already exists' });
  const hash = await bcrypt.hash(password, 10);
  await AdminMySql.create({ username, password: hash });
  res.json({ message: 'Admin created' });
});

// Admin login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const admin = await AdminMySql.findOne({ where: { username } });
  if (!admin) return res.status(401).json({ message: 'Invalid credentials' });
  const match = await bcrypt.compare(password, admin.password);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: admin.id, username: admin.username }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token });
});

module.exports = router; 