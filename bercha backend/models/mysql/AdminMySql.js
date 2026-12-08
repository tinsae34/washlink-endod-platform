const { DataTypes } = require('sequelize');
const { sequelize } = require('../../db/mysql');

const AdminMySql = sequelize.define(
  'Admin',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
  },
  {
    tableName: 'admins',
    timestamps: true,
  }
);

module.exports = AdminMySql;
