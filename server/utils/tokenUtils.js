const jwt = require('jsonwebtoken');
const crypto = require('crypto');

/**
 * Generate JWT access token (short-lived)
 */
const generateAccessToken = (user) => {
    return jwt.sign(
        {
            userId: user.id,
            email: user.email,
            username: user.username,
            role: user.role || 'user'
        },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }
    );
};

/**
 * Generate JWT refresh token (long-lived)
 */
const generateRefreshToken = (user) => {
    return jwt.sign(
        { userId: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
    );
};

/**
 * Generate random token for email verification/password reset
 */
const generateRandomToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

/**
 * Calculate token expiry date
 */
const getTokenExpiry = (hours = 24) => {
    return new Date(Date.now() + hours * 60 * 60 * 1000);
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    generateRandomToken,
    getTokenExpiry
};
