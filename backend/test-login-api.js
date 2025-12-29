const http = require('http');

const postData = JSON.stringify({
    username: 'admin',
    password: 'adminpassword123'
});

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

console.log('Sending login request to http://localhost:5000/api/auth/login');
console.log('Credentials: admin / adminpassword123');

const req = http.request(options, (res) => {
    let data = '';
    console.log(`Status: ${res.statusCode}`);

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const parsed = JSON.parse(data);
            if (res.statusCode === 200 && parsed.token) {
                console.log('✓ Login successful!');
                console.log('Token received:', parsed.token.substring(0, 50) + '...');
                process.exit(0);
            } else {
                console.log('❌ Login failed:', parsed.message || data);
                process.exit(1);
            }
        } catch (e) {
            console.log('Response:', data);
            process.exit(1);
        }
    });
});

req.on('error', (e) => {
    console.error('❌ Connection error:', e.code, e.message);
    if (e.code === 'ECONNREFUSED') {
        console.error('   Server is not running on port 5000');
    }
    process.exit(1);
});

req.on('timeout', () => {
    console.error('❌ Request timeout');
    req.destroy();
    process.exit(1);
});

req.setTimeout(5000);

req.write(postData);
req.end();

setTimeout(() => {
    console.error('❌ Test timed out');
    process.exit(1);
}, 10000);
