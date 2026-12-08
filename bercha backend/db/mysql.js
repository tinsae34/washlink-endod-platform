const { Sequelize } = require('sequelize');

const {
  MYSQL_DATABASE,
  MYSQL_USER,
  MYSQL_PASSWORD,
  MYSQL_HOST = '127.0.0.1',
  MYSQL_PORT = '3306',
  MYSQL_URL,
} = process.env;

const sequelize = MYSQL_URL
  ? new Sequelize(MYSQL_URL, { logging: false })
  : new Sequelize(MYSQL_DATABASE || 'bercha', MYSQL_USER || 'root', MYSQL_PASSWORD || '', {
      host: MYSQL_HOST,
      port: Number(MYSQL_PORT),
      dialect: 'mysql',
      logging: false,
    });

const initMySql = async () => {
  await sequelize.authenticate();
};

module.exports = { sequelize, initMySql };
