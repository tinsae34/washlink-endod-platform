const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../../db/mysql');

const DeliveryDriverMySql = sequelize.define(
  'DeliveryDriver',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    status: {
      type: DataTypes.ENUM('available', 'on-delivery', 'offline'),
      allowNull: false,
      defaultValue: 'offline',
    },
    location: { type: DataTypes.JSON, allowNull: true },
    lastSeen: { type: DataTypes.DATE, allowNull: true },
    assignedOrderIds: { type: DataTypes.JSON, allowNull: true, defaultValue: [] },
    walletBalance: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    lifetimeEarnings: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    completedDeliveries: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'delivery_drivers', timestamps: true }
);

DeliveryDriverMySql.beforeCreate(async (driver) => {
  if (driver.password && !driver.password.startsWith('$2')) {
    driver.password = await bcrypt.hash(driver.password, 12);
  }
});

DeliveryDriverMySql.beforeUpdate(async (driver) => {
  if (driver.changed('password') && driver.password && !driver.password.startsWith('$2')) {
    driver.password = await bcrypt.hash(driver.password, 12);
  }
});

DeliveryDriverMySql.prototype.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = DeliveryDriverMySql;
