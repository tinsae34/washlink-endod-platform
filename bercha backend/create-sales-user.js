const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const SalesUser = require('./models/SalesUser');

const createSalesUser = async () => {
  try {
    await mongoose.connect('mongodb+srv://kaleb:kalebeyasu@cluster0.lo71jhh.mongodb.net/?appName=Cluster0');
    console.log('Connected to MongoDB');

    // Check if sales user exists
    const existing = await SalesUser.findOne({ username: 'salesagent' });
    if (existing) {
      console.log('Sales user already exists');
      await mongoose.disconnect();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('Sales123!', 10);

    // Create sales user
    const salesUser = new SalesUser({
      username: 'salesagent',
      password: hashedPassword,
      fullName: 'Sales Agent',
      phone: '0922222222',
      email: 'sales@agent.com',
      commissionPerSeller: 100,
      isActive: true
    });

    await salesUser.save();
    console.log('✅ Sales user created successfully');
    console.log('Username: salesagent');
    console.log('Password: Sales123!');

  } catch (error) {
    console.error('❌ Error creating sales user:', error);
  } finally {
    await mongoose.disconnect();
  }
};

createSalesUser();
