const http = require('http');
const https = require('https');

function requestJSON(url, method = 'GET', headers = {}, body = null) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        const urlObj = new URL(url);
        const options = {
            hostname: urlObj.hostname,
            port: urlObj.port || (url.startsWith('https') ? 443 : 80),
            path: urlObj.pathname + urlObj.search,
            method,
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                ...headers
            }
        };

        if (body && typeof body === 'object') {
            body = JSON.stringify(body);
        }

        const req = client.request(options, (res) => {
            let resBody = '';
            res.on('data', (chunk) => resBody += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(resBody));
                } catch (e) {
                    resolve(resBody);
                }
            });
        });

        req.on('error', reject);
        if (body) req.write(body);
        req.end();
    });
}

function postForm(url, postData) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const options = {
            hostname: urlObj.hostname,
            port: 443,
            path: urlObj.pathname + urlObj.search,
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Content-Length': Buffer.byteLength(postData),
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
            }
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve(body.trim()));
        });

        req.on('error', reject);
        req.write(postData);
        req.end();
    });
}

async function main() {
    try {
        console.log("1. Fetching mail.tm domains...");
        const domainsRes = await requestJSON('https://api.mail.tm/domains');
        const domains = domainsRes['hydra:member'] || domainsRes;
        if (!domains || domains.length === 0) {
            throw new Error("Failed to fetch mail.tm domains: " + JSON.stringify(domainsRes));
        }
        const domain = domains[0].domain;
        const randomStr = Math.random().toString(36).substring(2, 10);
        const email = `citadel_${randomStr}@${domain}`;
        const password = `CitadelPass_${randomStr}`;
        console.log("Generated Email:", email);

        console.log("2. Creating mail.tm account...");
        const accountRes = await requestJSON('https://api.mail.tm/accounts', 'POST', {}, { address: email, password });
        console.log("Account Creation Result:", accountRes.address ? "Success!" : JSON.stringify(accountRes));

        console.log("3. Acquiring JWT Token...");
        const tokenRes = await requestJSON('https://api.mail.tm/token', 'POST', {}, { address: email, password });
        const token = tokenRes.token;
        if (!token) {
            throw new Error("Failed to get JWT token: " + JSON.stringify(tokenRes));
        }
        console.log("JWT Token acquired successfully.");

        console.log("4. Registering bucket on kvdb.io...");
        const postData = `email=${encodeURIComponent(email)}`;
        const bucketId = await postForm('https://kvdb.io/', postData);
        console.log("Returned Bucket ID:", bucketId);

        if (!bucketId || bucketId.includes("error") || bucketId.length > 30) {
            throw new Error("Invalid bucket ID returned: " + bucketId);
        }

        console.log("5. Waiting for verification email (polling mail.tm every 5 seconds for up to 60s)...");
        let messageId = null;
        const authHeader = { 'Authorization': `Bearer ${token}` };
        
        for (let i = 0; i < 12; i++) {
            await new Promise(r => setTimeout(r, 5000));
            console.log(`Polling inbox... (attempt ${i + 1}/12)`);
            const msgsRes = await requestJSON('https://api.mail.tm/messages', 'GET', authHeader);
            const messages = msgsRes['hydra:member'] || msgsRes;
            if (messages && messages.length > 0) {
                console.log("Email received!");
                messageId = messages[0].id;
                break;
            }
        }

        if (!messageId) {
            throw new Error("Verification email did not arrive in 60 seconds.");
        }

        console.log("6. Reading verification email...");
        const msg = await requestJSON(`https://api.mail.tm/messages/${messageId}`, 'GET', authHeader);
        const bodyText = msg.text || msg.html || msg.body || "";
        
        // Find verification URL (starts with https://kvdb.io/verify/ or contains verify)
        const match = bodyText.match(/https:\/\/kvdb\.io\/verify\/[a-zA-Z0-9_\-\/]+/);
        if (!match) {
            console.log("Email body snippet:", bodyText.slice(0, 500));
            throw new Error("Verification link not found in email body");
        }
        const verifyUrl = match[0];
        console.log("Found Verification URL:", verifyUrl);

        console.log("7. Activating bucket by clicking verification URL...");
        const activationResult = await requestJSON(verifyUrl);
        console.log("Activation result summary:", typeof activationResult === 'string' ? activationResult.slice(0, 300) : JSON.stringify(activationResult));

        console.log("\n🎉 SUCCESS! FULLY ACTIVATED BUCKET:");
        console.log("-----------------------------------------");
        console.log(`BUCKET_ID: "${bucketId}"`);
        console.log(`TEST_WRITE_CMD: curl -d "hello" https://kvdb.io/${bucketId}/test_key`);
        console.log("-----------------------------------------");

    } catch (e) {
        console.error("An error occurred during verification:", e.message);
    }
}

main();
