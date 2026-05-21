const http = require('http');
const https = require('https');

// Helper to perform simple HTTPS/HTTP GET
function fetchJSON(url) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        client.get(url, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    resolve(body);
                }
            });
        }).on('error', reject);
    });
}

// Helper to perform HTTPS POST
function postRequest(url, postData) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const options = {
            hostname: urlObj.hostname,
            port: 443,
            path: urlObj.pathname + urlObj.search,
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                resolve(body.trim());
            });
        });

        req.on('error', reject);
        req.write(postData);
        req.end();
    });
}

async function main() {
    try {
        console.log("1. Generating temporary email from 1secmail...");
        const emails = await fetchJSON('https://www.1secmail.com/api/v1/?action=genRandomMailbox&count=1');
        if (!emails || emails.length === 0) {
            throw new Error("Failed to generate temp email");
        }
        const email = emails[0];
        console.log("Generated Email:", email);
        const [login, domain] = email.split('@');

        console.log("2. Registering bucket on kvdb.io with this email...");
        const postData = `email=${encodeURIComponent(email)}`;
        const bucketId = await postRequest('https://kvdb.io/', postData);
        console.log("Returned Bucket ID:", bucketId);

        if (!bucketId || bucketId.includes("error") || bucketId.length > 30) {
            throw new Error("Invalid bucket ID returned: " + bucketId);
        }

        console.log("3. Waiting for verification email (polling 1secmail inbox every 5 seconds for up to 60s)...");
        let messageId = null;
        for (let i = 0; i < 12; i++) {
            await new Promise(r => setTimeout(r, 5000));
            console.log(`Polling inbox... (attempt ${i + 1}/12)`);
            const messages = await fetchJSON(`https://www.1secmail.com/api/v1/?action=getMessages&login=${login}&domain=${domain}`);
            if (messages && messages.length > 0) {
                console.log("Email received!");
                messageId = messages[0].id;
                break;
            }
        }

        if (!messageId) {
            throw new Error("Verification email did not arrive in 60 seconds.");
        }

        console.log("4. Reading verification email...");
        const msg = await fetchJSON(`https://www.1secmail.com/api/v1/?action=readMessage&login=${login}&domain=${domain}&id=${messageId}`);
        const bodyText = msg.body || msg.textBody || "";
        
        // Find verification URL (starts with https://kvdb.io/verify/ or contains verify)
        const match = bodyText.match(/https:\/\/kvdb\.io\/verify\/[a-zA-Z0-9_\-\/]+/);
        if (!match) {
            console.log("Email body snippet:", bodyText.slice(0, 500));
            throw new Error("Verification link not found in email body");
        }
        const verifyUrl = match[0];
        console.log("Found Verification URL:", verifyUrl);

        console.log("5. Activating bucket by clicking verification URL...");
        const activationResult = await fetchJSON(verifyUrl);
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
