const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

const resetAdmin = async () => {
  try {
    await mongoose.connect('mongodb+srv://kaleb:kalebeyasu@cluster0.lo71jhh.mongodb.net/?appName=Cluster0');
    console.log('Connected to MongoDB');

    // Update admin password
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    await Admin.updateOne({ username: 'admin' }, { password: hashedPassword });
    
    console.log('✅ Admin password reset to Admin123!');
    console.log('Username: admin');
    console.log('Password: Admin123!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
  }
};

resetAdmin();
