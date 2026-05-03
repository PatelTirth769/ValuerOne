const db = require('../config/db');

exports.registerCustomer = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            cin,
            gst,
            organization,
            valuation_size,
            num_employees,
            purpose
        } = req.body;

        // Basic Validation
        if (!name || !email || !phone || !valuation_size || !num_employees || !purpose) {
            return res.status(400).json({ message: 'Please fill all required fields.' });
        }

        const sql = `
            INSERT INTO customer_registrations 
            (name, email, phone, cin, gst, organization, valuation_size, num_employees, purpose)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            name,
            email,
            phone,
            cin,
            gst,
            organization,
            valuation_size,
            num_employees,
            purpose
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            message: 'Customer registration submitted successfully',
            id: result.insertId
        });

    } catch (error) {
        console.error('Error submitting customer registration:', error);
        res.status(500).json({ message: 'Server error occurred while submitting form.' });
    }
};
