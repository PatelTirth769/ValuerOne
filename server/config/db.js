const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config();

// Create a connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root', // User needs to update this
    database: process.env.DB_NAME || 'ValuationDB',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Export the promise wrapper for async/await
module.exports = pool.promise();
