const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

const createYonasAdmin = async () => {
  try {
    await mongoose.connect('mongodb+srv://kaleb:kalebeyasu@cluster0.lo71jhh.mongodb.net/?appName=Cluster0');
    console.log('Connected to MongoDB');

    // Check if admin exists
    const existing = await Admin.findOne({ username: 'yonas_admin' });
    if (existing) {
      console.log('yonas_admin already exists');
      await mongoose.disconnect();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('Admin123!', 10);

    // Create admin
    const admin = new Admin({
      username: 'yonas_admin',
      password: hashedPassword
    });

    await admin.save();
    console.log('✅ Admin created successfully');
    console.log('Username: yonas_admin');
    console.log('Password: Admin123!');

  } catch (error) {
    console.error('❌ Error creating admin:', error);
  } finally {
    await mongoose.disconnect();
  }
};

createYonasAdmin();
