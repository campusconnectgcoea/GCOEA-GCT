const dns = require('node:dns');

// Use public DNS servers for MongoDB Atlas SRV lookup
dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');

// Load .env for local scripts/development. Vercel injects environment variables itself.
try {
    require('node:process').loadEnvFile();
} catch (_) {
    // No local .env file is expected in production.
}

let connectionPromise;

async function connectDB() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI is missing. Set it in your local .env file and in Vercel Environment Variables.');
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(uri, {
            dbName: process.env.MONGODB_DB_NAME || 'campus_connect_gcoea',
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 10000
        }).then(() => {
            console.log('MongoDB Atlas connected successfully.');
            return mongoose.connection;
        }).catch((error) => {
            connectionPromise = null;
            console.error('MongoDB connection error:', error.message);
            throw error;
        });
    }

    return connectionPromise;
}

module.exports = connectDB;
