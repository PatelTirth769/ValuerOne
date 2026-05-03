const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function setupDatabase() {
    console.log("Connecting to MySQL Server...");

    let connection;
    try {
        // 1. Connect to MySQL Server (without selecting database yet)
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'root',
        });

        console.log("Connected to MySQL.");

        // 2. Create Database
        const dbName = process.env.DB_NAME || 'ValuationDB';
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        console.log(`Database '${dbName}' checked/created.`);

        // 3. Use Database
        await connection.changeUser({ database: dbName });

        // 4. Create Tables

        // Table 1: Valuation Registrations
        const createValuationTable = `
            CREATE TABLE IF NOT EXISTS valuation_registrations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                property_type VARCHAR(50) NOT NULL,
                city VARCHAR(100) NOT NULL,
                state VARCHAR(100) NOT NULL,
                location TEXT NOT NULL,
                property_name VARCHAR(255) NOT NULL,
                institution VARCHAR(255),
                certificate_path VARCHAR(255) NOT NULL,
                certificate_type VARCHAR(100),
                pan VARCHAR(20),
                aadhar VARCHAR(20),
                phone VARCHAR(20) NOT NULL,
                email VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await connection.query(createValuationTable);
        console.log("Table 'valuation_registrations' checked/created.");

        // Table 2: Customer Registrations (New)
        const createCustomerTable = `
            CREATE TABLE IF NOT EXISTS customer_registrations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(255) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                cin VARCHAR(50),
                gst VARCHAR(50),
                organization VARCHAR(255),
                valuation_size VARCHAR(50) NOT NULL,
                num_employees VARCHAR(50) NOT NULL,
                purpose VARCHAR(100) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await connection.query(createCustomerTable);
        console.log("Table 'customer_registrations' checked/created.");

        console.log("Setup Complete! Database and Tables are ready.");

    } catch (error) {
        console.error("Database Setup Failed:", error.message);
        console.log("---------------------------------------------------");
        console.log("TIP: Check your .env file in server folder.");
        console.log("Make sure DB_PASSWORD matches your MySQL Root Password.");
        console.log("---------------------------------------------------");
    } finally {
        if (connection) await connection.end();
    }
}

setupDatabase();
