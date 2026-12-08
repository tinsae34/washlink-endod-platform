/** Map Sequelize rows to shapes similar to legacy Mongoose JSON for API compatibility */

const plain = (row) => (row && row.get ? row.get({ plain: true }) : row);

const formatCategory = (c) => {
  if (!c) return null;
  const p = plain(c);
  return {
    _id: p.id,
    name: p.name,
    image: p.image,
    description: p.description,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
};

const formatShop = (shop, { includePassword = false } = {}) => {
  if (!shop) return null;
  const s = plain(shop);
  const mgr = {
    username: s.managerUsername,
    fullName: s.managerFullName,
  };
  if (includePassword) mgr.password = s.managerPassword;
  return {
    _id: s.id,
    name: s.name,
    location: s.location,
    phone: s.phone,
    email: s.email,
    isActive: s.isActive,
    manager: mgr,
    bankAccount: s.bankAccount || undefined,
    totalEarnings: s.totalEarnings,
    pendingPayout: s.pendingPayout,
    paidOut: s.paidOut,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
};

const formatMenu = (menu) => {
  if (!menu) return null;
  const m = plain(menu);
  return {
    _id: m.id,
    name: m.name,
    description: m.description,
    price: m.price,
    category: m.category ? formatCategory(m.category) : m.categoryId,
    image: m.image,
    available: m.available,
    seller: m.seller ? formatShop(m.seller) : m.sellerId,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
};

const paymentFromRow = (o) => ({
  tx_ref: o.payment_tx_ref,
  payment_method: o.payment_method,
  payment_status: o.payment_status,
  paid_at: o.payment_paid_at,
  screenshot: o.payment_screenshot,
  screenshotUploadedAt: o.payment_screenshotUploadedAt,
  verifiedBy: o.payment_verifiedBy,
  verifiedAt: o.payment_verifiedAt,
  rejectionReason: o.payment_rejectionReason,
  chapa_reference: o.payment_chapa_reference,
  payment_url: o.payment_payment_url,
  chapa_response: o.payment_chapa_response,
});

const rowFromPayment = (payment = {}) => ({
  payment_tx_ref: payment.tx_ref,
  payment_method: payment.payment_method,
  payment_status: payment.payment_status,
  payment_paid_at: payment.paid_at,
  payment_screenshot: payment.screenshot,
  payment_screenshotUploadedAt: payment.screenshotUploadedAt,
  payment_verifiedBy: payment.verifiedBy,
  payment_verifiedAt: payment.verifiedAt,
  payment_rejectionReason: payment.rejectionReason,
  payment_chapa_reference: payment.chapa_reference,
  payment_payment_url: payment.payment_url,
  payment_chapa_response: payment.chapa_response,
});

const formatUser = (u) => {
  if (!u) return null;
  const p = plain(u);
  return {
    _id: p.id,
    phone: p.phone,
    name: p.name,
    telegramId: p.telegramId,
    telegramUsername: p.telegramUsername,
    isFromTelegram: p.isFromTelegram,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
};

const formatOrderItem = (item, menuShape) => {
  const it = plain(item);
  return {
    menu: menuShape,
    quantity: it.quantity,
    price: it.price,
    seller: it.sellerId,
    sellerEarning: it.sellerEarning,
  };
};

const formatOrder = (order, itemsFormatted) => {
  const o = plain(order);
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
};

const formatWithdrawalRequest = (w) => {
  if (!w) return null;
  const p = plain(w);
  return {
    _id: p.id,
    userType: p.userType,
    salesUser: p.salesUserId,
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
    updatedAt: p.updatedAt,
  };
};

module.exports = {
  plain,
  formatCategory,
  formatShop,
  formatMenu,
  formatUser,
  formatOrder,
  formatOrderItem,
  paymentFromRow,
  rowFromPayment,
  formatWithdrawalRequest,
};
