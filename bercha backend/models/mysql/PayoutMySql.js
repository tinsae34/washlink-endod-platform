const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const PayoutMySql = sequelize.define(
  'Payout',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    sellerId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    processedAt: { type: DataTypes.DATE, allowNull: true },
    reference: { type: DataTypes.STRING, allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    processedBy: { type: DataTypes.STRING, allowNull: true },
  },
  {
    tableName: 'payouts',
    timestamps: true,
    indexes: [{ fields: ['sellerId', 'status'] }, { fields: ['createdAt'] }],
  }
);

module.exports = PayoutMySql;
