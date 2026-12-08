const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const MenuMySql = sequelize.define(
  'Menu',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    price: { type: DataTypes.FLOAT, allowNull: false },
    categoryId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    image: { type: DataTypes.STRING, allowNull: true },
    available: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sellerId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  },
  { tableName: 'menus', timestamps: true }
);

module.exports = MenuMySql;
