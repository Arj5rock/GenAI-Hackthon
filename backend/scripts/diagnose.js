const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;

console.log("--- DIAGNOSTIC START ---");
console.log("1. Checking Environment Request...");
if (!MONGO_URI) {
    console.error("FAIL: MONGO_URI missing.");
    process.exit(1);
}
console.log("PASS: MONGO_URI found.");

const run = async () => {
    try {
        console.log("2. Attempting MongoDB Connection...");
        // connect
        await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log("PASS: MongoDB Connected!");
        console.log(`   Host: ${mongoose.connection.host}`);
        console.log(`   DB Name: ${mongoose.connection.name}`);

        console.log("3. Checking for Admin User...");
        const admin = await User.findOne({ username: 'admin' });
        if (admin) {
            console.log("PASS: Admin user found in DB.");
            console.log(`   Role: ${admin.role}`);
            console.log(`   ID: ${admin._id}`);
        } else {
            console.error("FAIL: Admin user NOT found in DB. saving...");
            const newAdmin = new User({ username: 'admin', password: 'adminpassword123', role: 'admin' });
            await newAdmin.save();
            console.log("FIXED: Admin user created.");
        }

        console.log("4. Attempting to create a Test User (simulating registration)...");
        const testUsername = 'diagnostic_test_user_' + Date.now();
        const testUser = new User({
            username: testUsername,
            password: 'password123',
            role: 'user'
        });
        await testUser.save();
        console.log(`PASS: Created user '${testUsername}'. Data writing is working.`);

        console.log("--- DIAGNOSTIC END: SUCCESS ---");
        console.log("If this script works, but the App fails, then:");
        console.log("1. The Backend Server is NOT running.");
        console.log("2. OR The Backend Server crashed (check terminal logs).");
        console.log("3. OR The Frontend cannot reach localhost:5000 (Network/Firewall).");

        process.exit(0);

    } catch (err) {
        console.log("--- DIAGNOSTIC END: FAILED ---");
        console.error("Error:", err);
        process.exit(1);
    }
};

run();
