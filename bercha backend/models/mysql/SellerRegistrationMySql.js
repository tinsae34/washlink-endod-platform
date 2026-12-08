const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const SellerRegistrationMySql = sequelize.define(
  'SellerRegistration',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    salesUserId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    shopName: { type: DataTypes.STRING, allowNull: false },
    managerName: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: true },
    location: { type: DataTypes.JSON, allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.ENUM('pending', 'approved', 'rejected'), allowNull: false, defaultValue: 'pending' },
    approvedBy: { type: DataTypes.STRING, allowNull: true },
    approvedAt: { type: DataTypes.DATE, allowNull: true },
    rejectionReason: { type: DataTypes.TEXT, allowNull: true },
    shopId: { type: DataTypes.STRING, allowNull: true },
  },
  {
    tableName: 'seller_registrations',
    timestamps: true,
    indexes: [{ fields: ['salesUserId', 'status'] }, { fields: ['createdAt'] }],
  }
);

module.exports = SellerRegistrationMySql;
