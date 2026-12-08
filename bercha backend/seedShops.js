require('dotenv').config();
const mongoose = require('mongoose');
const Shop = require('./models/Shop');
const ShopStock = require('./models/ShopStock');
const Menu = require('./models/Menu');

const MONGO_URI = process.env.MONGO_URI;

// Sample shops data
const shopsData = [
  {
    name: '4 Kilo Branch',
    location: {
      address: '123 Main Street, Near Edna Mall',
      city: '4 Kilo',
      coordinates: {
        latitude: 9.0320,
        longitude: 38.7469
      }
    },
    phone: '+251911234567',
    email: '4kilo@mesaqa.com',
    manager: {
      username: 'manager_4kilo',
      password: 'password123',
      fullName: 'Abebe Kebede'
    }
  },
  {
    name: 'Mexico Branch',
    location: {
      address: '456 Second Avenue, Mexico Square',
      city: 'Mexico',
      coordinates: {
        latitude: 9.0050,
        longitude: 38.7636
      }
    },
    phone: '+251922345678',
    email: 'mexico@mesaqa.com',
    manager: {
      username: 'manager_mexico',
      password: 'password123',
      fullName: 'Tigist Alemu'
    }
  },
  {
    name: 'Bole Branch',
    location: {
      address: '789 Bole Road, Atlas Area',
      city: 'Bole',
      coordinates: {
        latitude: 8.9950,
        longitude: 38.7900
      }
    },
    phone: '+251933456789',
    email: 'bole@mesaqa.com',
    manager: {
      username: 'manager_bole',
      password: 'password123',
      fullName: 'Dawit Tesfaye'
    }
  }
];

async function seedShops() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing shops and stock data
    await Shop.deleteMany({});
    await ShopStock.deleteMany({});
    console.log('🗑️  Cleared existing shop data');

    // Create shops
    const createdShops = await Shop.insertMany(shopsData);
    console.log(`✅ Created ${createdShops.length} shops`);

    // Get all menu items
    const menuItems = await Menu.find();
    console.log(`📋 Found ${menuItems.length} menu items`);

    if (menuItems.length === 0) {
      console.log('⚠️  No menu items found. Please seed menu items first.');
      process.exit(0);
    }

    // Create sample stock data for each shop
    const stockData = [];

    for (const shop of createdShops) {
      console.log(`\n📦 Creating stock for ${shop.name}...`);

      for (const menu of menuItems) {
        // Randomly assign stock status for demonstration
        const inStock = Math.random() > 0.3; // 70% chance of being in stock
        const quantity = inStock ? Math.floor(Math.random() * 50) + 10 : 0;

        stockData.push({
          shop: shop._id,
          menu: menu._id,
          inStock,
          quantity,
          updatedBy: shop.manager.username,
          lastUpdated: new Date()
        });
      }
    }

    // Insert all stock data
    await ShopStock.insertMany(stockData);
    console.log(`\n✅ Created ${stockData.length} stock entries`);

    // Display summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 SEED SUMMARY');
    console.log('='.repeat(50));

    for (const shop of createdShops) {
      const stockCount = await ShopStock.countDocuments({ 
        shop: shop._id, 
        inStock: true 
      });
      
      console.log(`\n🏪 ${shop.name}`);
      console.log(`   Location: ${shop.location.city}`);
      console.log(`   Manager: ${shop.manager.username} (${shop.manager.fullName})`);
      console.log(`   Items in stock: ${stockCount}/${menuItems.length}`);
    }

    console.log('\n' + '='.repeat(50));
    console.log('✅ Seeding completed successfully!');
    console.log('='.repeat(50));
    console.log('\n📝 Login credentials for testing:');
    console.log('   Username: manager_4kilo | Password: password123');
    console.log('   Username: manager_mexico | Password: password123');
    console.log('   Username: manager_bole | Password: password123');
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding shops:', error);
    process.exit(1);
  }
}

// Run the seed function
seedShops();
