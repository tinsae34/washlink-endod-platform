const express = require('express');
const router = express.Router();
const { UserMySql } = require('../models/mysql');

const toApiUser = (user) => {
  const plain = user.get({ plain: true });
  return {
    _id: plain.id,
    phone: plain.phone,
    name: plain.name,
    telegramId: plain.telegramId,
    telegramUsername: plain.telegramUsername,
    isFromTelegram: plain.isFromTelegram,
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
  };
};

// Register user
router.post('/register', async (req, res) => {
  try {
    const { phone, name, telegramId, telegramUsername } = req.body;
    
    // Check if user already exists by phone or telegramId
    let existingUser = null;
    if (telegramId) {
      existingUser = await UserMySql.findOne({ where: { telegramId } });
    }
    if (!existingUser) {
      existingUser = await UserMySql.findOne({ where: { phone } });
    }
    
    if (existingUser) {
      // User exists, update with Telegram info if needed
      if (telegramId && !existingUser.telegramId) {
        await existingUser.update({
          telegramId,
          telegramUsername,
          isFromTelegram: true
        });
        const refreshed = await UserMySql.findByPk(existingUser.id);
        return res.json(toApiUser(refreshed));
      }
      return res.json(toApiUser(existingUser));
    }
    
    // Create new user
    const userData = {
      phone,
      name,
      isFromTelegram: !!telegramId
    };
    
    if (telegramId) {
      userData.telegramId = telegramId;
      userData.telegramUsername = telegramUsername;
    }
    
    const user = await UserMySql.create(userData);
    res.status(201).json(toApiUser(user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await UserMySql.findAll();
    res.json(users.map(toApiUser));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user by Telegram ID
router.get('/telegram/:telegramId', async (req, res) => {
  try {
    const user = await UserMySql.findOne({ where: { telegramId: req.params.telegramId } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(toApiUser(user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router; 