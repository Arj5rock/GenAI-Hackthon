const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const Product = require('../models/Product');

const MONGO_URI = process.env.MONGO_URI;

const products = [
    { name: 'Product A', price: '$29.99', description: 'High-quality product', icon: '📦' },
    { name: 'Product B', price: '$49.99', description: 'Premium product', icon: '📦' },
    { name: 'Super Secure Vault', price: '$999.99', description: 'Unbreakable storage', icon: '🔒' },
    { name: 'Hacker Hoodie', price: '$59.99', description: 'Anonymous wear', icon: '🧥' }
];

const seedProducts = async () => {
    if (!MONGO_URI) {
        console.error("Error: MONGO_URI is not defined.");
        process.exit(1);
    }
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('Connected.');

        await Product.deleteMany({}); // Clear existing
        console.log('Cleared existing products.');

        await Product.insertMany(products);
        console.log('Products seeded successfully.');

        process.exit(0);
    } catch (err) {
        console.error('Error seeding products:', err);
        process.exit(1);
    }
};

seedProducts();
