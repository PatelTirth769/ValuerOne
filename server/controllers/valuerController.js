const db = require('../config/db');
const path = require('path');
const { sendValuerRegistrationConfirmation } = require('../utils/emailService');

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Generate Reference Number  e.g.  NPB0001
// ─────────────────────────────────────────────────────────────────────────────
async function generateReferenceNumber(state) {
    const [rows] = await db.query(
        'SELECT zone, state_code FROM master_states_zones WHERE state_name = ?',
        [state]
    );

    let zone = 'N';
    let state_code = 'XX';
    if (rows.length > 0) {
        zone = rows[0].zone;
        state_code = rows[0].state_code;
    }

    await db.query(`
        INSERT INTO reference_number_sequences (zone, state_code, last_sequence)
        VALUES (?, ?, 1)
        ON DUPLICATE KEY UPDATE last_sequence = last_sequence + 1
    `, [zone, state_code]);

    const [seqRows] = await db.query(
        'SELECT last_sequence FROM reference_number_sequences WHERE zone = ? AND state_code = ?',
        [zone, state_code]
    );

    const seq = String(seqRows[0].last_sequence).padStart(4, '0');
    return `${zone}${state_code}${seq}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/valuer/master-data
// Returns all dropdown/multiselect options for the Join form
// ─────────────────────────────────────────────────────────────────────────────
exports.getMasterData = async (req, res) => {
    try {
        const [rvos]             = await db.query('SELECT rvo_name FROM master_rvo_list ORDER BY rvo_name');
        const [psuBanks]         = await db.query('SELECT bank_name FROM master_psu_banks ORDER BY bank_name');
        const [privateBanks]     = await db.query('SELECT bank_name FROM master_private_banks ORDER BY bank_name');
        const [nbfcs]            = await db.query('SELECT nbfc_name FROM master_nbfcs ORDER BY nbfc_name');
        const [psuInsurance]     = await db.query('SELECT company_name FROM master_psu_insurance ORDER BY company_name');
        const [privateInsurance] = await db.query('SELECT company_name FROM master_private_insurance ORDER BY company_name');
        const [states]           = await db.query('SELECT state_name, state_code, zone FROM master_states_zones ORDER BY state_name');

        res.json({
            success: true,
            data: {
                rvo_list:          rvos.map(r => r.rvo_name),
                psu_banks:         psuBanks.map(r => r.bank_name),
                private_banks:     privateBanks.map(r => r.bank_name),
                nbfcs:             nbfcs.map(r => r.nbfc_name),
                psu_insurance:     psuInsurance.map(r => r.company_name),
                private_insurance: privateInsurance.map(r => r.company_name),
                states:            states,
                ibbi_categories:   ['Individual', 'Entity'],
                ibbi_asset_classes:['Land & Building', 'Plant & Machinery', 'Securities / Financial Assets'],
                land_building_specialities: [
                    'Residential Property', 'Commercial Property', 'Industrial Property',
                    'Agricultural Land', 'Infrastructure Assets', 'Others'
                ],
                plant_machinery_specialities: {
                    'Heavy Duty': ['Cement Plants','Steel Plants','Chemical & Petrochemical Plants','Power Generation & Transmission','Automotive Manufacturing','Heavy Fabrication'],
                    'Generic Production': ['Machine Tools','Plastics Machinery','Printing & Packaging','Textile Machinery','Food & Beverage Processing'],
                    'Infrastructure': ['Mining & Quarrying','Construction','Agricultural','Telecommunications','Commercial Vehicles','Oil & Gas'],
                    'Specialized Technology': ['Pharmaceutical & Biotech','Semiconductor Fab Equipment','Aerospace','Marine']
                },
                securities_specialities: ['Securities / Financial Assets', 'Intangible Assets', 'Brand Valuation'],
                assignment_ranges: ['Less than 10','10-50','50-100','100-200','200-500','500+'],
                ticket_sizes: ['Below ₹10 Lakhs','₹10-50 Lakhs','₹50 Lakhs-1 Crore','₹1-5 Crore','Above ₹5 Crore'],
                turnaround_options: ['24-48 hrs', '3-5 days', 'Custom'],
                payment_modes: ['Bank Transfer', 'UPI', 'Cheque'],
            }
        });
    } catch (error) {
        console.error('Error fetching master data:', error);
        res.status(500).json({ success: false, message: 'Server error fetching master data.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/valuer/register
// Register a new valuer (multi-step form submission)
// ─────────────────────────────────────────────────────────────────────────────
exports.registerValuer = async (req, res) => {
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        const {
            // Step 1 - Personal
            full_name, father_or_signatory_name, date_of_birth, gender, pan_number,
            // Step 2 - Contact
            mobile, email, office_address, area, city, district, state, pin_code,
            map_latitude, map_longitude,
            // Step 3 - Memberships (JSON strings)
            ibbi_memberships,
            rvo_memberships,
            // Step 4 - Empanelments (JSON string)
            bank_empanelments,
            // Step 5 - Speciality (JSON string)
            speciality_areas,
            // Step 6 - Experience
            years_of_experience, assignments_completed_range, avg_ticket_size, coverage_type,
            // Step 7 - Geography
            primary_state, secondary_states, district_coverage,
            willing_outstation, willing_emergency, willing_pan_india_travel,
            // Step 8 - Commercial
            preferred_fee_band, assignment_size, turnaround_time, payment_modes
        } = req.body;

        // Basic validation
        if (!full_name || !pan_number || !mobile || !email) {
            return res.status(400).json({
                success: false,
                message: 'Full name, PAN, mobile, and email are required.'
            });
        }

        // PAN format validation
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan_number)) {
            return res.status(400).json({ success: false, message: 'Invalid PAN format.' });
        }

        // File paths
        const profile_photo = req.files?.profile_photo?.[0]?.path || null;

        // user_id from JWT (if logged in)
        const user_id = req.user?.userId || null;

        // Generate reference number
        const reference_number = await generateReferenceNumber(primary_state || state || 'Delhi');

        // Insert main valuer record
        const [result] = await conn.query(`
            INSERT INTO valuer_registrations (
                user_id,
                reference_number, full_name, father_or_signatory_name, date_of_birth, gender,
                profile_photo, pan_number, mobile, email, office_address, area, city, district,
                state, pin_code, map_latitude, map_longitude,
                years_of_experience, assignments_completed_range, avg_ticket_size, coverage_type,
                primary_state, willing_outstation, willing_emergency, willing_pan_india_travel,
                preferred_fee_band, assignment_size, turnaround_time, payment_modes
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        `, [
            user_id,
            reference_number, full_name, father_or_signatory_name || null,
            date_of_birth || null, gender || null, profile_photo, pan_number,
            mobile, email, office_address || null, area || null, city || null,
            district || null, state || null, pin_code || null,
            map_latitude || null, map_longitude || null,
            years_of_experience || null, assignments_completed_range || null,
            avg_ticket_size || null, coverage_type || null,
            primary_state || null,
            willing_outstation === 'true' || willing_outstation === true ? 1 : 0,
            willing_emergency === 'true' || willing_emergency === true ? 1 : 0,
            willing_pan_india_travel === 'true' || willing_pan_india_travel === true ? 1 : 0,
            preferred_fee_band || null, assignment_size || null,
            turnaround_time || null, payment_modes || null
        ]);

        const valuerId = result.insertId;

        // Insert IBBI memberships
        if (ibbi_memberships) {
            const ibbiList = JSON.parse(ibbi_memberships);
            for (const item of ibbiList) {
                await conn.query(
                    `INSERT INTO valuer_ibbi_memberships (valuer_id, category, asset_class) VALUES (?,?,?)`,
                    [valuerId, item.category, item.asset_class]
                );
            }
        }

        // Insert RVO memberships (with certificate files)
        if (rvo_memberships) {
            const rvoList = JSON.parse(rvo_memberships);
            const certFiles = req.files?.membership_certificate || [];
            rvoList.forEach(async (rvo, index) => {
                const certPath = certFiles[index]?.path || null;
                await conn.query(
                    `INSERT INTO valuer_rvo_memberships (valuer_id, rvo_name, membership_number, validity_date, certificate_path) VALUES (?,?,?,?,?)`,
                    [valuerId, rvo.rvo_name, rvo.membership_number || null, rvo.validity_date || null, certPath]
                );
            });
        }

        // Insert bank empanelments
        if (bank_empanelments) {
            const empList = JSON.parse(bank_empanelments);
            for (const emp of empList) {
                await conn.query(
                    `INSERT INTO valuer_bank_empanelments (valuer_id, institution_type, institution_name) VALUES (?,?,?)`,
                    [valuerId, emp.institution_type, emp.institution_name]
                );
            }
        }

        // Insert speciality areas
        if (speciality_areas) {
            const specList = JSON.parse(speciality_areas);
            for (const spec of specList) {
                await conn.query(
                    `INSERT INTO valuer_speciality_areas (valuer_id, asset_class, speciality) VALUES (?,?,?)`,
                    [valuerId, spec.asset_class, spec.speciality]
                );
            }
        }

        // Insert secondary states
        if (secondary_states) {
            const stateList = JSON.parse(secondary_states);
            for (const s of stateList) {
                await conn.query(
                    `INSERT INTO valuer_secondary_states (valuer_id, state_name) VALUES (?,?)`,
                    [valuerId, s]
                );
            }
        }

        // Insert district coverage
        if (district_coverage) {
            const distList = JSON.parse(district_coverage);
            for (const d of distList) {
                await conn.query(
                    `INSERT INTO valuer_district_coverage (valuer_id, district_name, state_name) VALUES (?,?,?)`,
                    [valuerId, d.district_name, d.state_name]
                );
            }
        }

        await conn.commit();

        // Send confirmation email (non-blocking — don't fail registration if email fails)
        sendValuerRegistrationConfirmation(email, full_name, reference_number)
            .catch(err => console.error('Confirmation email error:', err));

        res.status(201).json({
            success: true,
            message: 'Registration submitted successfully! Your application is under review.',
            data: {
                id: valuerId,
                reference_number,
                status: 'pending'
            }
        });

    } catch (error) {
        await conn.rollback();
        console.error('Valuer registration error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            if (error.message.includes('pan_number')) {
                return res.status(409).json({ success: false, message: 'PAN number already registered.' });
            }
            if (error.message.includes('mobile')) {
                return res.status(409).json({ success: false, message: 'Mobile number already registered.' });
            }
            if (error.message.includes('email')) {
                return res.status(409).json({ success: false, message: 'Email already registered.' });
            }
        }

        res.status(500).json({ success: false, message: 'Server error during registration.' });
    } finally {
        conn.release();
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/valuer/search
// Search valuers by filters
// ─────────────────────────────────────────────────────────────────────────────
exports.searchValuers = async (req, res) => {
    try {
        const { state, city, speciality, institution, coverage_type, name, reference_number } = req.query;

        let sql = `
            SELECT 
                vr.id, vr.reference_number, vr.full_name, vr.city, vr.state,
                vr.district, vr.coverage_type, vr.years_of_experience,
                vr.assignments_completed_range, vr.avg_ticket_size,
                vr.primary_state, vr.status, vr.created_at,
                GROUP_CONCAT(DISTINCT vsa.speciality ORDER BY vsa.speciality SEPARATOR ', ') AS specialities,
                GROUP_CONCAT(DISTINCT vbe.institution_name ORDER BY vbe.institution_name SEPARATOR ', ') AS institutions
            FROM valuer_registrations vr
            LEFT JOIN valuer_speciality_areas vsa ON vsa.valuer_id = vr.id
            LEFT JOIN valuer_bank_empanelments vbe ON vbe.valuer_id = vr.id
            WHERE vr.status = 'approved'
        `;
        const params = [];

        if (state) { sql += ' AND vr.state = ?'; params.push(state); }
        if (city) { sql += ' AND vr.city = ?'; params.push(city); }
        if (coverage_type) { sql += ' AND vr.coverage_type = ?'; params.push(coverage_type); }
        if (name) { sql += ' AND vr.full_name LIKE ?'; params.push(`%${name}%`); }
        if (reference_number) { sql += ' AND vr.reference_number = ?'; params.push(reference_number); }
        if (speciality) {
            sql += ' AND vr.id IN (SELECT valuer_id FROM valuer_speciality_areas WHERE speciality LIKE ?)';
            params.push(`%${speciality}%`);
        }
        if (institution) {
            sql += ' AND vr.id IN (SELECT valuer_id FROM valuer_bank_empanelments WHERE institution_name LIKE ?)';
            params.push(`%${institution}%`);
        }

        sql += ' GROUP BY vr.id ORDER BY vr.created_at DESC';

        const [results] = await db.query(sql, params);
        res.json({ success: true, count: results.length, data: results });

    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ success: false, message: 'Server error during search.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/valuer/filter-options
// Distinct values for search filters
// ─────────────────────────────────────────────────────────────────────────────
exports.getFilterOptions = async (req, res) => {
    try {
        const [states]       = await db.query(`SELECT DISTINCT state FROM valuer_registrations WHERE state IS NOT NULL AND status='approved' ORDER BY state`);
        const [cities]       = await db.query(`SELECT DISTINCT city FROM valuer_registrations WHERE city IS NOT NULL AND status='approved' ORDER BY city`);
        const [specialities] = await db.query(`SELECT DISTINCT speciality FROM valuer_speciality_areas ORDER BY speciality`);

        res.json({
            success: true,
            data: {
                states:      states.map(r => r.state),
                cities:      cities.map(r => r.city),
                specialities:specialities.map(r => r.speciality),
                coverage_types: ['Pan-India', 'Regional', 'Local']
            }
        });
    } catch (error) {
        console.error('Filter options error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/valuer/reference/:ref_no
// Lookup by reference number (public)
// ─────────────────────────────────────────────────────────────────────────────
exports.getByReferenceNumber = async (req, res) => {
    try {
        const { ref_no } = req.params;
        const [rows] = await db.query(
            `SELECT id, reference_number, full_name, city, state, coverage_type, status, created_at
             FROM valuer_registrations WHERE reference_number = ?`,
            [ref_no]
        );
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Reference number not found.' });
        }
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error('Reference lookup error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/valuer/:id
// Get full valuer profile (protected)
// ─────────────────────────────────────────────────────────────────────────────
exports.getValuerProfile = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(`SELECT * FROM valuer_registrations WHERE id = ?`, [id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Valuer not found.' });
        }

        const valuer = rows[0];

        const [ibbi]             = await db.query(`SELECT * FROM valuer_ibbi_memberships WHERE valuer_id = ?`, [id]);
        const [rvo]              = await db.query(`SELECT * FROM valuer_rvo_memberships WHERE valuer_id = ?`, [id]);
        const [empanelments]     = await db.query(`SELECT * FROM valuer_bank_empanelments WHERE valuer_id = ?`, [id]);
        const [specialities]     = await db.query(`SELECT * FROM valuer_speciality_areas WHERE valuer_id = ?`, [id]);
        const [secondaryStates]  = await db.query(`SELECT * FROM valuer_secondary_states WHERE valuer_id = ?`, [id]);
        const [districts]        = await db.query(`SELECT * FROM valuer_district_coverage WHERE valuer_id = ?`, [id]);

        res.json({
            success: true,
            data: {
                ...valuer,
                ibbi_memberships:  ibbi,
                rvo_memberships:   rvo,
                bank_empanelments: empanelments,
                speciality_areas:  specialities,
                secondary_states:  secondaryStates,
                district_coverage: districts
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/valuer/:id/update-profile (keeping existing)
// ...existing code above...

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/valuer/:id/payment-upload
// Valuer uploads check photo for payment verification
// ─────────────────────────────────────────────────────────────────────────────
exports.uploadPaymentCheck = async (req, res) => {
    try {
        const { id } = req.params;
        const userId  = req.user?.userId;

        // Find application
        const [rows] = await db.query(
            'SELECT id, user_id, status, payment_status, email, full_name, reference_number FROM valuer_registrations WHERE id = ?',
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Application not found.' });
        }
        const app = rows[0];

        // Ownership check (user can only upload for their own application)
        if (app.user_id && app.user_id !== userId) {
            return res.status(403).json({ success: false, message: 'Not authorised.' });
        }

        // Don't allow re-upload if already verified
        if (app.payment_status === 'verified') {
            return res.status(400).json({ success: false, message: 'Payment already verified. No re-upload needed.' });
        }

        if (app.status === 'approved') {
            return res.status(400).json({ success: false, message: 'Application already approved.' });
        }

        const checkPhoto = req.files?.payment_check_photo?.[0]?.path || null;
        if (!checkPhoto) {
            return res.status(400).json({ success: false, message: 'Check photo is required.' });
        }

        const { payment_amount, payment_date, payment_bank, payment_cheque_number } = req.body;

        await db.query(`
            UPDATE valuer_registrations SET
                payment_check_photo    = ?,
                payment_amount         = ?,
                payment_date           = ?,
                payment_bank           = ?,
                payment_cheque_number  = ?,
                payment_status         = 'uploaded',
                payment_uploaded_at    = NOW(),
                status                 = CASE WHEN status = 'pending' THEN 'under_review' ELSE status END
            WHERE id = ?
        `, [checkPhoto, payment_amount || null, payment_date || null,
            payment_bank || null, payment_cheque_number || null, id]);

        res.json({
            success: true,
            message: 'Payment check uploaded successfully. Admin will verify within 2–3 business days.',
            data: { id: parseInt(id), payment_status: 'uploaded' }
        });
    } catch (error) {
        console.error('Payment upload error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/valuer/my-application
// Logged-in valuer checks their own application status
// ─────────────────────────────────────────────────────────────────────────────
exports.getMyApplication = async (req, res) => {
    try {
        const userId = req.user?.userId;

        const [rows] = await db.query(`
            SELECT id, reference_number, full_name, email, status,
                   payment_status, payment_amount, payment_date,
                   payment_check_photo, payment_uploaded_at, payment_verified_at,
                   rejection_reason, payment_rejection_reason, created_at, updated_at
            FROM valuer_registrations
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 1
        `, [userId]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'No application found for this account.' });
        }

        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error('My application error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};
exports.updateValuerProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            office_address, area, city, district, pin_code,
            years_of_experience, assignments_completed_range, avg_ticket_size, coverage_type,
            primary_state, willing_outstation, willing_emergency, willing_pan_india_travel,
            preferred_fee_band, assignment_size, turnaround_time, payment_modes
        } = req.body;

        const [existing] = await db.query(`SELECT id FROM valuer_registrations WHERE id = ?`, [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Valuer not found.' });
        }

        await db.query(`
            UPDATE valuer_registrations SET
                office_address = ?, area = ?, city = ?, district = ?, pin_code = ?,
                years_of_experience = ?, assignments_completed_range = ?,
                avg_ticket_size = ?, coverage_type = ?, primary_state = ?,
                willing_outstation = ?, willing_emergency = ?, willing_pan_india_travel = ?,
                preferred_fee_band = ?, assignment_size = ?, turnaround_time = ?,
                payment_modes = ?
            WHERE id = ?
        `, [
            office_address, area, city, district, pin_code,
            years_of_experience, assignments_completed_range, avg_ticket_size, coverage_type,
            primary_state,
            willing_outstation ? 1 : 0, willing_emergency ? 1 : 0, willing_pan_india_travel ? 1 : 0,
            preferred_fee_band, assignment_size, turnaround_time, payment_modes,
            id
        ]);

        res.json({ success: true, message: 'Profile updated successfully.' });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};
