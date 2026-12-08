const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const UserMySql = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    phone: { type: DataTypes.STRING, allowNull: false, unique: true },
    name: { type: DataTypes.STRING, allowNull: true },
    telegramId: { type: DataTypes.STRING, allowNull: true, unique: true },
    telegramUsername: { type: DataTypes.STRING, allowNull: true },
    isFromTelegram: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  {
    tableName: 'users',
    timestamps: true,
  }
);

module.exports = UserMySql;
