const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../../db/mysql');

const SalesUserMySql = sequelize.define(
  'SalesUser',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    fullName: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdBy: { type: DataTypes.STRING, allowNull: true },
    registrationCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    approvedCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    totalEarnings: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    pendingWithdrawal: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    paidOut: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    commissionPerSeller: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 100 },
  },
  {
    tableName: 'sales_users',
    timestamps: true,
  }
);

SalesUserMySql.beforeCreate(async (salesUser) => {
  salesUser.password = await bcrypt.hash(salesUser.password, 10);
});

SalesUserMySql.prototype.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = SalesUserMySql;
