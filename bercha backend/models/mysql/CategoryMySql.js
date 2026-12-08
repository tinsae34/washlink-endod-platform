const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const CategoryMySql = sequelize.define(
  'Category',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    image: { type: DataTypes.STRING, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'categories', timestamps: true }
);

module.exports = CategoryMySql;
