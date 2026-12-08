require('dotenv').config();

const { initMySql } = require('../db/mysql');
const {
  syncMySqlModels,
  ShopMySql,
  CategoryMySql,
  MenuMySql,
  OrderItemMySql,
  OrderMySql,
  ShopStockMySql,
} = require('../models/mysql');

const API_BASE_URL = 'http://api.msaqa.com';

const sellers = [
  {
    name: 'YONI BELECHE',
    location: {
      address: 'Beleche Market',
      city: 'Addis Ababa',
      coordinates: { latitude: 9.032, longitude: 38.7469 },
    },
    phone: '+251911000001',
    email: 'yoni.beleche@bercha.com',
    manager: {
      username: 'yoni_beleche',
      password: 'YoniBeleche@123',
      fullName: 'Yoni Beleche Manager',
    },
    bankAccount: {
      holderName: 'YONI BELECHE',
      bankName: 'Commercial Bank of Ethiopia',
      accountNumber: '1000000001',
    },
  },
  {
    name: 'MAME AWEDAY',
    location: {
      address: 'Aweday District',
      city: 'Harar',
      coordinates: { latitude: 9.4833, longitude: 42.0333 },
    },
    phone: '+251911000002',
    email: 'mame.aweday@bercha.com',
    manager: {
      username: 'mame_aweday',
      password: 'MameAweday@123',
      fullName: 'Mame Aweday Manager',
    },
    bankAccount: {
      holderName: 'MAME AWEDAY',
      bankName: 'Awash Bank',
      accountNumber: '1000000002',
    },
  },
  {
    name: 'KALEB HERNA',
    location: {
      address: 'Herna Market',
      city: 'Dire Dawa',
      coordinates: { latitude: 9.5928, longitude: 41.8661 },
    },
    phone: '+251911000003',
    email: 'kaleb.herna@bercha.com',
    manager: {
      username: 'kaleb_herna',
      password: 'KalebHerna@123',
      fullName: 'Kaleb Herna Manager',
    },
    bankAccount: {
      holderName: 'KALEB HERNA',
      bankName: 'Dashen Bank',
      accountNumber: '1000000003',
    },
  },
  {
    name: 'WEKYE BERCHA',
    location: {
      address: 'Bercha Center',
      city: 'Addis Ababa',
      coordinates: { latitude: 9.0054, longitude: 38.7636 },
    },
    phone: '+251911000004',
    email: 'wekye.bercha@bercha.com',
    manager: {
      username: 'wekye_bercha',
      password: 'WekyeBercha@123',
      fullName: 'Wekye Bercha Manager',
    },
    bankAccount: {
      holderName: 'WEKYE BERCHA',
      bankName: 'Bank of Abyssinia',
      accountNumber: '1000000004',
    },
  },
];

const productsData = [
  { name: 'Aweday', price: 1000, description: 'Fresh Aweday - Full Bundle' },
  { name: 'Mismar', price: 800, description: 'Premium Mismar' },
  { name: 'Beleche', price: 400, description: 'Quality Beleche' },
  { name: 'Hernia', price: 400, description: 'Fresh Hernia' },
  { name: 'Metcho', price: 350, description: 'Organic Metcho' },
  { name: 'Bahir Day', price: 200, description: 'Bahir Day Special' },
  { name: 'Wendo', price: 200, description: 'Fresh Wendo' },
  { name: 'Gelemso', price: 150, description: 'Premium Gelemso' },
  { name: 'Leyu', price: 300, description: 'Quality Leyu' },
];

const productImagePath = '/uploads/menu/bercha-product.jpg';

const seedData = async () => {
  console.log('\n🌱 Starting data seeding process...\n');

  console.log('🗑️  Clearing existing data...');
  await OrderItemMySql.destroy({ where: {} });
  await OrderMySql.destroy({ where: {} });
  await ShopStockMySql.destroy({ where: {} });
  await MenuMySql.destroy({ where: {} });
  await CategoryMySql.destroy({ where: {} });
  await ShopMySql.destroy({ where: {} });
  console.log('✅ Existing data cleared\n');

  console.log('👥 Creating sellers...');
  const createdSellers = [];
  for (const sellerData of sellers) {
    const seller = await ShopMySql.create({
      name: sellerData.name,
      location: sellerData.location,
      phone: sellerData.phone,
      email: sellerData.email,
      managerUsername: sellerData.manager.username,
      managerPassword: sellerData.manager.password,
      managerFullName: sellerData.manager.fullName,
      bankAccount: sellerData.bankAccount,
    });
    createdSellers.push(seller);
    console.log(`   ✓ Created seller: ${seller.name} (ID: ${seller.id})`);
  }
  console.log(`✅ ${createdSellers.length} sellers created\n`);

  console.log('📁 Creating categories...');
  const createdCategories = [];
  for (const productData of productsData) {
    const category = await CategoryMySql.create({
      name: productData.name,
      description: `${productData.name} Category`,
      image: productImagePath,
    });
    createdCategories.push(category);
    console.log(`   ✓ Created category: ${category.name} (ID: ${category.id})`);
  }
  console.log(`✅ ${createdCategories.length} categories created\n`);

  console.log('🍽️  Creating products (menus)...');
  let productCount = 0;
  const priceVariations = [0, 25, 50, 75];

  for (let i = 0; i < productsData.length; i += 1) {
    const productData = productsData[i];
    const category = createdCategories[i];

    for (let sellerIndex = 0; sellerIndex < createdSellers.length; sellerIndex += 1) {
      const seller = createdSellers[sellerIndex];
      const priceVariation = priceVariations[sellerIndex];
      const finalPrice = productData.price + priceVariation;

      const menu = await MenuMySql.create({
        name: productData.name,
        description: productData.description,
        price: finalPrice,
        categoryId: category.id,
        image: productImagePath,
        available: true,
        sellerId: seller.id,
      });
      productCount += 1;
      console.log(`   ✓ Created product: ${menu.name} - ${menu.price} ETB for ${seller.name}`);
    }
  }
  console.log(`✅ ${productCount} products created\n`);

  console.log('\n📊 SEEDING SUMMARY:');
  console.log('════════════════════════════════════════════════════════');
  console.log(`   Sellers created:     ${createdSellers.length}`);
  console.log(`   Categories created:  ${createdCategories.length}`);
  console.log(`   Products created:    ${productCount}`);
  console.log('════════════════════════════════════════════════════════');

  console.log('\n📋 SELLER CREDENTIALS:');
  console.log('════════════════════════════════════════════════════════');
  for (const seller of sellers) {
    console.log(`   ${seller.name}`);
    console.log(`   Username: ${seller.manager.username}`);
    console.log(`   Password: ${seller.manager.password}`);
    console.log('   ────────────────────────────────────────────────────');
  }
  console.log('════════════════════════════════════════════════════════');

  console.log('\n✅ Data seeding completed successfully!\n');
  console.log(`🌐 API Base URL: ${API_BASE_URL}`);
  console.log(`📷 Product Image: ${productImagePath}\n`);
};

const main = async () => {
  try {
    await initMySql();
    await syncMySqlModels();
    console.log('✅ MySQL connected');
    await seedData();
    console.log('✅ All operations completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
};

main();
