const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { SalesUserMySql, SellerRegistrationMySql, WithdrawalRequestMySql, ShopMySql } = require('../models/mysql');

// ─── Admin Auth Middleware ─────────────────────────────────────────────────────
const adminAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ─── File Upload for Payment Files ────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/payment-files';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `payment-${Date.now()}${path.extname(file.originalname)}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// ─── Create Sales User ─────────────────────────────────────────────────────────
router.post('/sales-users', adminAuth, async (req, res) => {
  try {
    const { username, password, fullName, phone, email, commissionPerSeller } = req.body;
    if (!username || !password || !fullName || !phone) {
      return res.status(400).json({ message: 'username, password, fullName, phone are required' });
    }
    const exists = await SalesUserMySql.findOne({ where: { username } });
    if (exists) return res.status(400).json({ message: 'Username already exists' });
    const salesUser = await SalesUserMySql.create({
      username, password, fullName, phone, email,
      commissionPerSeller: commissionPerSeller || 100,
      createdBy: String(req.admin.id),
    });
    res.status(201).json({ message: 'Sales user created', salesUser: { _id: salesUser.id, username: salesUser.username, fullName: salesUser.fullName } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── List Sales Users ──────────────────────────────────────────────────────────
router.get('/sales-users', adminAuth, async (req, res) => {
  try {
    const salesUsersRaw = await SalesUserMySql.findAll({ order: [['createdAt', 'DESC']] });
    const salesUsers = salesUsersRaw.map((u) => {
      const p = u.get({ plain: true });
      return {
        _id: p.id,
        username: p.username,
        fullName: p.fullName,
        phone: p.phone,
        email: p.email,
        isActive: p.isActive,
        createdBy: p.createdBy,
        registrationCount: p.registrationCount,
        approvedCount: p.approvedCount,
        totalEarnings: p.totalEarnings,
        pendingWithdrawal: p.pendingWithdrawal,
        paidOut: p.paidOut,
        commissionPerSeller: p.commissionPerSeller,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt
      };
    });
    res.json({ salesUsers });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Toggle Sales User Active State ───────────────────────────────────────────
router.put('/sales-users/:id/toggle', adminAuth, async (req, res) => {
  try {
    const user = await SalesUserMySql.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Sales user not found' });
    await user.update({ isActive: !user.isActive });
    res.json({ message: `Sales user ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── List All Registrations ────────────────────────────────────────────────────
router.get('/registrations', adminAuth, async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const registrationsRaw = await SellerRegistrationMySql.findAll({
      where,
      include: [{ model: SalesUserMySql, as: 'salesUser', attributes: ['id', 'fullName', 'username', 'phone'] }],
      order: [['createdAt', 'DESC']]
    });
    const registrations = registrationsRaw.map((r) => {
      const p = r.get({ plain: true });
      return {
        _id: p.id,
        salesUser: p.salesUser ? { _id: p.salesUser.id, fullName: p.salesUser.fullName, username: p.salesUser.username, phone: p.salesUser.phone } : null,
        shopName: p.shopName,
        managerName: p.managerName,
        phone: p.phone,
        email: p.email,
        location: p.location,
        notes: p.notes,
        status: p.status,
        approvedBy: p.approvedBy,
        approvedAt: p.approvedAt,
        rejectionReason: p.rejectionReason,
        shopId: p.shopId,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt
      };
    });
    res.json({ registrations });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Approve Registration ──────────────────────────────────────────────────────
router.put('/registrations/:id/approve', adminAuth, async (req, res) => {
  try {
    const registration = await SellerRegistrationMySql.findByPk(req.params.id, {
      include: [{ model: SalesUserMySql, as: 'salesUser' }]
    });
    if (!registration) return res.status(404).json({ message: 'Registration not found' });
    if (registration.status !== 'pending') return res.status(400).json({ message: 'Registration is not pending' });

    // Auto-generate shop credentials
    const username = registration.shopName.toLowerCase().replace(/\s+/g, '') + Math.floor(Math.random() * 1000);
    const password = Math.random().toString(36).slice(-8);

    const shop = await ShopMySql.create({
      name: registration.shopName,
      phone: registration.phone,
      email: registration.email || '',
      location: {
        address: registration.location.address,
        city: registration.location.city,
        coordinates: { latitude: 0, longitude: 0 },
      },
      managerUsername: username,
      managerPassword: password,
      managerFullName: registration.managerName,
    });

    await registration.update({
      status: 'approved',
      approvedBy: String(req.admin.id),
      approvedAt: new Date(),
      shopId: String(shop.id),
    });

    // Update sales user counts and earnings
    const commission = registration.salesUser?.commissionPerSeller || 100;
    await SalesUserMySql.increment(
      { approvedCount: 1, totalEarnings: commission, pendingWithdrawal: commission },
      { where: { id: registration.salesUserId } }
    );

    res.json({
      message: 'Registration approved, shop created',
      shop: { _id: shop.id, name: shop.name },
      credentials: { username, password },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Reject Registration ───────────────────────────────────────────────────────
router.put('/registrations/:id/reject', adminAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    const registration = await SellerRegistrationMySql.findByPk(req.params.id);
    if (!registration) return res.status(404).json({ message: 'Registration not found' });
    if (registration.status !== 'pending') return res.status(400).json({ message: 'Registration is not pending' });
    await registration.update({
      status: 'rejected',
      rejectionReason: reason || 'No reason provided',
      approvedBy: String(req.admin.id),
      approvedAt: new Date()
    });
    res.json({ message: 'Registration rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── List All Withdrawal Requests ─────────────────────────────────────────────
router.get('/withdrawals', adminAuth, async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const withdrawalsRaw = await WithdrawalRequestMySql.findAll({
      where,
      include: [{ model: SalesUserMySql, as: 'salesUser', attributes: ['id', 'fullName', 'username', 'phone'] }],
      order: [['createdAt', 'DESC']]
    });
    const withdrawals = withdrawalsRaw.map((w) => {
      const p = w.get({ plain: true });
      return {
        _id: p.id,
        userType: p.userType,
        salesUser: p.salesUser ? { _id: p.salesUser.id, fullName: p.salesUser.fullName, username: p.salesUser.username, phone: p.salesUser.phone } : null,
        driver: p.driver,
        amount: p.amount,
        reason: p.reason,
        status: p.status,
        approvedBy: p.approvedBy,
        approvedAt: p.approvedAt,
        paidAt: p.paidAt,
        paymentFile: p.paymentFile,
        rejectionReason: p.rejectionReason,
        reference: p.reference,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt
      };
    });
    res.json({ withdrawals });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Approve Withdrawal Request ────────────────────────────────────────────────
router.put('/withdrawals/:id/approve', adminAuth, async (req, res) => {
  try {
    const request = await WithdrawalRequestMySql.findByPk(req.params.id, {
      include: [{ model: SalesUserMySql, as: 'salesUser' }]
    });
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'pending') return res.status(400).json({ message: 'Request is not pending' });
    await request.update({
      status: 'approved',
      approvedBy: String(req.admin.id),
      approvedAt: new Date()
    });
    res.json({ message: 'Withdrawal approved' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Reject Withdrawal Request ─────────────────────────────────────────────────
router.put('/withdrawals/:id/reject', adminAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    const request = await WithdrawalRequestMySql.findByPk(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'pending') return res.status(400).json({ message: 'Request is not pending' });
    await request.update({
      status: 'rejected',
      rejectionReason: reason || 'No reason provided'
    });
    res.json({ message: 'Withdrawal rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Mark Withdrawal as Paid + Upload Payment File ────────────────────────────
router.put('/withdrawals/:id/mark-paid', adminAuth, upload.single('paymentFile'), async (req, res) => {
  try {
    const request = await WithdrawalRequestMySql.findByPk(req.params.id, {
      include: [{ model: SalesUserMySql, as: 'salesUser' }]
    });
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'approved') return res.status(400).json({ message: 'Request must be approved first' });
    const { reference } = req.body;
    const paymentFile = req.file ? '/' + req.file.path.replace(/\\/g, '/') : request.paymentFile;
    await request.update({
      status: 'paid',
      paidAt: new Date(),
      reference,
      paymentFile
    });
    // Update sales user balances
    await SalesUserMySql.increment(
      { pendingWithdrawal: -request.amount, paidOut: request.amount },
      { where: { id: request.salesUserId } }
    );
    res.json({ message: 'Withdrawal marked as paid', paymentFile: paymentFile });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Admin Dashboard Stats for Sales ──────────────────────────────────────────
router.get('/sales-dashboard', adminAuth, async (req, res) => {
  try {
    const [totalSales, activeSales, totalRegistrations, pendingRegs, pendingWithdrawals] = await Promise.all([
      SalesUserMySql.count(),
      SalesUserMySql.count({ where: { isActive: true } }),
      SellerRegistrationMySql.count(),
      SellerRegistrationMySql.count({ where: { status: 'pending' } }),
      WithdrawalRequestMySql.count({ where: { status: 'pending' } }),
    ]);
    res.json({ totalSales, activeSales, totalRegistrations, pendingRegs, pendingWithdrawals });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
