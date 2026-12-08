const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const generatePassword = require('generate-password');
const { DeliveryDriverMySql, WithdrawalRequestMySql } = require('../models/mysql');
const { formatWithdrawalRequest } = require('../utils/mongoLike');

const formatDriverPublic = (d) => {
  const p = d.get ? d.get({ plain: true }) : d;
  return {
    _id: p.id,
    name: p.name,
    phone: p.phone,
    status: p.status,
    location: p.location,
    lastSeen: p.lastSeen,
    assignedOrders: (p.assignedOrderIds || []).map((id) => id),
    walletBalance: p.walletBalance,
    lifetimeEarnings: p.lifetimeEarnings,
    completedDeliveries: p.completedDeliveries,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
};

router.post('/', async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ message: 'Name and phone number are required.' });
    }

    const existingDriver = await DeliveryDriverMySql.findOne({ where: { phone } });
    if (existingDriver) {
      return res.status(400).json({ message: 'A driver with this phone number already exists.' });
    }

    const temporaryPassword = generatePassword.generate({
      length: 8,
      numbers: true,
      symbols: false,
      uppercase: true,
    });

    const newDriver = await DeliveryDriverMySql.create({
      name,
      phone,
      password: temporaryPassword,
      location: { type: 'Point', coordinates: [0, 0] },
      assignedOrderIds: [],
    });

    res.status(201).json({
      message: 'Driver created. Please share the temporary password with them.',
      driver: { _id: newDriver.id, name: newDriver.name, phone: newDriver.phone },
      temporaryPassword: temporaryPassword,
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Phone number must be unique', field: 'phone' });
    }
    console.error('Create driver error:', error);
    res.status(500).json({ message: 'Server error while creating driver.', error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const drivers = await DeliveryDriverMySql.findAll({ where, order: [['name', 'ASC']] });
    res.json(drivers.map(formatDriverPublic));
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ message: 'Phone and password are required.' });
    }

    const driver = await DeliveryDriverMySql.findOne({ where: { phone } });
    if (!driver || !(await driver.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const payload = { id: driver.id, role: 'driver' };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful.',
      token,
      driver: { id: driver.id, name: driver.name, status: driver.status },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.put('/location', async (req, res) => {
  try {
    const { driverId, latitude, longitude } = req.body;

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ message: 'Latitude and longitude are required.' });
    }

    await DeliveryDriverMySql.update(
      {
        location: { type: 'Point', coordinates: [Number(longitude), Number(latitude)] },
        lastSeen: new Date(),
      },
      { where: { id: Number(driverId) } }
    );

    res.json({ message: 'Location updated.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.post('/withdraw', async (req, res) => {
  try {
    const { driverId, amount, reason } = req.body;
    if (!driverId || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid driverId and amount are required.' });
    }

    const driver = await DeliveryDriverMySql.findByPk(Number(driverId));
    if (!driver) return res.status(404).json({ message: 'Driver not found.' });

    if (driver.walletBalance < amount) {
      return res.status(400).json({ message: 'Insufficient wallet balance.' });
    }

    const newBalance = driver.walletBalance - amount;
    await driver.update({ walletBalance: newBalance });

    const request = await WithdrawalRequestMySql.create({
      userType: 'driver',
      driver: String(driverId),
      amount,
      reason,
      salesUserId: null,
    });

    const fresh = await WithdrawalRequestMySql.findByPk(request.id);
    res.status(201).json({
      message: 'Withdrawal request submitted successfully.',
      walletBalance: newBalance,
      request: formatWithdrawalRequest(fresh),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

module.exports = router;
