const db = require('../config/db');

exports.registerValuation = async (req, res) => {
    try {
        const {
            property_type,
            city,
            state,
            location,
            property_name,
            institution,
            certificate_type,
            pan,
            aadhar,
            phone,
            email
        } = req.body;

        const certificate_path = req.file ? req.file.path : null;

        // Basic Validation
        if (!property_type || !city || !state || !location || !property_name || !phone || !email || !certificate_path) {
            return res.status(400).json({ message: 'All required fields must be provided, including certificate.' });
        }

        const sql = `
            INSERT INTO valuation_registrations 
            (property_type, city, state, location, property_name, institution, certificate_path, certificate_type, pan, aadhar, phone, email)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            property_type,
            city,
            state,
            location,
            property_name,
            institution,
            certificate_path,
            certificate_type,
            pan,
            aadhar,
            phone,
            email
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            message: 'Valuation registration submitted successfully',
            id: result.insertId
        });

    } catch (error) {
        console.error('Error submitting valuation:', error);
        res.status(500).json({ message: 'Server error occurred while submitting form.' });
    }
};

/**
 * GET /api/valuation/filter-options
 * Get distinct values for search dropdowns
 */
exports.getFilterOptions = async (req, res) => {
    try {
        const [states] = await db.query(
            'SELECT DISTINCT state FROM valuation_registrations WHERE state IS NOT NULL AND state != "" ORDER BY state'
        );
        const [cities] = await db.query(
            'SELECT DISTINCT city FROM valuation_registrations WHERE city IS NOT NULL AND city != "" ORDER BY city'
        );
        const [institutions] = await db.query(
            'SELECT DISTINCT institution FROM valuation_registrations WHERE institution IS NOT NULL AND institution != "" ORDER BY institution'
        );

        res.json({
            success: true,
            data: {
                states: states.map(r => r.state),
                cities: cities.map(r => r.city),
                propertyTypes: ['Land and Buildings', 'Plant and Machinery', 'Finance'],
                institutions: institutions.map(r => r.institution)
            }
        });
    } catch (error) {
        console.error('Error fetching filter options:', error);
        res.status(500).json({ message: 'Server error occurred while fetching filter options.' });
    }
};

/**
 * GET /api/valuation/search
 * Search/filter valuation registrations
 */
exports.searchValuations = async (req, res) => {
    try {
        const { state, city, property_type, institution, property_name } = req.query;

        let sql = 'SELECT * FROM valuation_registrations WHERE 1=1';
        const params = [];

        if (state) {
            sql += ' AND state = ?';
            params.push(state);
        }
        if (city) {
            sql += ' AND city = ?';
            params.push(city);
        }
        if (property_type) {
            sql += ' AND property_type = ?';
            params.push(property_type);
        }
        if (institution) {
            sql += ' AND institution = ?';
            params.push(institution);
        }
        if (property_name) {
            sql += ' AND property_name LIKE ?';
            params.push(`%${property_name}%`);
        }

        sql += ' ORDER BY created_at DESC';

        const [results] = await db.query(sql, params);

        res.json({
            success: true,
            data: results
        });
    } catch (error) {
        console.error('Error searching valuations:', error);
        res.status(500).json({ message: 'Server error occurred while searching.' });
    }
};
