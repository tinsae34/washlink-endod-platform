require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initMySql } = require('../db/mysql');
const { syncMySqlModels, AdminMySql } = require('../models/mysql');

const createAdmin = async () => {
  try {
    await initMySql();
    await syncMySqlModels();
    console.log('✅ Connected to MySQL');

    const existingAdmin = await AdminMySql.findOne({ where: { username: 'admin' } });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      process.exit(0);
    }

    const username = 'admin';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    await AdminMySql.create({
      username,
      password: hashedPassword,
    });

    console.log('✅ Admin user created successfully!');
    console.log(`Username: ${username}`);
    console.log(`Password: ${password}`);
    console.log('\n⚠️  IMPORTANT: Please change the password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
