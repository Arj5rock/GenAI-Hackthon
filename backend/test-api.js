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

const req = http.request(options, (res) => {
    let data = '';
    console.log(`STATUS: ${res.statusCode}`);
    console.log(`HEADERS:`, res.headers);

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log('BODY:', data);
        try {
            const parsed = JSON.parse(data);
            console.log('\nParsed response:');
            console.log(parsed);
        } catch (e) {
            console.log('Could not parse as JSON');
        }
    });
});

req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

console.log('Sending login request...');
req.write(postData);
req.end();
