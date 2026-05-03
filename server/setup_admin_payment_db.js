/**
 * ValuerOne — Admin & Payment DB Migration Script
 * ─────────────────────────────────────────────────
 * Run ONCE after the initial setup_valuer_db.js
 * Usage:  node setup_admin_payment_db.js
 *
 * This script:
 *  1. Adds `role` column to users table
 *  2. Creates a default admin user (admin@valuerone.com / Admin@1234)
 *  3. Extends valuer_registrations with approval workflow + payment columns
 *  4. Creates admin_action_log table
 *  5. Adds `role` to JWT payload (tokenUtils update reminder)
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');

dotenv.config();

async function runMigration() {
    console.log('============================================');
    console.log('  ValuerOne — Admin & Payment DB Migration  ');
    console.log('============================================\n');

    let connection;
    try {
        connection = await mysql.createConnection({
            host:     process.env.DB_HOST     || 'localhost',
            user:     process.env.DB_USER     || 'root',
            password: process.env.DB_PASSWORD || 'root',
        });

        const dbName = process.env.DB_NAME || 'ValuationDB';
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        await connection.changeUser({ database: dbName });
        console.log(`Using database '${dbName}'.\n`);

        // ─────────────────────────────────────────────────────────────
        // 1. ADD role TO users TABLE
        // ─────────────────────────────────────────────────────────────
        console.log('Step 1: Altering users table...');
        try {
            await connection.query(`
                ALTER TABLE users
                ADD COLUMN role ENUM('user','admin') NOT NULL DEFAULT 'user' AFTER username
            `);
            console.log('  [OK] users.role column added.');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('  [SKIP] users.role already exists.');
            } else throw e;
        }

        // Index on role for admin queries
        try {
            await connection.query(`ALTER TABLE users ADD INDEX idx_role (role)`);
            console.log('  [OK] users role index added.');
        } catch (e) {
            if (e.code === 'ER_DUP_KEYNAME') {
                console.log('  [SKIP] users role index already exists.');
            } else throw e;
        }

        // ─────────────────────────────────────────────────────────────
        // 2. CREATE DEFAULT ADMIN USER (if not exists)
        // ─────────────────────────────────────────────────────────────
        console.log('\nStep 2: Creating default admin user...');
        const adminEmail    = process.env.ADMIN_EMAIL    || 'admin@valuerone.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@1234';
        const adminUsername = 'admin';
        const passwordHash  = await bcrypt.hash(adminPassword, 12);

        const [existingAdmin] = await connection.query(
            'SELECT id FROM users WHERE email = ?', [adminEmail]
        );
        if (existingAdmin.length === 0) {
            await connection.query(`
                INSERT INTO users (username, role, email, password_hash, is_email_verified, oauth_provider)
                VALUES (?, 'admin', ?, ?, TRUE, 'local')
            `, [adminUsername, adminEmail, passwordHash]);
            console.log(`  [OK] Admin user created: ${adminEmail} / ${adminPassword}`);
        } else {
            // Make sure existing user is admin
            await connection.query(
                `UPDATE users SET role = 'admin' WHERE email = ?`, [adminEmail]
            );
            console.log(`  [OK] Admin user already exists — role set to admin.`);
        }

        // ─────────────────────────────────────────────────────────────
        // 3. EXTEND valuer_registrations TABLE
        // ─────────────────────────────────────────────────────────────
        console.log('\nStep 3: Extending valuer_registrations table...');

        // 3a. Change status ENUM to support more states
        try {
            await connection.query(`
                ALTER TABLE valuer_registrations
                MODIFY COLUMN status
                    ENUM('pending','under_review','approved','rejected')
                    NOT NULL DEFAULT 'pending'
            `);
            console.log('  [OK] valuer_registrations.status ENUM extended.');
        } catch (e) {
            console.log('  [WARN] Could not modify status ENUM:', e.message);
        }

        const addColumnIfMissing = async (table, column, definition) => {
            try {
                await connection.query(`ALTER TABLE \`${table}\` ADD COLUMN ${column} ${definition}`);
                console.log(`  [OK] ${table}.${column} added.`);
            } catch (e) {
                if (e.code === 'ER_DUP_FIELDNAME') {
                    console.log(`  [SKIP] ${table}.${column} already exists.`);
                } else throw e;
            }
        };

        // 3b. Approval workflow columns
        await addColumnIfMissing('valuer_registrations', 'rejection_reason',      'TEXT AFTER status');
        await addColumnIfMissing('valuer_registrations', 'admin_notes',           'TEXT AFTER rejection_reason');
        await addColumnIfMissing('valuer_registrations', 'reviewed_by',           'INT NULL AFTER admin_notes');
        await addColumnIfMissing('valuer_registrations', 'reviewed_at',           'DATETIME NULL AFTER reviewed_by');

        // 3c. Payment columns
        await addColumnIfMissing('valuer_registrations', 'payment_check_photo',   'VARCHAR(500) NULL AFTER reviewed_at');
        await addColumnIfMissing('valuer_registrations', 'payment_amount',        'DECIMAL(10,2) NULL AFTER payment_check_photo');
        await addColumnIfMissing('valuer_registrations', 'payment_date',          'DATE NULL AFTER payment_amount');
        await addColumnIfMissing('valuer_registrations', 'payment_bank',          'VARCHAR(255) NULL AFTER payment_date');
        await addColumnIfMissing('valuer_registrations', 'payment_cheque_number', 'VARCHAR(100) NULL AFTER payment_bank');
        await addColumnIfMissing('valuer_registrations', 'payment_status',
            `ENUM('pending','uploaded','verified','rejected') NOT NULL DEFAULT 'pending' AFTER payment_cheque_number`);
        await addColumnIfMissing('valuer_registrations', 'payment_rejection_reason', 'TEXT AFTER payment_status');
        await addColumnIfMissing('valuer_registrations', 'payment_uploaded_at',   'DATETIME NULL AFTER payment_rejection_reason');
        await addColumnIfMissing('valuer_registrations', 'payment_verified_at',   'DATETIME NULL AFTER payment_uploaded_at');
        await addColumnIfMissing('valuer_registrations', 'payment_verified_by',   'INT NULL AFTER payment_verified_at');

        // 3d. Add user_id link (so a logged-in user is linked to their application)
        await addColumnIfMissing('valuer_registrations', 'user_id',
            'INT NULL AFTER id');
        try {
            await connection.query(`
                ALTER TABLE valuer_registrations
                ADD INDEX idx_user_id (user_id)
            `);
            console.log('  [OK] valuer_registrations.user_id index added.');
        } catch (e) {
            if (e.code === 'ER_DUP_KEYNAME') {
                console.log('  [SKIP] valuer_registrations.user_id index already exists.');
            } else throw e;
        }

        // ─────────────────────────────────────────────────────────────
        // 4. CREATE admin_action_log TABLE
        // ─────────────────────────────────────────────────────────────
        console.log('\nStep 4: Creating admin_action_log table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS admin_action_log (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                admin_id    INT NOT NULL,
                entity_type VARCHAR(50)  NOT NULL,
                entity_id   INT NOT NULL,
                action      VARCHAR(100) NOT NULL,
                old_value   TEXT,
                new_value   TEXT,
                notes       TEXT,
                created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_entity (entity_type, entity_id),
                INDEX idx_admin  (admin_id),
                INDEX idx_time   (created_at)
            )
        `);
        console.log('  [OK] admin_action_log table created.');

        // ─────────────────────────────────────────────────────────────
        // 5. MEMBERSHIP FEE TABLE
        // ─────────────────────────────────────────────────────────────
        console.log('\nStep 5: Creating membership_fees config table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS membership_fees (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                plan_name   VARCHAR(100) NOT NULL,
                amount      DECIMAL(10,2) NOT NULL,
                currency    VARCHAR(10) DEFAULT 'INR',
                description TEXT,
                is_active   BOOLEAN DEFAULT TRUE,
                created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        // Seed default fee
        const [existingFee] = await connection.query(
            'SELECT id FROM membership_fees WHERE plan_name = ?', ['Standard Membership']
        );
        if (existingFee.length === 0) {
            await connection.query(`
                INSERT INTO membership_fees (plan_name, amount, currency, description)
                VALUES ('Standard Membership', 5000.00, 'INR', 'Annual ValuerOne membership fee. Payment by cheque payable to ValuerOne.')
            `);
            console.log('  [OK] Default membership fee seeded (₹5000).');
        } else {
            console.log('  [SKIP] Membership fee already seeded.');
        }

        console.log('\n============================================');
        console.log('  Migration Complete!');
        console.log('============================================');
        console.log('\nWhat was done:');
        console.log('  ✓ users.role column (user/admin)');
        console.log('  ✓ Default admin user: admin@valuerone.com / Admin@1234');
        console.log('  ✓ valuer_registrations: approval workflow columns');
        console.log('  ✓ valuer_registrations: payment check columns');
        console.log('  ✓ valuer_registrations: user_id link');
        console.log('  ✓ admin_action_log table');
        console.log('  ✓ membership_fees table');
        console.log('\nNext steps:');
        console.log('  1. Restart the server: npm start');
        console.log('  2. Login with admin@valuerone.com / Admin@1234');
        console.log('  3. Go to /admin to access the admin panel');

    } catch (error) {
        console.error('\n[ERROR] Migration Failed:', error.message);
        console.log(error);
    } finally {
        if (connection) await connection.end();
    }
}

runMigration();
