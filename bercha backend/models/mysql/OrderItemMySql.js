const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const OrderItemMySql = sequelize.define(
  'OrderItem',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    menuId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    sellerId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    sellerEarning: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'order_items', timestamps: false }
);

module.exports = OrderItemMySql;
