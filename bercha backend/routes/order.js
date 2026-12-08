const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { sequelize } = require('../db/mysql');
const {
  OrderMySql,
  OrderItemMySql,
  MenuMySql,
  ShopMySql,
  CategoryMySql,
  UserMySql,
  DeliveryDriverMySql,
  SettingsMySql,
} = require('../models/mysql');
const { formatMenu, formatUser, paymentFromRow, rowFromPayment } = require('../utils/mongoLike');

const receiptDir = path.join(__dirname, '../uploads/receipts');
const screenshotDir = path.join(__dirname, '../uploads/screenshots');
if (!fs.existsSync(receiptDir)) fs.mkdirSync(receiptDir, { recursive: true });
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, receiptDir);
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

const screenshotStorage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, screenshotDir);
  },
  filename(req, file, cb) {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `payment-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});
const screenshotUpload = multer({
  storage: screenshotStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  },
});

const orderIncludeFull = [
  { model: UserMySql, as: 'user' },
  {
    model: OrderItemMySql,
    as: 'items',
    include: [
      {
        model: MenuMySql,
        as: 'menu',
        include: [
          { model: CategoryMySql, as: 'category' },
          { model: ShopMySql, as: 'seller' },
        ],
      },
    ],
  },
];

function buildOrderResponse(orderRow) {
  if (!orderRow) return null;
  const o = orderRow.get({ plain: true });
  const itemsFormatted = (orderRow.items || []).map((it) => {
    const row = it.get({ plain: true });
    return {
      menu: row.menu ? formatMenu(row.menu) : row.menuId,
      quantity: row.quantity,
      price: row.price,
      seller: row.sellerId,
      sellerEarning: row.sellerEarning,
    };
  });
  return {
    _id: o.id,
    user: o.user ? formatUser(o.user) : o.userId,
    items: itemsFormatted,
    address: o.address,
    deliveryNotes: o.deliveryNotes,
    totalAmount: o.totalAmount,
    currency: o.currency,
    payment: paymentFromRow(o),
    status: o.status,
    estimatedDeliveryTime: o.estimatedDeliveryTime,
    deliveredAt: o.deliveredAt,
    assignedDriver: o.assignedDriverId,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}

router.post('/upload-receipt', upload.single('receipt'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ filename: req.file.filename, path: `/uploads/receipts/${req.file.filename}` });
});

router.post('/with-screenshot', screenshotUpload.single('paymentScreenshot'), async (req, res) => {
  try {
    const { user, address, deliveryNotes } = req.body;

    const items = [];
    let i = 0;
    while (req.body[`items[${i}][menu]`]) {
      items.push({
        menu: req.body[`items[${i}][menu]`],
        quantity: parseInt(req.body[`items[${i}][quantity]`], 10) || 1,
      });
      i += 1;
    }

    if (!user || items.length === 0 || !address || !req.file) {
      return res.status(400).json({ message: 'Missing required fields or screenshot' });
    }

    const orderItems = [];
    let totalAmount = 0;
    for (const item of items) {
      const menuItem = await MenuMySql.findByPk(item.menu, {
        include: [{ model: ShopMySql, as: 'seller' }],
      });
      if (!menuItem) return res.status(404).json({ message: `Menu item ${item.menu} not found` });
      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;
      const sellerPlain = menuItem.seller ? menuItem.seller.get({ plain: true }) : null;
      orderItems.push({
        menuId: Number(item.menu),
        quantity: item.quantity,
        price: menuItem.price,
        sellerId: sellerPlain ? sellerPlain.id : null,
        sellerEarning: sellerPlain ? itemTotal : 0,
      });
    }

    const t = await sequelize.transaction();
    let createdOrderId;
    try {
      const ord = await OrderMySql.create(
        {
          userId: Number(user),
          address,
          deliveryNotes,
          totalAmount,
          currency: 'ETB',
          status: 'pending',
          payment_tx_ref: `BERCHA-${Date.now()}`,
          payment_method: 'screenshot',
          payment_status: 'uploaded',
          payment_screenshot: `/uploads/screenshots/${req.file.filename}`,
          payment_screenshotUploadedAt: new Date(),
        },
        { transaction: t }
      );
      createdOrderId = ord.id;

      for (const oi of orderItems) {
        await OrderItemMySql.create(
          {
            orderId: ord.id,
            menuId: oi.menuId,
            quantity: oi.quantity,
            price: oi.price,
            sellerId: oi.sellerId,
            sellerEarning: oi.sellerEarning,
          },
          { transaction: t }
        );
      }
      await t.commit();
    } catch (e) {
      await t.rollback();
      throw e;
    }

    const full = await OrderMySql.findByPk(createdOrderId, { include: orderIncludeFull });

    const orderPayload = buildOrderResponse(full);
    console.log(`📸 Order ${orderPayload._id} created with screenshot`);

    res.status(201).json({ success: true, _id: orderPayload._id, order: orderPayload });
  } catch (err) {
    console.error('Order with screenshot error:', err);
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const body = req.body;
    const paymentRow = rowFromPayment(body.payment || {});

    const ord = await OrderMySql.create(
      {
        userId: Number(body.user),
        address: body.address,
        deliveryNotes: body.deliveryNotes,
        totalAmount: body.totalAmount,
        currency: body.currency || 'ETB',
        status: body.status || 'pending',
        assignedDriverId: body.assignedDriver ? Number(body.assignedDriver) : null,
        ...paymentRow,
      },
      { transaction: t }
    );

    for (const it of body.items || []) {
      await OrderItemMySql.create(
        {
          orderId: ord.id,
          menuId: Number(it.menu),
          quantity: it.quantity,
          price: it.price,
          sellerId: it.seller ? Number(it.seller) : null,
          sellerEarning: it.sellerEarning != null ? it.sellerEarning : 0,
        },
        { transaction: t }
      );
    }
    await t.commit();

    const full = await OrderMySql.findByPk(ord.id, { include: orderIncludeFull });
    res.status(201).json(buildOrderResponse(full));
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const orders = await OrderMySql.findAll({
      include: orderIncludeFull,
      order: [['createdAt', 'DESC']],
    });
    res.json(orders.map(buildOrderResponse));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const orders = await OrderMySql.findAll({
      where: { userId: Number(req.params.userId) },
      include: orderIncludeFull,
      order: [['createdAt', 'DESC']],
    });
    res.json(orders.map(buildOrderResponse));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/admin/pending-verification', async (req, res) => {
  try {
    const orders = await OrderMySql.findAll({
      where: { payment_status: 'uploaded' },
      include: [
        { model: UserMySql, as: 'user', attributes: ['name', 'phone', 'id'] },
        {
          model: OrderItemMySql,
          as: 'items',
          include: [
            {
              model: MenuMySql,
              as: 'menu',
              attributes: ['name', 'price', 'id'],
              include: [{ model: CategoryMySql, as: 'category', attributes: [] }],
            },
          ],
        },
      ],
      order: [['payment_screenshotUploadedAt', 'ASC']],
    });

    const simplified = orders.map((ord) => {
      const base = buildOrderResponse(ord);
      if (base.user && typeof base.user === 'object') {
        base.user = { name: base.user.name, phone: base.user.phone, _id: base.user._id };
      }
      base.items = (ord.items || []).map((it) => {
        const row = it.get({ plain: true });
        return {
          menu: row.menu ? { _id: row.menu.id, name: row.menu.name, price: row.menu.price } : row.menuId,
          quantity: row.quantity,
          price: row.price,
          seller: row.sellerId,
          sellerEarning: row.sellerEarning,
        };
      });
      return base;
    });

    res.json({ success: true, count: simplified.length, orders: simplified });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/verify-screenshot', async (req, res) => {
  try {
    const { verified, verifiedBy, rejectionReason } = req.body;
    const order = await OrderMySql.findByPk(req.params.id, { include: [{ model: OrderItemMySql, as: 'items' }] });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (verified) {
      await order.update({
        payment_status: 'verified',
        payment_verifiedBy: verifiedBy || 'admin',
        payment_verifiedAt: new Date(),
        payment_paid_at: new Date(),
        status: 'confirmed',
      });

      const items = await OrderItemMySql.findAll({ where: { orderId: order.id } });
      for (const item of items) {
        const row = item.get({ plain: true });
        if (row.sellerId && row.sellerEarning > 0) {
          await ShopMySql.increment(
            { pendingPayout: row.sellerEarning, totalEarnings: row.sellerEarning },
            { where: { id: row.sellerId } }
          );
        }
      }
    } else {
      await order.update({
        payment_status: 'failed',
        payment_rejectionReason: rejectionReason || 'Payment verification failed',
        status: 'cancelled',
      });
    }

    const full = await OrderMySql.findByPk(order.id, { include: orderIncludeFull });
    res.json({
      success: true,
      message: verified ? 'Payment verified' : 'Payment rejected',
      order: buildOrderResponse(full),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status, distanceKm } = req.body;
    const order = await OrderMySql.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const patch = { status };
    if (status === 'delivered') {
      patch.deliveredAt = new Date();
    }
    await order.update(patch);

    if (status === 'delivered' && order.assignedDriverId) {
      const driver = await DeliveryDriverMySql.findByPk(order.assignedDriverId);
      if (driver) {
        const rateSetting = await SettingsMySql.findOne({ where: { key: 'deliveryRatePerKm' } });
        const perKmRate = rateSetting ? Number(rateSetting.value) : 15;
        const deliveryDistance = distanceKm ? Number(distanceKm) : 3;
        const earned = perKmRate * deliveryDistance;

        let ids = driver.assignedOrderIds;
        if (!Array.isArray(ids)) ids = [];
        ids = ids.map(Number).filter((id) => id !== Number(order.id));

        await driver.update({
          walletBalance: driver.walletBalance + earned,
          lifetimeEarnings: driver.lifetimeEarnings + earned,
          completedDeliveries: driver.completedDeliveries + 1,
          status: 'available',
          assignedOrderIds: ids,
        });
      }
    }

    const full = await OrderMySql.findByPk(order.id, { include: orderIncludeFull });
    res.json(buildOrderResponse(full));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
