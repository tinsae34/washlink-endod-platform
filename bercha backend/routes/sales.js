const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { SalesUserMySql, SellerRegistrationMySql, WithdrawalRequestMySql } = require('../models/mysql');
const salesAuth = require('../middleware/salesAuth');

const toApiSalesUser = (salesUser) => {
  const u = salesUser.get ? salesUser.get({ plain: true }) : salesUser;
  return {
    _id: u.id ?? u._id,
    username: u.username,
    fullName: u.fullName,
    phone: u.phone,
    email: u.email,
    isActive: u.isActive,
    registrationCount: u.registrationCount,
    approvedCount: u.approvedCount,
    totalEarnings: u.totalEarnings,
    pendingWithdrawal: u.pendingWithdrawal,
    paidOut: u.paidOut,
    commissionPerSeller: u.commissionPerSeller,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
};

const toApiRegistration = (registration) => {
  const r = registration.get ? registration.get({ plain: true }) : registration;
  return {
    _id: r.id ?? r._id,
    salesUser: r.salesUserId ?? r.salesUser,
    shopName: r.shopName,
    managerName: r.managerName,
    phone: r.phone,
    email: r.email,
    location: r.location,
    notes: r.notes,
    status: r.status,
    approvedBy: r.approvedBy,
    approvedAt: r.approvedAt,
    rejectionReason: r.rejectionReason,
    shopId: r.shopId,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
};

const toApiWithdrawal = (withdrawal) => {
  const w = withdrawal.get ? withdrawal.get({ plain: true }) : withdrawal;
  return {
    _id: w.id ?? w._id,
    userType: w.userType,
    salesUser: w.salesUserId ?? w.salesUser,
    driver: w.driver,
    amount: w.amount,
    reason: w.reason,
    status: w.status,
    approvedBy: w.approvedBy,
    approvedAt: w.approvedAt,
    paidAt: w.paidAt,
    paymentFile: w.paymentFile,
    rejectionReason: w.rejectionReason,
    reference: w.reference,
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
  };
};

// ─── Sales Login ──────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const salesUser = await SalesUserMySql.findOne({ where: { username } });
    if (!salesUser) return res.status(401).json({ message: 'Invalid credentials' });
    if (!salesUser.isActive) return res.status(403).json({ message: 'Account is inactive. Contact admin.' });
    const match = await salesUser.comparePassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign(
      { id: salesUser.id, username: salesUser.username, role: 'sales' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      salesUser: toApiSalesUser(salesUser),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
router.get('/dashboard', salesAuth, async (req, res) => {
  try {
    const salesUserId = req.salesUser._id;
    const [total, pending, approved, rejected, pendingWithdrawals] = await Promise.all([
      SellerRegistrationMySql.count({ where: { salesUserId } }),
      SellerRegistrationMySql.count({ where: { salesUserId, status: 'pending' } }),
      SellerRegistrationMySql.count({ where: { salesUserId, status: 'approved' } }),
      SellerRegistrationMySql.count({ where: { salesUserId, status: 'rejected' } }),
      WithdrawalRequestMySql.count({ where: { salesUserId, status: 'pending' } }),
    ]);
    res.json({
      totalRegistrations: total,
      pendingRegistrations: pending,
      approvedRegistrations: approved,
      rejectedRegistrations: rejected,
      pendingWithdrawals,
      totalEarnings: req.salesUser.totalEarnings,
      pendingWithdrawal: req.salesUser.pendingWithdrawal,
      paidOut: req.salesUser.paidOut,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Submit Seller Registration ────────────────────────────────────────────────
router.post('/register-seller', salesAuth, async (req, res) => {
  try {
    const { shopName, managerName, phone, email, location, notes } = req.body;
    if (!shopName || !managerName || !phone || !location?.city || !location?.address) {
      return res.status(400).json({ message: 'shopName, managerName, phone, location.city, location.address are required' });
    }
    const registration = await SellerRegistrationMySql.create({
      salesUserId: req.salesUser._id,
      shopName, managerName, phone, email,
      location, notes,
    });
    // Increment registration count
    await SalesUserMySql.increment({ registrationCount: 1 }, { where: { id: req.salesUser._id } });
    res.status(201).json({ message: 'Registration submitted successfully', registration: toApiRegistration(registration) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── My Registrations ─────────────────────────────────────────────────────────
router.get('/my-registrations', salesAuth, async (req, res) => {
  try {
    const registrations = await SellerRegistrationMySql.findAll({
      where: { salesUserId: req.salesUser._id },
      order: [['createdAt', 'DESC']]
    });
    res.json({ registrations: registrations.map(toApiRegistration) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Submit Withdrawal Request ─────────────────────────────────────────────────
router.post('/withdrawal-requests', salesAuth, async (req, res) => {
  try {
    const { amount, reason } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Valid amount is required' });
    if (amount > req.salesUser.pendingWithdrawal) {
      return res.status(400).json({ message: 'Amount exceeds available balance' });
    }
    // Check no active pending withdrawal
    const existing = await WithdrawalRequestMySql.findOne({ where: { salesUserId: req.salesUser._id, status: 'pending' } });
    if (existing) return res.status(400).json({ message: 'You already have a pending withdrawal request' });

    const request = await WithdrawalRequestMySql.create({ salesUserId: req.salesUser._id, amount, reason });
    res.status(201).json({ message: 'Withdrawal request submitted', request: toApiWithdrawal(request) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── My Withdrawal Requests ────────────────────────────────────────────────────
router.get('/my-withdrawals', salesAuth, async (req, res) => {
  try {
    const withdrawals = await WithdrawalRequestMySql.findAll({
      where: { salesUserId: req.salesUser._id },
      order: [['createdAt', 'DESC']]
    });
    res.json({ withdrawals: withdrawals.map(toApiWithdrawal) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Get My Profile ─────────────────────────────────────────────────────────────
router.get('/me', salesAuth, async (req, res) => {
  const u = req.salesUser;
  res.json({
    _id: u._id, username: u.username, fullName: u.fullName,
    phone: u.phone, email: u.email, isActive: u.isActive,
    registrationCount: u.registrationCount, approvedCount: u.approvedCount,
    totalEarnings: u.totalEarnings, pendingWithdrawal: u.pendingWithdrawal,
    paidOut: u.paidOut, commissionPerSeller: u.commissionPerSeller,
  });
});

module.exports = router;
