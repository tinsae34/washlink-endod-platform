const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const AdMySql = sequelize.define(
  'Ad',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    images: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'ads', timestamps: true }
);

module.exports = AdMySql;
