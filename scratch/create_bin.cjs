const https = require('https');

const data = JSON.stringify({
    users: [],
    logs: [],
    txns: []
});

const options = {
    hostname: 'jsonhosting.com',
    port: 443,
    path: '/api/json',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
    }
};

const req = https.request(options, (res) => {
    console.log("STATUS CODE:", res.statusCode);
    console.log("HEADERS:", res.headers);
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log("RESPONSE (first 300 chars):", body.slice(0, 300));
    });
});

req.on('error', (error) => {
    console.error("ERROR:", error);
});

req.write(data);
req.end();
