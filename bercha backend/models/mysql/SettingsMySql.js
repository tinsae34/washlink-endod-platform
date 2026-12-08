const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const SettingsMySql = sequelize.define(
  'Settings',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    key: { type: DataTypes.STRING, allowNull: false, unique: true },
    value: { type: DataTypes.JSON, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    updatedBy: { type: DataTypes.STRING, allowNull: true },
  },
  { tableName: 'settings', timestamps: true }
);

module.exports = SettingsMySql;
