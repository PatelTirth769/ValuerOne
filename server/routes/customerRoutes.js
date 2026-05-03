const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');

// POST /api/customer/register
router.post('/register', customerController.registerCustomer);

module.exports = router;
