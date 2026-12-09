// Secure CLI helper to create an Admin account in MongoDB.
// Run: node create-admin.js
const readline = require('readline');
const connectDB = require('./db');
const Admin = require('./models/Admin');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(r => rl.question(q, r));
(async () => { try {
    await connectDB();
    const username = (await ask('Admin name/username: ')).trim();
    const email = (await ask('Email: ')).trim().toLowerCase();
    const phone = (await ask('Phone: ')).trim();
    const orgs = (await ask('Assigned club(s)/committee(s), comma-separated: ')).split(',').map(x => x.trim()).filter(Boolean);
    const password = await ask('Password: ');
    if (!username || !email || !password || !orgs.length)
        throw new Error('Name, email, password and at least one assignment are required.');
    if (password.length < 8)
        throw new Error('Use a password of at least 8 characters.');
    if (await Admin.findOne({ email }))
        throw new Error('This email already exists.');
    const admin = new Admin({ username, email, phone, clubCommittee: orgs, password, active: true });
    await admin.save();
    console.log('Admin created. Password is stored hashed.');
}
catch (e) {
    console.error('Admin creation failed:', e.message);
}
finally {
    rl.close();
    process.exit();
} })();
