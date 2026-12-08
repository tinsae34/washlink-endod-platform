const mongoose = require('mongoose');
require('dotenv').config();

const Category = require('./models/Category');
const Menu = require('./models/Menu');
const PaymentMethod = require('./models/PaymentMethod');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const sampleCategories = [
  {
    name: 'Main Dishes',
    description: 'Hearty main courses and entrees'
  },
  {
    name: 'Appetizers',
    description: 'Light starters and snacks'
  },
  {
    name: 'Beverages',
    description: 'Hot and cold drinks'
  },
  {
    name: 'Desserts',
    description: 'Sweet treats and desserts'
  }
];

const samplePaymentMethods = [
  {
    bankName: 'Bank of Ethiopia',
    accountNumber: '1234567890'
  },
  {
    bankName: 'Commercial Bank of Ethiopia',
    accountNumber: '0987654321'
  },
  {
    bankName: 'Dashen Bank',
    accountNumber: '5555666677'
  }
];

async function createSampleData() {
  try {
    console.log('🗑️ Clearing existing data...');
    await Category.deleteMany({});
    await Menu.deleteMany({});
    await PaymentMethod.deleteMany({});

    console.log('📁 Creating categories...');
    const categories = await Category.insertMany(sampleCategories);
    console.log(`✅ Created ${categories.length} categories`);

    console.log('🍽️ Creating menu items...');
    const sampleMenuItems = [
      // Main Dishes
      {
        name: 'Injera with Doro Wot',
        description: 'Traditional Ethiopian chicken stew served with injera bread',
        price: 15.99,
        category: categories.find(c => c.name === 'Main Dishes')._id,
        available: true
      },
      {
        name: 'Kitfo',
        description: 'Ethiopian style steak tartare with spices',
        price: 18.50,
        category: categories.find(c => c.name === 'Main Dishes')._id,
        available: true
      },
      {
        name: 'Veggie Combo',
        description: 'Mixed vegetarian dishes with injera',
        price: 12.99,
        category: categories.find(c => c.name === 'Main Dishes')._id,
        available: true
      },
      
      // Appetizers
      {
        name: 'Sambusa',
        description: 'Crispy pastries filled with meat or vegetables',
        price: 6.99,
        category: categories.find(c => c.name === 'Appetizers')._id,
        available: true
      },
      {
        name: 'Timatim Salad',
        description: 'Fresh tomato and onion salad with jalapeños',
        price: 4.99,
        category: categories.find(c => c.name === 'Appetizers')._id,
        available: true
      },
      
      // Beverages
      {
        name: 'Ethiopian Coffee',
        description: 'Traditional Ethiopian coffee ceremony style',
        price: 3.99,
        category: categories.find(c => c.name === 'Beverages')._id,
        available: true
      },
      {
        name: 'Fresh Mango Juice',
        description: 'Freshly squeezed mango juice',
        price: 4.50,
        category: categories.find(c => c.name === 'Beverages')._id,
        available: true
      },
      {
        name: 'Tej (Honey Wine)',
        description: 'Traditional Ethiopian honey wine',
        price: 8.99,
        category: categories.find(c => c.name === 'Beverages')._id,
        available: true
      },
      
      // Desserts
      {
        name: 'Honey Cake',
        description: 'Sweet Ethiopian honey cake',
        price: 5.99,
        category: categories.find(c => c.name === 'Desserts')._id,
        available: true
      },
      {
        name: 'Fresh Fruit Platter',
        description: 'Seasonal fresh fruits',
        price: 7.50,
        category: categories.find(c => c.name === 'Desserts')._id,
        available: true
      }
    ];

    const menuItems = await Menu.insertMany(sampleMenuItems);
    console.log(`✅ Created ${menuItems.length} menu items`);

    console.log('💳 Creating payment methods...');
    const paymentMethods = await PaymentMethod.insertMany(samplePaymentMethods);
    console.log(`✅ Created ${paymentMethods.length} payment methods`);

    console.log('🎉 Sample data created successfully!');
    console.log('\n📋 Summary:');
    console.log(`- ${categories.length} Categories`);
    console.log(`- ${menuItems.length} Menu Items`);
    console.log(`- ${paymentMethods.length} Payment Methods`);
    
    console.log('\n🚀 You can now:');
    console.log('1. Browse menu in your frontend');
    console.log('2. Add items to cart');
    console.log('3. Test checkout flow');
    console.log('4. Upload images for menu items via admin panel');

  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  } finally {
    mongoose.connection.close();
  }
}

createSampleData(); 