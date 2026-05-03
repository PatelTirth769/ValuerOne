/**
 * ValuerOne — Admin Controller
 * All routes are protected by authenticateToken + requireAdmin middleware
 */
const db = require('../config/db');
const { sendValuerApprovalEmail, sendValuerRejectionEmail, sendPaymentVerifiedEmail } = require('../utils/emailService');

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Log admin action
// ─────────────────────────────────────────────────────────────────────────────
async function logAdminAction(adminId, entityType, entityId, action, oldValue, newValue, notes = null) {
    try {
        await db.query(
            `INSERT INTO admin_action_log (admin_id, entity_type, entity_id, action, old_value, new_value, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [adminId, entityType, entityId, action,
             oldValue ? JSON.stringify(oldValue) : null,
             newValue ? JSON.stringify(newValue) : null,
             notes]
        );
    } catch (err) {
        console.error('Failed to log admin action:', err);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/dashboard
// Dashboard statistics
// ─────────────────────────────────────────────────────────────────────────────
exports.getDashboardStats = async (req, res) => {
    try {
        const [[totals]]   = await db.query(`
            SELECT
                COUNT(*) AS total,
                SUM(status = 'pending')       AS pending,
                SUM(status = 'under_review')  AS under_review,
                SUM(status = 'approved')      AS approved,
                SUM(status = 'rejected')      AS rejected
            FROM valuer_registrations
        `);

        const [[payments]] = await db.query(`
            SELECT
                SUM(payment_status = 'uploaded')  AS payment_uploaded,
                SUM(payment_status = 'verified')  AS payment_verified,
                SUM(payment_status = 'rejected')  AS payment_rejected
            FROM valuer_registrations
        `);

        const [recentActivity] = await db.query(`
            SELECT id, reference_number, full_name, city, state, status, payment_status, created_at
            FROM valuer_registrations
            ORDER BY updated_at DESC
            LIMIT 10
        `);

        res.json({
            success: true,
            data: {
                stats: { ...totals, ...payments },
                recentActivity
            }
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/valuers
// List valuers with pagination + filter by status
// ─────────────────────────────────────────────────────────────────────────────
exports.getValuerList = async (req, res) => {
    try {
        const { status, payment_status, search, page = 1, limit = 20 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        let where = 'WHERE 1=1';
        const params = [];

        if (status)         { where += ' AND vr.status = ?';         params.push(status); }
        if (payment_status) { where += ' AND vr.payment_status = ?'; params.push(payment_status); }
        if (search) {
            where += ' AND (vr.full_name LIKE ? OR vr.reference_number LIKE ? OR vr.email LIKE ? OR vr.mobile LIKE ?)';
            const s = `%${search}%`;
            params.push(s, s, s, s);
        }

        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total FROM valuer_registrations vr ${where}`, params
        );

        const [rows] = await db.query(`
            SELECT
                vr.id, vr.reference_number, vr.full_name, vr.email, vr.mobile,
                vr.city, vr.state, vr.status, vr.payment_status,
                vr.payment_check_photo, vr.payment_amount, vr.payment_date,
                vr.created_at, vr.updated_at, vr.reviewed_at,
                u.username AS reviewed_by_name
            FROM valuer_registrations vr
            LEFT JOIN users u ON u.id = vr.reviewed_by
            ${where}
            ORDER BY vr.created_at DESC
            LIMIT ? OFFSET ?
        `, [...params, parseInt(limit), offset]);

        res.json({
            success: true,
            data: rows,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Admin getValuerList error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/valuers/:id
// Full valuer detail for admin review
// ─────────────────────────────────────────────────────────────────────────────
exports.getValuerDetail = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(
            `SELECT vr.*, u.username AS reviewed_by_name, u2.username AS payment_verified_by_name
             FROM valuer_registrations vr
             LEFT JOIN users u  ON u.id  = vr.reviewed_by
             LEFT JOIN users u2 ON u2.id = vr.payment_verified_by
             WHERE vr.id = ?`,
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Valuer not found.' });
        }

        const valuer = rows[0];

        const [ibbi]       = await db.query(`SELECT * FROM valuer_ibbi_memberships WHERE valuer_id = ?`, [id]);
        const [rvo]        = await db.query(`SELECT * FROM valuer_rvo_memberships WHERE valuer_id = ?`, [id]);
        const [banks]      = await db.query(`SELECT * FROM valuer_bank_empanelments WHERE valuer_id = ?`, [id]);
        const [speciality] = await db.query(`SELECT * FROM valuer_speciality_areas WHERE valuer_id = ?`, [id]);
        const [secondary]  = await db.query(`SELECT * FROM valuer_secondary_states WHERE valuer_id = ?`, [id]);
        const [districts]  = await db.query(`SELECT * FROM valuer_district_coverage WHERE valuer_id = ?`, [id]);
        const [actionLog]  = await db.query(
            `SELECT al.*, u.username AS admin_name
             FROM admin_action_log al
             LEFT JOIN users u ON u.id = al.admin_id
             WHERE al.entity_type = 'valuer_registration' AND al.entity_id = ?
             ORDER BY al.created_at DESC`,
            [id]
        );

        res.json({
            success: true,
            data: {
                ...valuer,
                ibbi_memberships:  ibbi,
                rvo_memberships:   rvo,
                bank_empanelments: banks,
                speciality_areas:  speciality,
                secondary_states:  secondary,
                district_coverage: districts,
                action_log:        actionLog
            }
        });
    } catch (error) {
        console.error('Admin getValuerDetail error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/valuers/:id/status
// Admin approves or rejects valuer application
// Body: { action: 'approve' | 'reject', notes?: string, rejection_reason?: string }
// ─────────────────────────────────────────────────────────────────────────────
exports.updateValuerStatus = async (req, res) => {
    try {
        const { id }       = req.params;
        const { action, notes, rejection_reason } = req.body;
        const adminId      = req.user.userId;

        if (!['approve', 'reject'].includes(action)) {
            return res.status(400).json({ success: false, message: 'action must be approve or reject.' });
        }

        const [rows] = await db.query('SELECT * FROM valuer_registrations WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Valuer not found.' });
        }
        const valuer = rows[0];

        const newStatus = action === 'approve' ? 'approved' : 'rejected';

        await db.query(`
            UPDATE valuer_registrations SET
                status            = ?,
                rejection_reason  = ?,
                admin_notes       = ?,
                reviewed_by       = ?,
                reviewed_at       = NOW()
            WHERE id = ?
        `, [newStatus, rejection_reason || null, notes || null, adminId, id]);

        await logAdminAction(adminId, 'valuer_registration', parseInt(id),
            `STATUS_${action.toUpperCase()}`,
            { status: valuer.status },
            { status: newStatus },
            notes || null
        );

        // Send notification email (non-blocking)
        if (action === 'approve') {
            sendValuerApprovalEmail(valuer.email, valuer.full_name, valuer.reference_number)
                .catch(err => console.error('Approval email error:', err));
        } else {
            sendValuerRejectionEmail(valuer.email, valuer.full_name, rejection_reason)
                .catch(err => console.error('Rejection email error:', err));
        }

        res.json({
            success: true,
            message: action === 'approve'
                ? 'Valuer approved successfully. They will now appear in search results.'
                : 'Valuer rejected. They have been notified.',
            data: { id: parseInt(id), status: newStatus }
        });
    } catch (error) {
        console.error('Admin updateValuerStatus error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/valuers/:id/payment
// Admin verifies or rejects payment check
// Body: { action: 'verify' | 'reject', notes?: string, rejection_reason?: string }
// ─────────────────────────────────────────────────────────────────────────────
exports.updatePaymentStatus = async (req, res) => {
    try {
        const { id }       = req.params;
        const { action, notes, rejection_reason } = req.body;
        const adminId      = req.user.userId;

        if (!['verify', 'reject'].includes(action)) {
            return res.status(400).json({ success: false, message: 'action must be verify or reject.' });
        }

        const [rows] = await db.query('SELECT * FROM valuer_registrations WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Valuer not found.' });
        }
        const valuer = rows[0];

        if (valuer.payment_status !== 'uploaded') {
            return res.status(400).json({
                success: false,
                message: 'No payment check uploaded yet or already processed.'
            });
        }

        const newPaymentStatus = action === 'verify' ? 'verified' : 'rejected';
        // If payment is verified, also bump main status to under_review so admin can approve the full application
        const newStatus = action === 'verify' && valuer.status === 'pending'
            ? 'under_review'
            : valuer.status;

        await db.query(`
            UPDATE valuer_registrations SET
                payment_status           = ?,
                payment_rejection_reason = ?,
                payment_verified_by      = ?,
                payment_verified_at      = NOW(),
                status                   = ?,
                admin_notes              = ?
            WHERE id = ?
        `, [newPaymentStatus, rejection_reason || null, adminId, newStatus, notes || null, id]);

        await logAdminAction(adminId, 'valuer_registration', parseInt(id),
            `PAYMENT_${action.toUpperCase()}`,
            { payment_status: valuer.payment_status },
            { payment_status: newPaymentStatus },
            notes || null
        );

        if (action === 'verify') {
            sendPaymentVerifiedEmail(valuer.email, valuer.full_name, valuer.reference_number)
                .catch(err => console.error('Payment verified email error:', err));
        }

        res.json({
            success: true,
            message: action === 'verify'
                ? 'Payment verified. Application moved to under_review.'
                : 'Payment rejected. Applicant must re-upload proof.',
            data: { id: parseInt(id), payment_status: newPaymentStatus, status: newStatus }
        });
    } catch (error) {
        console.error('Admin updatePaymentStatus error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/audit-log
// Recent admin actions
// ─────────────────────────────────────────────────────────────────────────────
exports.getAuditLog = async (req, res) => {
    try {
        const { page = 1, limit = 50 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const [rows] = await db.query(`
            SELECT al.*, u.username AS admin_name,
                   vr.full_name AS valuer_name, vr.reference_number
            FROM admin_action_log al
            LEFT JOIN users u ON u.id = al.admin_id
            LEFT JOIN valuer_registrations vr
                ON al.entity_type = 'valuer_registration' AND vr.id = al.entity_id
            ORDER BY al.created_at DESC
            LIMIT ? OFFSET ?
        `, [parseInt(limit), offset]);

        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Audit log error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/membership-fee
// Get current membership fee
// ─────────────────────────────────────────────────────────────────────────────
exports.getMembershipFee = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT * FROM membership_fees WHERE is_active = TRUE ORDER BY id DESC LIMIT 1`
        );
        res.json({ success: true, data: rows[0] || { amount: 5000, currency: 'INR', plan_name: 'Standard Membership' } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};
