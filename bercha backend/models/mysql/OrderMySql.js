const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const ORDER_STATUSES = [
  'pending',
  'paid',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const PAYMENT_STATUSES = [
  'pending',
  'uploaded',
  'verified',
  'paid',
  'completed',
  'failed',
  'cancelled',
];

const OrderMySql = sequelize.define(
  'Order',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: false },
    deliveryNotes: { type: DataTypes.TEXT, allowNull: true },
    totalAmount: { type: DataTypes.FLOAT, allowNull: false },
    currency: { type: DataTypes.STRING, allowNull: false, defaultValue: 'ETB' },
    status: { type: DataTypes.ENUM(...ORDER_STATUSES), allowNull: false, defaultValue: 'pending' },
    estimatedDeliveryTime: { type: DataTypes.DATE, allowNull: true },
    deliveredAt: { type: DataTypes.DATE, allowNull: true },
    assignedDriverId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },

    payment_tx_ref: { type: DataTypes.STRING, allowNull: true, unique: true },
    payment_method: { type: DataTypes.STRING, allowNull: false, defaultValue: 'screenshot' },
    payment_status: { type: DataTypes.ENUM(...PAYMENT_STATUSES), allowNull: false, defaultValue: 'pending' },
    payment_paid_at: { type: DataTypes.DATE, allowNull: true },
    payment_screenshot: { type: DataTypes.STRING, allowNull: true },
    payment_screenshotUploadedAt: { type: DataTypes.DATE, allowNull: true },
    payment_verifiedBy: { type: DataTypes.STRING, allowNull: true },
    payment_verifiedAt: { type: DataTypes.DATE, allowNull: true },
    payment_rejectionReason: { type: DataTypes.TEXT, allowNull: true },
    payment_chapa_reference: { type: DataTypes.STRING, allowNull: true },
    payment_payment_url: { type: DataTypes.TEXT, allowNull: true },
    payment_chapa_response: { type: DataTypes.JSON, allowNull: true },
  },
  {
    tableName: 'orders',
    timestamps: true,
    indexes: [
      { fields: ['userId', 'createdAt'] },
      { fields: ['payment_tx_ref'] },
      { fields: ['payment_status'] },
      { fields: ['status'] },
      { fields: ['assignedDriverId'] },
    ],
  }
);

module.exports = OrderMySql;
