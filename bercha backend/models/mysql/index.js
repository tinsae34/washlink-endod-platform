const UserMySql = require('./UserMySql');
const AdminMySql = require('./AdminMySql');
const SalesUserMySql = require('./SalesUserMySql');
const SellerRegistrationMySql = require('./SellerRegistrationMySql');
const WithdrawalRequestMySql = require('./WithdrawalRequestMySql');
const CategoryMySql = require('./CategoryMySql');
const ShopMySql = require('./ShopMySql');
const MenuMySql = require('./MenuMySql');
const ShopStockMySql = require('./ShopStockMySql');
const OrderMySql = require('./OrderMySql');
const OrderItemMySql = require('./OrderItemMySql');
const SettingsMySql = require('./SettingsMySql');
const DeliveryDriverMySql = require('./DeliveryDriverMySql');
const PayoutMySql = require('./PayoutMySql');
const AdMySql = require('./AdMySql');
const FoodStockMySql = require('./FoodStockMySql');

SalesUserMySql.hasMany(SellerRegistrationMySql, { foreignKey: 'salesUserId', as: 'registrations' });
SellerRegistrationMySql.belongsTo(SalesUserMySql, { foreignKey: 'salesUserId', as: 'salesUser' });
SalesUserMySql.hasMany(WithdrawalRequestMySql, { foreignKey: 'salesUserId', as: 'withdrawals' });
WithdrawalRequestMySql.belongsTo(SalesUserMySql, { foreignKey: 'salesUserId', as: 'salesUser' });

CategoryMySql.hasMany(MenuMySql, { foreignKey: 'categoryId', as: 'menus' });
MenuMySql.belongsTo(CategoryMySql, { foreignKey: 'categoryId', as: 'category' });

ShopMySql.hasMany(MenuMySql, { foreignKey: 'sellerId', as: 'menus' });
MenuMySql.belongsTo(ShopMySql, { foreignKey: 'sellerId', as: 'seller' });

ShopMySql.hasMany(ShopStockMySql, { foreignKey: 'shopId', as: 'stocks' });
MenuMySql.hasMany(ShopStockMySql, { foreignKey: 'menuId', as: 'stocks' });
ShopStockMySql.belongsTo(ShopMySql, { foreignKey: 'shopId', as: 'shop' });
ShopStockMySql.belongsTo(MenuMySql, { foreignKey: 'menuId', as: 'menu' });

UserMySql.hasMany(OrderMySql, { foreignKey: 'userId', as: 'orders' });
OrderMySql.belongsTo(UserMySql, { foreignKey: 'userId', as: 'user' });

OrderMySql.hasMany(OrderItemMySql, { foreignKey: 'orderId', as: 'items' });
OrderItemMySql.belongsTo(OrderMySql, { foreignKey: 'orderId', as: 'order' });
OrderItemMySql.belongsTo(MenuMySql, { foreignKey: 'menuId', as: 'menu' });

PayoutMySql.belongsTo(ShopMySql, { foreignKey: 'sellerId', as: 'seller' });
ShopMySql.hasMany(PayoutMySql, { foreignKey: 'sellerId', as: 'payouts' });

const syncMySqlModels = async () => {
  await UserMySql.sync();
  await AdminMySql.sync();
  await SalesUserMySql.sync();
  await SellerRegistrationMySql.sync();
  await WithdrawalRequestMySql.sync();
  await CategoryMySql.sync();
  await ShopMySql.sync();
  await MenuMySql.sync();
  await ShopStockMySql.sync();
  await DeliveryDriverMySql.sync();
  await OrderMySql.sync();
  await OrderItemMySql.sync();
  await SettingsMySql.sync();
  await PayoutMySql.sync();
  await AdMySql.sync();
  await FoodStockMySql.sync();
};

module.exports = {
  UserMySql,
  AdminMySql,
  SalesUserMySql,
  SellerRegistrationMySql,
  WithdrawalRequestMySql,
  CategoryMySql,
  ShopMySql,
  MenuMySql,
  ShopStockMySql,
  OrderMySql,
  OrderItemMySql,
  SettingsMySql,
  DeliveryDriverMySql,
  PayoutMySql,
  AdMySql,
  FoodStockMySql,
  syncMySqlModels,
};
