require('dotenv').config();
const mongoose = require('mongoose');
const Menu = require('./models/Menu');
const Shop = require('./models/Shop');

const MONGO_URI = process.env.MONGO_URI;

async function fixMenuSellers() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const shops = await Shop.find();
        if (shops.length === 0) {
            console.log('❌ No shops found. Please run seedShops.js first.');
            process.exit(1);
        }
        console.log(`Found ${shops.length} shops.`);

        const menuItems = await Menu.find();
        console.log(`Found ${menuItems.length} menu items.`);

        let updatedCount = 0;
        for (const item of menuItems) {
            // Assign a random shop
            const randomShop = shops[Math.floor(Math.random() * shops.length)];
            item.seller = randomShop._id;
            await item.save();
            updatedCount++;
        }

        console.log(`✅ Updated ${updatedCount} menu items with seller information.`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error updating menu sellers:', error);
        process.exit(1);
    }
}

fixMenuSellers();
