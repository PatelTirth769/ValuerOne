const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function setupValuerDatabase() {
    console.log("========================================");
    console.log("  ValuerOne - Join ValuerOne DB Setup");
    console.log("========================================\n");

    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'root',
        });

        const dbName = process.env.DB_NAME || 'ValuationDB';
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        await connection.changeUser({ database: dbName });
        console.log(`Using database '${dbName}'.\n`);

        // ─────────────────────────────────────────────────────────────
        // 1. ALTER EXISTING USERS TABLE — add mobile fields
        // ─────────────────────────────────────────────────────────────
        console.log("Updating existing tables...");
        try {
            await connection.query(`ALTER TABLE users ADD COLUMN mobile VARCHAR(15) DEFAULT NULL AFTER username`);
            console.log("  [OK] users.mobile column added.");
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log("  [SKIP] users.mobile already exists.");
            } else throw e;
        }
        try {
            await connection.query(`ALTER TABLE users ADD COLUMN mobile_verified BOOLEAN DEFAULT FALSE AFTER mobile`);
            console.log("  [OK] users.mobile_verified column added.");
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log("  [SKIP] users.mobile_verified already exists.");
            } else throw e;
        }
        try {
            await connection.query(`ALTER TABLE users ADD INDEX idx_mobile (mobile)`);
            console.log("  [OK] users mobile index added.");
        } catch (e) {
            if (e.code === 'ER_DUP_KEYNAME') {
                console.log("  [SKIP] users mobile index already exists.");
            } else throw e;
        }

        // ─────────────────────────────────────────────────────────────
        // 2. MASTER LOOKUP TABLES
        // ─────────────────────────────────────────────────────────────
        console.log("\nCreating master lookup tables...");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS master_states_zones (
                id         INT AUTO_INCREMENT PRIMARY KEY,
                state_name VARCHAR(100) NOT NULL UNIQUE,
                state_code CHAR(2)      NOT NULL UNIQUE,
                zone       CHAR(1)      NOT NULL
            )
        `);
        console.log("  [OK] master_states_zones");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS master_rvo_list (
                id       INT AUTO_INCREMENT PRIMARY KEY,
                rvo_name VARCHAR(255) NOT NULL UNIQUE
            )
        `);
        console.log("  [OK] master_rvo_list");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS master_psu_banks (
                id        INT AUTO_INCREMENT PRIMARY KEY,
                bank_name VARCHAR(255) NOT NULL UNIQUE
            )
        `);
        console.log("  [OK] master_psu_banks");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS master_private_banks (
                id        INT AUTO_INCREMENT PRIMARY KEY,
                bank_name VARCHAR(255) NOT NULL UNIQUE
            )
        `);
        console.log("  [OK] master_private_banks");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS master_nbfcs (
                id        INT AUTO_INCREMENT PRIMARY KEY,
                nbfc_name VARCHAR(255) NOT NULL UNIQUE
            )
        `);
        console.log("  [OK] master_nbfcs");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS master_psu_insurance (
                id           INT AUTO_INCREMENT PRIMARY KEY,
                company_name VARCHAR(255) NOT NULL UNIQUE
            )
        `);
        console.log("  [OK] master_psu_insurance");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS master_private_insurance (
                id           INT AUTO_INCREMENT PRIMARY KEY,
                company_name VARCHAR(255) NOT NULL UNIQUE
            )
        `);
        console.log("  [OK] master_private_insurance");

        // ─────────────────────────────────────────────────────────────
        // 3. CORE VALUER TABLES
        // ─────────────────────────────────────────────────────────────
        console.log("\nCreating core valuer tables...");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS valuer_registrations (
                id                        INT AUTO_INCREMENT PRIMARY KEY,
                reference_number          VARCHAR(20) UNIQUE,

                -- Personal Details
                full_name                 VARCHAR(255) NOT NULL,
                father_or_signatory_name  VARCHAR(255),
                date_of_birth             DATE,
                gender                    ENUM('Male','Female','Other'),
                profile_photo             VARCHAR(500),
                pan_number                VARCHAR(20) UNIQUE NOT NULL,

                -- Contact Details
                mobile                    VARCHAR(15) UNIQUE NOT NULL,
                email                     VARCHAR(255) UNIQUE NOT NULL,
                office_address            TEXT,
                area                      VARCHAR(100),
                city                      VARCHAR(100),
                district                  VARCHAR(100),
                state                     VARCHAR(100),
                pin_code                  VARCHAR(10),
                map_latitude              DECIMAL(10,8),
                map_longitude             DECIMAL(11,8),

                -- Experience Profile
                years_of_experience       INT,
                assignments_completed_range VARCHAR(50),
                avg_ticket_size           VARCHAR(100),
                coverage_type             ENUM('Pan-India','Regional','Local'),

                -- Geographical Coverage
                primary_state             VARCHAR(100),
                willing_outstation        BOOLEAN DEFAULT FALSE,
                willing_emergency         BOOLEAN DEFAULT FALSE,
                willing_pan_india_travel  BOOLEAN DEFAULT FALSE,

                -- Commercial & Working Terms
                preferred_fee_band        VARCHAR(100),
                assignment_size           ENUM('Small','Medium','Large'),
                turnaround_time           ENUM('24-48 hrs','3-5 days','Custom'),
                payment_modes             VARCHAR(255),

                -- Status
                status                    ENUM('pending','approved','rejected') DEFAULT 'pending',
                is_verified               BOOLEAN DEFAULT FALSE,

                -- Timestamps
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

                INDEX idx_pan        (pan_number),
                INDEX idx_mobile     (mobile),
                INDEX idx_email      (email),
                INDEX idx_reference  (reference_number),
                INDEX idx_state      (state),
                INDEX idx_status     (status)
            )
        `);
        console.log("  [OK] valuer_registrations");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS valuer_ibbi_memberships (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                valuer_id   INT NOT NULL,
                category    ENUM('Individual','Entity') NOT NULL,
                asset_class ENUM('Land & Building','Plant & Machinery','Securities / Financial Assets') NOT NULL,
                FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
                INDEX idx_valuer (valuer_id)
            )
        `);
        console.log("  [OK] valuer_ibbi_memberships");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS valuer_rvo_memberships (
                id                INT AUTO_INCREMENT PRIMARY KEY,
                valuer_id         INT NOT NULL,
                rvo_name          VARCHAR(255) NOT NULL,
                membership_number VARCHAR(100),
                validity_date     DATE,
                certificate_path  VARCHAR(500),
                FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
                INDEX idx_valuer (valuer_id)
            )
        `);
        console.log("  [OK] valuer_rvo_memberships");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS valuer_bank_empanelments (
                id               INT AUTO_INCREMENT PRIMARY KEY,
                valuer_id        INT NOT NULL,
                institution_type ENUM(
                    'PSU Bank','Private Bank','NBFC','ARC',
                    'PSU Insurance','Private Insurance','Govt/Court/Other'
                ) NOT NULL,
                institution_name VARCHAR(255) NOT NULL,
                FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
                INDEX idx_valuer      (valuer_id),
                INDEX idx_institution (institution_name)
            )
        `);
        console.log("  [OK] valuer_bank_empanelments");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS valuer_speciality_areas (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                valuer_id   INT NOT NULL,
                asset_class VARCHAR(50)  NOT NULL,
                speciality  VARCHAR(255) NOT NULL,
                FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
                INDEX idx_valuer (valuer_id),
                INDEX idx_class  (asset_class)
            )
        `);
        console.log("  [OK] valuer_speciality_areas");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS valuer_secondary_states (
                id         INT AUTO_INCREMENT PRIMARY KEY,
                valuer_id  INT NOT NULL,
                state_name VARCHAR(100) NOT NULL,
                FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
                INDEX idx_valuer (valuer_id)
            )
        `);
        console.log("  [OK] valuer_secondary_states");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS valuer_district_coverage (
                id            INT AUTO_INCREMENT PRIMARY KEY,
                valuer_id     INT NOT NULL,
                district_name VARCHAR(100) NOT NULL,
                state_name    VARCHAR(100) NOT NULL,
                FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
                INDEX idx_valuer (valuer_id)
            )
        `);
        console.log("  [OK] valuer_district_coverage");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS reference_number_sequences (
                id            INT AUTO_INCREMENT PRIMARY KEY,
                zone          CHAR(1) NOT NULL,
                state_code    CHAR(2) NOT NULL,
                last_sequence INT DEFAULT 0,
                UNIQUE KEY uq_zone_state (zone, state_code)
            )
        `);
        console.log("  [OK] reference_number_sequences");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS mobile_otp_tokens (
                id         INT AUTO_INCREMENT PRIMARY KEY,
                mobile     VARCHAR(15) NOT NULL,
                otp        VARCHAR(10) NOT NULL,
                expires_at DATETIME NOT NULL,
                is_used    BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_mobile (mobile)
            )
        `);
        console.log("  [OK] mobile_otp_tokens");

        // ─────────────────────────────────────────────────────────────
        // 4. SEED MASTER DATA
        // ─────────────────────────────────────────────────────────────
        console.log("\nSeeding master data...");

        // States & Zones
        const states = [
            ['Punjab','PB','N'],['Haryana','HR','N'],['Himachal Pradesh','HP','N'],
            ['Uttar Pradesh','UP','N'],['Uttarakhand','UK','N'],['Delhi','DL','N'],
            ['Jammu & Kashmir','JK','N'],['Chandigarh','CH','N'],['Rajasthan','RJ','N'],
            ['Andhra Pradesh','AP','S'],['Telangana','TS','S'],['Tamil Nadu','TN','S'],
            ['Karnataka','KA','S'],['Kerala','KL','S'],['Puducherry','PY','S'],
            ['West Bengal','WB','E'],['Assam','AS','E'],['Odisha','OD','E'],
            ['Bihar','BR','E'],['Jharkhand','JH','E'],['Manipur','MN','E'],
            ['Meghalaya','ML','E'],['Nagaland','NL','E'],['Tripura','TR','E'],
            ['Sikkim','SK','E'],['Arunachal Pradesh','AR','E'],['Mizoram','MZ','E'],
            ['Maharashtra','MH','W'],['Gujarat','GJ','W'],['Goa','GA','W'],
            ['Madhya Pradesh','MP','W'],['Chhattisgarh','CG','W'],
        ];
        for (const [name, code, zone] of states) {
            await connection.query(
                `INSERT IGNORE INTO master_states_zones (state_name, state_code, zone) VALUES (?, ?, ?)`,
                [name, code, zone]
            );
        }
        console.log("  [OK] master_states_zones seeded (" + states.length + " states)");

        // RVO List
        const rvos = [
            'RVO Estate Managers and Appraisers Foundation',
            'IOV Registered Valuers Foundation',
            'IIV India registered Valuers Foundation',
            'ICMAI Registered Valuers Organisation',
            'ICAI Registered Valuers Organisation',
            'PVAI Valuation Professional Organisation',
            'CVSRTA Registered Valuers Association',
            'CEV Integral Appraisers Foundation',
            'Divya Jyoti Valuers Foundation',
            'Nandadeep Valuers Foundation',
            'International Business Valuers Association',
            'All India Valuers Association',
            'Assessors and Registered Valuers foundation',
        ];
        for (const rvo of rvos) {
            await connection.query(`INSERT IGNORE INTO master_rvo_list (rvo_name) VALUES (?)`, [rvo]);
        }
        console.log("  [OK] master_rvo_list seeded (" + rvos.length + " RVOs)");

        // PSU Banks
        const psuBanks = [
            'Bank of Baroda','Bank Of India','Canara Bank','Central Bank of India',
            'Indian Bank','Indian Overseas Bank','Punjab & Sind Bank','Punjab National Bank',
            'State Bank of India','UCO Bank','Union Bank of India',
        ];
        for (const bank of psuBanks) {
            await connection.query(`INSERT IGNORE INTO master_psu_banks (bank_name) VALUES (?)`, [bank]);
        }
        console.log("  [OK] master_psu_banks seeded (" + psuBanks.length + " banks)");

        // Private Banks
        const privateBanks = [
            'AXIS Bank Ltd.','Bandhan Bank Limited','CSB Bank Ltd.','DCB Bank Ltd.',
            'Dhanlaxmi Bank Ltd.','HDFC Bank Ltd.','ICICI Bank Limited','IDBI Bank Limited',
            'IDFC First Bank Ltd','IndusInd Bank Limited','Karnataka Bank Ltd.',
            'Kotak Mahindra Bank Limited','RBL Bank Ltd','Tamilnad Mercantile Bank Ltd.',
            'The Federal Bank Ltd.','The Jammu & Kashmir Bank Ltd.','The Karur Vysya Bank Ltd.',
            'The Nainital Bank Ltd.','The South Indian Bank Ltd.','Yes Bank Limited',
        ];
        for (const bank of privateBanks) {
            await connection.query(`INSERT IGNORE INTO master_private_banks (bank_name) VALUES (?)`, [bank]);
        }
        console.log("  [OK] master_private_banks seeded (" + privateBanks.length + " banks)");

        // NBFCs
        const nbfcs = [
            'ECL Finance Limited','IFCI Limited',
            'India Mortgage Guarantee Corporation Pvt. Ltd. (IMGC)',
            'India Renewable Energy Development Agency Ltd., IREDA',
            'L&T Finance Limited',
            'NATIONAL MINORITIES DEVELOPMENT & FINANCE CORPORATION',
            'NeoGrowth Credit Private Limited','Poonawalla Fincorp Limited',
            'Power Finance Corporation Limited','REPCO Bank Ltd.',
            'Repco Home Finance Limited','SK Finance Limited',
            'Tata Capital Financial Services Limited',
        ];
        for (const nbfc of nbfcs) {
            await connection.query(`INSERT IGNORE INTO master_nbfcs (nbfc_name) VALUES (?)`, [nbfc]);
        }
        console.log("  [OK] master_nbfcs seeded (" + nbfcs.length + " NBFCs)");

        // PSU Insurance
        const psuInsurance = [
            'The Oriental Insurance Company Limited',
            'The New India Assurance Company Limited',
            'United India Insurance Company Limited',
        ];
        for (const company of psuInsurance) {
            await connection.query(`INSERT IGNORE INTO master_psu_insurance (company_name) VALUES (?)`, [company]);
        }
        console.log("  [OK] master_psu_insurance seeded (" + psuInsurance.length + " companies)");

        // Private Insurance
        const privateInsurance = [
            'Bajaj Allianz General','Cholamandalam MS General','HDFC Ergo General',
            'ICICI Lombard General','IFFCO-Tokio General','Reliance General',
            'Royal Sundaram General','SBI General','Tata AIG General','Universal Sompo General',
        ];
        for (const company of privateInsurance) {
            await connection.query(`INSERT IGNORE INTO master_private_insurance (company_name) VALUES (?)`, [company]);
        }
        console.log("  [OK] master_private_insurance seeded (" + privateInsurance.length + " companies)");

        console.log("\n========================================");
        console.log("  Join ValuerOne DB Setup Complete!");
        console.log("========================================");
        console.log("\nNew tables created:");
        console.log("  - master_states_zones");
        console.log("  - master_rvo_list");
        console.log("  - master_psu_banks");
        console.log("  - master_private_banks");
        console.log("  - master_nbfcs");
        console.log("  - master_psu_insurance");
        console.log("  - master_private_insurance");
        console.log("  - valuer_registrations");
        console.log("  - valuer_ibbi_memberships");
        console.log("  - valuer_rvo_memberships");
        console.log("  - valuer_bank_empanelments");
        console.log("  - valuer_speciality_areas");
        console.log("  - valuer_secondary_states");
        console.log("  - valuer_district_coverage");
        console.log("  - reference_number_sequences");
        console.log("  - mobile_otp_tokens");
        console.log("\nAltered tables:");
        console.log("  - users (added: mobile, mobile_verified)");
        console.log("\nYou can now start the server with: npm start");

    } catch (error) {
        console.error("\n[ERROR] Setup Failed:", error.message);
        console.log("---------------------------------------------------");
        console.log("TIP: Check your .env file in server folder.");
        console.log("Make sure DB_PASSWORD matches your MySQL Root Password.");
        console.log("---------------------------------------------------");
    } finally {
        if (connection) await connection.end();
    }
}

setupValuerDatabase();
