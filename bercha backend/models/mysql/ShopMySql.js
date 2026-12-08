const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../../db/mysql');

const ShopMySql = sequelize.define(
  'Shop',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    location: { type: DataTypes.JSON, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    managerUsername: { type: DataTypes.STRING, allowNull: false, unique: true },
    managerPassword: { type: DataTypes.STRING, allowNull: false },
    managerFullName: { type: DataTypes.STRING, allowNull: false },
    bankAccount: { type: DataTypes.JSON, allowNull: true },
    totalEarnings: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    pendingPayout: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    paidOut: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'shops', timestamps: true }
);

ShopMySql.beforeCreate(async (shop) => {
  if (shop.managerPassword && !shop.managerPassword.startsWith('$2')) {
    shop.managerPassword = await bcrypt.hash(shop.managerPassword, 10);
  }
});

ShopMySql.beforeUpdate(async (shop) => {
  if (shop.changed('managerPassword') && shop.managerPassword && !shop.managerPassword.startsWith('$2')) {
    shop.managerPassword = await bcrypt.hash(shop.managerPassword, 10);
  }
});

ShopMySql.prototype.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.managerPassword);
};

module.exports = ShopMySql;
