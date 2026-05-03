const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function setupAuthDatabase() {
    console.log("========================================");
    console.log("  ValuerOne Authentication DB Setup");
    console.log("========================================\n");
    console.log("Connecting to MySQL Server...");

    let connection;
    try {
        // 1. Connect to MySQL Server
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'root',
        });

        console.log("Connected to MySQL.\n");

        // 2. Use Database
        const dbName = process.env.DB_NAME || 'ValuationDB';
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        await connection.changeUser({ database: dbName });
        console.log(`Using database '${dbName}'.\n`);

        // 3. Create Users Table
        console.log("Creating authentication tables...\n");

        const createUsersTable = `
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                
                -- User Identity
                username VARCHAR(50) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                
                -- Password (bcrypt hashed - 60 chars)
                password_hash VARCHAR(255) NOT NULL,
                
                -- Account Status
                is_email_verified BOOLEAN DEFAULT FALSE,
                is_active BOOLEAN DEFAULT TRUE,
                
                -- OAuth Support (for future Google login)
                oauth_provider VARCHAR(50) DEFAULT NULL,
                oauth_id VARCHAR(255) DEFAULT NULL,
                
                -- Profile (optional)
                profile_image VARCHAR(500) DEFAULT NULL,
                
                -- Security
                failed_login_attempts INT DEFAULT 0,
                locked_until DATETIME DEFAULT NULL,
                
                -- Timestamps
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                last_login_at DATETIME DEFAULT NULL,
                
                -- Indexes
                INDEX idx_email (email),
                INDEX idx_oauth (oauth_provider, oauth_id)
            )
        `;
        await connection.query(createUsersTable);
        console.log("  [OK] Table 'users' created/verified.");

        // 4. Create Email Verification Tokens Table
        const createEmailVerificationTable = `
            CREATE TABLE IF NOT EXISTS email_verification_tokens (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                token VARCHAR(255) NOT NULL UNIQUE,
                expires_at DATETIME NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_token (token),
                INDEX idx_user (user_id)
            )
        `;
        await connection.query(createEmailVerificationTable);
        console.log("  [OK] Table 'email_verification_tokens' created/verified.");

        // 5. Create Password Reset Tokens Table
        const createPasswordResetTable = `
            CREATE TABLE IF NOT EXISTS password_reset_tokens (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                token VARCHAR(255) NOT NULL UNIQUE,
                expires_at DATETIME NOT NULL,
                is_used BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_token (token),
                INDEX idx_user (user_id)
            )
        `;
        await connection.query(createPasswordResetTable);
        console.log("  [OK] Table 'password_reset_tokens' created/verified.");

        // 6. Create Refresh Tokens Table
        const createRefreshTokensTable = `
            CREATE TABLE IF NOT EXISTS refresh_tokens (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                token VARCHAR(500) NOT NULL UNIQUE,
                device_info VARCHAR(255) DEFAULT NULL,
                ip_address VARCHAR(45) DEFAULT NULL,
                expires_at DATETIME NOT NULL,
                is_revoked BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_token (token),
                INDEX idx_user (user_id)
            )
        `;
        await connection.query(createRefreshTokensTable);
        console.log("  [OK] Table 'refresh_tokens' created/verified.");

        console.log("\n========================================");
        console.log("  Authentication Setup Complete!");
        console.log("========================================");
        console.log("\nTables created:");
        console.log("  - users");
        console.log("  - email_verification_tokens");
        console.log("  - password_reset_tokens");
        console.log("  - refresh_tokens");
        console.log("\nYou can now start the server with: npm start");

    } catch (error) {
        console.error("\n[ERROR] Database Setup Failed:", error.message);
        console.log("---------------------------------------------------");
        console.log("TIP: Check your .env file in server folder.");
        console.log("Make sure DB_PASSWORD matches your MySQL Root Password.");
        console.log("---------------------------------------------------");
    } finally {
        if (connection) await connection.end();
    }
}

setupAuthDatabase();
