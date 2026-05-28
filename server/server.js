const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const fs = require('fs');
const http = require('http');
const https = require('https');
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
const allowedOrigins = [
    'http://localhost:4200',
    'http://localhost:5000',
    'http://127.0.0.1:4200',
    'http://127.0.0.1:5000'
];

if (process.env.FRONTEND_URL) {
    allowedOrigins.push(...process.env.FRONTEND_URL.split(',').map(o => o.trim()));
}

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps, curl, postman)
        if (!origin) return callback(null, true);
        
        const isAllowed = allowedOrigins.some(allowedOpt => {
            if (allowedOpt === '*') return true;
            return allowedOpt.toLowerCase() === origin.toLowerCase();
        });

        if (isAllowed) {
            callback(null, true);
        } else {
            console.warn(`Blocked by CORS: ${origin}`);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(generalLimiter);
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Ensure uploads directory exists
if (!fs.existsSync('./uploads')) {
    fs.mkdirSync('./uploads');
}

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
const sslKeyPath = process.env.SSL_KEY_PATH;
const sslCertPath = process.env.SSL_CERT_PATH;

let server;
if (sslKeyPath && sslCertPath && fs.existsSync(sslKeyPath) && fs.existsSync(sslCertPath)) {
    try {
        const options = {
            key: fs.readFileSync(sslKeyPath),
            cert: fs.readFileSync(sslCertPath)
        };
        server = https.createServer(options, app);
        server.listen(PORT, () => {
            console.log(`HTTPS Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('Error starting HTTPS server, falling back to HTTP:', err);
        server = http.createServer(app);
        server.listen(PORT, () => {
            console.log(`HTTP Server running on port ${PORT} (Fallback from HTTPS error)`);
        });
    }
} else {
    server = http.createServer(app);
    server.listen(PORT, () => {
        console.log(`HTTP Server running on port ${PORT}`);
    });
}
