const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authenticateToken } = require('../middleware/auth');
const valuerController = require('../controllers/valuerController');

// ─────────────────────────────────────────────────────────────────────────────
// Multer — dual field upload: profile_photo + membership_certificate
// ─────────────────────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, PNG, and PDF files are allowed.'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

const uploadFields = upload.fields([
    { name: 'profile_photo', maxCount: 1 },
    { name: 'membership_certificate', maxCount: 10 }
]);

// Payment check upload field
const uploadPaymentField = upload.fields([
    { name: 'payment_check_photo', maxCount: 1 }
]);

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC ROUTES
// ─────────────────────────────────────────────────────────────────────────────

// GET  /api/valuer/master-data          — all dropdown options
router.get('/master-data', valuerController.getMasterData);

// GET  /api/valuer/search               — search approved valuers
router.get('/search', valuerController.searchValuers);

// GET  /api/valuer/filter-options       — distinct values for filters
router.get('/filter-options', valuerController.getFilterOptions);

// GET  /api/valuer/reference/:ref_no    — lookup by reference number
router.get('/reference/:ref_no', valuerController.getByReferenceNumber);

// ─────────────────────────────────────────────────────────────────────────────
// PROTECTED ROUTES (require JWT)
// ─────────────────────────────────────────────────────────────────────────────

// POST /api/valuer/register             — submit Join ValuerOne form
router.post('/register', authenticateToken, uploadFields, valuerController.registerValuer);

// GET  /api/valuer/my-application       — logged-in user checks their application
router.get('/my-application', authenticateToken, valuerController.getMyApplication);

// POST /api/valuer/:id/payment-upload   — upload payment check photo
router.post('/:id/payment-upload', authenticateToken, uploadPaymentField, valuerController.uploadPaymentCheck);

// GET  /api/valuer/:id                  — get full profile
router.get('/:id', authenticateToken, valuerController.getValuerProfile);

// PUT  /api/valuer/:id                  — update profile
router.put('/:id', authenticateToken, valuerController.updateValuerProfile);

module.exports = router;
