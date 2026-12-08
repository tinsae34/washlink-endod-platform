const { DataTypes, Op } = require('sequelize');
const { sequelize } = require('../../db/mysql');
const { formatShop, formatMenu } = require('../../utils/mongoLike');

const ShopStockMySql = sequelize.define(
  'ShopStock',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    shopId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    menuId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    inStock: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    lastUpdated: { type: DataTypes.DATE, allowNull: true },
    updatedBy: { type: DataTypes.STRING, allowNull: true },
  },
  {
    tableName: 'shop_stocks',
    timestamps: true,
    indexes: [{ unique: true, fields: ['shopId', 'menuId'] }],
  }
);

ShopStockMySql.getAvailableShops = async function getAvailableShops(menuId) {
  const ShopMySql = require('./ShopMySql');
  const MenuMySql = require('./MenuMySql');
  const rows = await ShopStockMySql.findAll({
    where: { menuId: Number(menuId), inStock: true, quantity: { [Op.gt]: 0 } },
    include: [
      { model: ShopMySql, as: 'shop', attributes: ['id', 'name', 'location', 'phone'] },
      { model: MenuMySql, as: 'menu', attributes: ['id', 'name', 'price'] },
    ],
  });
  return rows.map((r) => {
    const p = r.get({ plain: true });
    return {
      ...p,
      _id: p.id,
      shop: p.shop ? formatShop(p.shop) : null,
      menu: p.menu ? formatMenu(p.menu) : null,
    };
  });
};

ShopStockMySql.getShopInventory = async function getShopInventory(shopId) {
  const MenuMySql = require('./MenuMySql');
  const CategoryMySql = require('./CategoryMySql');
  const rows = await ShopStockMySql.findAll({
    where: { shopId: Number(shopId) },
    include: [
      {
        model: MenuMySql,
        as: 'menu',
        attributes: ['id', 'name', 'description', 'price', 'categoryId', 'image'],
        include: [{ model: CategoryMySql, as: 'category', attributes: ['id', 'name', 'image', 'description'] }],
      },
    ],
    order: [[{ model: MenuMySql, as: 'menu' }, 'name', 'ASC']],
  });
  return rows.map((r) => {
    const p = r.get({ plain: true });
    return {
      ...p,
      _id: p.id,
      shop: p.shopId,
      menu: p.menu ? formatMenu(p.menu) : null,
    };
  });
};

module.exports = ShopStockMySql;
