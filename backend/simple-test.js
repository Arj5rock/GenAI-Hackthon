// Simpler test that just tries to connect
const http = require('http');

const postData = JSON.stringify({ username: 'admin', password: 'adminpassword123' });

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    },
    timeout: 3000
};

let responseDone = false;

const req = http.request(options, (res) => {
    console.log(`HTTP ${res.statusCode}`);
    let data = '';
    
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        responseDone = true;
        try {
            const json = JSON.parse(data);
            if (json.token) {
                console.log('✅ SUCCESS - Login worked!');
                console.log('Token: ' + json.token.substring(0, 40) + '...');
            } else {
                console.log('❌ FAILED - ' + (json.message || data));
            }
        } catch (e) {
            console.log('Response: ' + data);
        }
        process.exit(0);
    });
});

req.on('error', (e) => {
    if (!responseDone) {
        console.log('❌ Connection failed: ' + e.code);
        process.exit(1);
    }
});

req.write(postData);
req.end();
