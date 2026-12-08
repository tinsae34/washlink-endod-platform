const express = require('express');
const { Op } = require('sequelize');
const router = express.Router();
const { PayoutMySql, ShopMySql } = require('../models/mysql');
const { formatShop } = require('../utils/mongoLike');

const formatPayout = (p, sellerRow) => {
  const x = p.get ? p.get({ plain: true }) : p;
  const out = {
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
  if (sellerRow) {
    out.seller = formatShop(sellerRow);
  }
  return out;
};

router.get('/pending', async (req, res) => {
  try {
    const pendingPayouts = await ShopMySql.findAll({
      where: { pendingPayout: { [Op.gt]: 0 } },
      attributes: ['id', 'name', 'phone', 'email', 'bankAccount', 'pendingPayout', 'totalEarnings', 'paidOut'],
      order: [['pendingPayout', 'DESC']],
    });

    res.json({
      success: true,
      count: pendingPayouts.length,
      sellers: pendingPayouts.map((s) => {
        const sh = formatShop(s);
        return {
          ...sh,
          bankAccount: s.bankAccount,
          pendingPayout: s.pendingPayout,
          totalEarnings: s.totalEarnings,
          paidOut: s.paidOut,
        };
      }),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { status, sellerId, limit = 50 } = req.query;

    const where = {};
    if (status) where.status = status;
    if (sellerId) where.sellerId = Number(sellerId);

    const payouts = await PayoutMySql.findAll({
      where,
      include: [{ model: ShopMySql, as: 'seller', attributes: ['id', 'name', 'phone', 'email', 'bankAccount'] }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit, 10),
    });

    res.json({
      success: true,
      count: payouts.length,
      payouts: payouts.map((p) => formatPayout(p, p.seller)),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/seller/:sellerId', async (req, res) => {
  try {
    const { sellerId } = req.params;

    const seller = await ShopMySql.findByPk(Number(sellerId), {
      attributes: ['id', 'name', 'bankAccount', 'totalEarnings', 'pendingPayout', 'paidOut'],
    });

    if (!seller) {
      return res.status(404).json({ message: 'Seller not found' });
    }

    const payouts = await PayoutMySql.findAll({
      where: { sellerId: Number(sellerId) },
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      seller: {
        id: seller.id,
        name: seller.name,
        bankAccount: seller.bankAccount,
        totalEarnings: seller.totalEarnings,
        pendingPayout: seller.pendingPayout,
        paidOut: seller.paidOut,
      },
      payouts: payouts.map((p) => formatPayout(p)),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/process', async (req, res) => {
  try {
    const { sellerId, amount, reference, notes, processedBy } = req.body;

    if (!sellerId || !amount) {
      return res.status(400).json({ message: 'sellerId and amount are required' });
    }

    const seller = await ShopMySql.findByPk(Number(sellerId));
    if (!seller) {
      return res.status(404).json({ message: 'Seller not found' });
    }

    if (amount > seller.pendingPayout) {
      return res.status(400).json({
        message: 'Amount exceeds pending payout',
        pendingPayout: seller.pendingPayout,
      });
    }

    if (!seller.bankAccount?.accountNumber) {
      return res.status(400).json({
        message: 'Seller has not configured bank account',
      });
    }

    const payout = await PayoutMySql.create({
      sellerId: Number(sellerId),
      amount,
      status: 'completed',
      processedAt: new Date(),
      reference,
      notes,
      processedBy,
    });

    await seller.update({
      pendingPayout: seller.pendingPayout - amount,
      paidOut: seller.paidOut + amount,
    });
    await seller.reload();

    res.json({
      success: true,
      message: 'Payout processed successfully',
      payout: formatPayout(payout),
      seller: {
        pendingPayout: seller.pendingPayout,
        paidOut: seller.paidOut,
        totalEarnings: seller.totalEarnings,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/create-pending', async (req, res) => {
  try {
    const { sellerId, amount, notes } = req.body;

    if (!sellerId || !amount) {
      return res.status(400).json({ message: 'sellerId and amount are required' });
    }

    const seller = await ShopMySql.findByPk(Number(sellerId));
    if (!seller) {
      return res.status(404).json({ message: 'Seller not found' });
    }

    const payout = await PayoutMySql.create({
      sellerId: Number(sellerId),
      amount,
      status: 'pending',
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Pending payout created',
      payout: formatPayout(payout),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status, reference, notes } = req.body;

    const payout = await PayoutMySql.findByPk(req.params.id);
    if (!payout) {
      return res.status(404).json({ message: 'Payout not found' });
    }

    const oldStatus = payout.status;
    const patch = { status };
    if (status === 'completed') {
      patch.processedAt = new Date();
      if (reference) patch.reference = reference;
    }
    if (notes !== undefined) patch.notes = notes;
    await payout.update(patch);

    if (status === 'completed' && oldStatus !== 'completed') {
      const seller = await ShopMySql.findByPk(payout.sellerId);
      if (seller) {
        await seller.update({
          pendingPayout: seller.pendingPayout - payout.amount,
          paidOut: seller.paidOut + payout.amount,
        });
      }
    }

    const fresh = await PayoutMySql.findByPk(payout.id);
    res.json({
      success: true,
      message: 'Payout status updated',
      payout: formatPayout(fresh),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
