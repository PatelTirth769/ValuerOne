const express = require('express');
const router  = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// All admin routes require authentication + admin role
router.use(authenticateToken, requireAdmin);

// GET  /api/admin/dashboard        — stats overview
router.get('/dashboard', adminController.getDashboardStats);

// GET  /api/admin/valuers           — list with filter/pagination
router.get('/valuers', adminController.getValuerList);

// GET  /api/admin/valuers/:id       — full detail
router.get('/valuers/:id', adminController.getValuerDetail);

// PUT  /api/admin/valuers/:id/status  — approve or reject application
// Body: { action: 'approve'|'reject', notes?, rejection_reason? }
router.put('/valuers/:id/status', adminController.updateValuerStatus);

// PUT  /api/admin/valuers/:id/payment — verify or reject payment check
// Body: { action: 'verify'|'reject', notes?, rejection_reason? }
router.put('/valuers/:id/payment', adminController.updatePaymentStatus);

// GET  /api/admin/audit-log         — admin action history
router.get('/audit-log', adminController.getAuditLog);

// GET  /api/admin/membership-fee    — public: get current fee (used on payment page)
//  NOTE: This one is also served WITHOUT admin guard via valuerRoutes
router.get('/membership-fee', adminController.getMembershipFee);

module.exports = router;
