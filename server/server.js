const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const valuationRoutes = require('./routes/valuationRoutes');
const customerRoutes  = require('./routes/customerRoutes');
const authRoutes      = require('./routes/authRoutes');
const valuerRoutes    = require('./routes/valuerRoutes');
const adminRoutes     = require('./routes/adminRoutes');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet()); // Adds various security headers

// General rate limiting
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false
});

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true
}));
app.use(generalLimiter);
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Static Folder for Uploads
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth',      authRoutes);
app.use('/api/valuation', valuationRoutes);
app.use('/api/customer',  customerRoutes);
app.use('/api/valuer',    valuerRoutes);
app.use('/api/admin',     adminRoutes);

// Public alias: membership fee (no admin guard needed for valuers to see the fee)
const adminController = require('./controllers/adminController');
app.get('/api/membership-fee', adminController.getMembershipFee);

// Base Route
app.get('/', (req, res) => {
    res.send('ValuerOne API is running...');
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
