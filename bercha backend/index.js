require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initMySql } = require('./db/mysql');
const { syncMySqlModels } = require('./models/mysql');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

initMySql()
  .then(async () => {
    await syncMySqlModels();
    console.log('✅ Connected to MySQL');
  })
  .catch((err) => console.error('❌ MySQL connection failed:', err));

app.use('/api/users', require('./routes/user'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/categories', require('./routes/category'));
app.use('/api/orders', require('./routes/order'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/food-stock', require('./routes/foodStock'));
app.use('/api/delivery', require('./routes/delivery'));
app.use('/api/ads', require('./routes/Ad'));
app.use('/api/shops', require('./routes/shop'));
app.use('/api/payouts', require('./routes/payout'));
app.use('/api/sales', require('./routes/sales'));
app.use('/api/admin/sales', require('./routes/adminSales'));
app.use('/api/settings', require('./routes/settings'));
require('./telegramBot');

app.get('/', (req, res) => {
  res.send('Bercha Backend API');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
