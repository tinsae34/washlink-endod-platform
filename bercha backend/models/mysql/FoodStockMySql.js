const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const FoodStockMySql = sequelize.define(
  'FoodStock',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    category: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'ሌሎች' },
    unit: { type: DataTypes.STRING, allowNull: false, defaultValue: 'kg' },
    quantity: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    usedInMenus: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  },
  { tableName: 'food_stocks', timestamps: true }
);

module.exports = FoodStockMySql;
