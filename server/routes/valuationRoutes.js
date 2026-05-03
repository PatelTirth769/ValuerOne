const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const valuationController = require('../controllers/valuationController');

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Destination folder
    },
    filename: function (req, file, cb) {
        // Create unique filename: fieldname-timestamp.ext
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    }
});

// File Filter (Optional: Allow only images and PDFs)
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only images and PDF files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// GET routes for search functionality
router.get('/filter-options', valuationController.getFilterOptions);
router.get('/search', valuationController.searchValuations);

// Defines the POST route: /api/valuation/register
router.post('/register', upload.single('certificate_upload'), valuationController.registerValuation);

module.exports = router;
