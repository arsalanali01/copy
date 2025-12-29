
// @ts-nocheck
const fetch = globalThis.fetch || require('node:http'); // Fallback if needed, but assuming Node 18+

async function main() {
    const API_URL = "http://localhost:4000/api";

    console.log("1. Logging in...");
    const loginRes = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: "manager@example.com", password: "password123" })
    });

    if (!loginRes.ok) {
        console.error("Login failed:", loginRes.status, await loginRes.text());
        return;
    }

    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log("Login success. Token obtained.");

    console.log("2. Fetching Complaints...");
    const compRes = await fetch(`${API_URL}/complaints/neighbor`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    console.log("Response Status:", compRes.status);
    const text = await compRes.text();
    console.log("Response Body:", text);
}

main().catch(console.error);
