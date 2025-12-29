const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const testLogin = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected!');

        // Find admin user
        const user = await User.findOne({ username: 'admin' });
        if (!user) {
            console.log('❌ Admin user not found in database!');
            process.exit(1);
        }

        console.log('✓ Admin user found:');
        console.log('  Username:', user.username);
        console.log('  Role:', user.role);
        console.log('  Hashed Password:', user.password.substring(0, 30) + '...');

        // Test password comparison
        const password = 'adminpassword123';
        const isMatch = await bcrypt.compare(password, user.password);
        console.log('\nPassword comparison test:');
        console.log('  Input password: ' + password);
        console.log('  Match result:', isMatch ? '✓ MATCH' : '❌ NO MATCH');

        if (!isMatch) {
            console.log('\n⚠️  Password does NOT match! Try resetting with: npm run seed');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

testLogin();
