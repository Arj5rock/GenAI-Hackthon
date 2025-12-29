const http = require('http');

console.log("Testing GET http://localhost:5000/api/auth/leaderboard...");

const req = http.get('http://localhost:5000/api/auth/leaderboard', (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log('BODY snippet:', body.substring(0, 500));
    });
});

req.on('error', (e) => {
    console.error(`PROBLEM: ${e.message}`);
});
