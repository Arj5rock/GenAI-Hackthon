const mongoose = require('mongoose');
const path = require('path');
// Load env vars from parent directory
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'adminpassword123';

const resetAdmin = async () => {
    if (!MONGO_URI) {
        console.error("Error: MONGO_URI is not defined in .env");
        process.exit(1);
    }

    try {
        console.log('Connecting to MongoDB...');
        // console.log('Connecting to MongoDB at:', MONGO_URI); // Don't log URI with password
        await mongoose.connect(MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');

        let user = await User.findOne({ username: ADMIN_USERNAME });

        if (user) {
            console.log(`Admin user '${ADMIN_USERNAME}' found. Updating password...`);
            user.password = ADMIN_PASSWORD;
            await user.save();
            console.log('Admin password updated successfully.');
        } else {
            console.log(`Admin user '${ADMIN_USERNAME}' not found. Creating new admin...`);
            user = new User({
                username: ADMIN_USERNAME,
                password: ADMIN_PASSWORD,
                role: 'admin',
            });
            await user.save();
            console.log('Admin user created successfully.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error resetting admin:', err);
        process.exit(1);
    }
};

resetAdmin();
