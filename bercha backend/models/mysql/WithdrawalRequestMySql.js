const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const WithdrawalRequestMySql = sequelize.define(
  'WithdrawalRequest',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    userType: { type: DataTypes.ENUM('sales', 'driver'), allowNull: false, defaultValue: 'sales' },
    salesUserId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    driver: { type: DataTypes.STRING, allowNull: true },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    reason: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.ENUM('pending', 'approved', 'rejected', 'paid'), allowNull: false, defaultValue: 'pending' },
    approvedBy: { type: DataTypes.STRING, allowNull: true },
    approvedAt: { type: DataTypes.DATE, allowNull: true },
    paidAt: { type: DataTypes.DATE, allowNull: true },
    paymentFile: { type: DataTypes.STRING, allowNull: true },
    rejectionReason: { type: DataTypes.TEXT, allowNull: true },
    reference: { type: DataTypes.STRING, allowNull: true },
  },
  {
    tableName: 'withdrawal_requests',
    timestamps: true,
    indexes: [{ fields: ['salesUserId', 'status'] }, { fields: ['createdAt'] }],
  }
);

module.exports = WithdrawalRequestMySql;
