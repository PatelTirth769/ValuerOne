const bcrypt = require('bcrypt');
const db = require('../config/db');
const {
    generateAccessToken,
    generateRefreshToken,
    generateRandomToken,
    getTokenExpiry
} = require('../utils/tokenUtils');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/emailService');

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MINUTES = 30;
const DEV_MODE = process.env.DEV_MODE === 'true';

/**
 * POST /api/auth/register
 * Register a new user
 */
const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username, email, and password are required'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // Validate password strength
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character'
            });
        }

        // Check if email already exists
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email.toLowerCase()]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

        // Insert user
        const [result] = await db.query(
            `INSERT INTO users (username, email, password_hash, oauth_provider) 
             VALUES (?, ?, ?, 'local')`,
            [username, email.toLowerCase(), passwordHash]
        );

        const userId = result.insertId;

        // In DEV_MODE, auto-verify the user so they can log in immediately
        if (DEV_MODE) {
            await db.query(
                'UPDATE users SET is_email_verified = TRUE WHERE id = ?',
                [userId]
            );
            console.log(`[DEV MODE] User ${email} auto-verified`);

            return res.status(201).json({
                success: true,
                message: 'Registration successful! You can now log in. (DEV_MODE: auto-verified)',
                data: {
                    userId,
                    email: email.toLowerCase(),
                    username
                }
            });
        }

        // Production flow: Generate email verification token
        const verificationToken = generateRandomToken();
        const tokenExpiry = getTokenExpiry(24); // 24 hours

        await db.query(
            `INSERT INTO email_verification_tokens (user_id, token, expires_at) 
             VALUES (?, ?, ?)`,
            [userId, verificationToken, tokenExpiry]
        );

        // Send verification email
        try {
            await sendVerificationEmail(email, username, verificationToken);
        } catch (emailError) {
            console.error('Failed to send verification email:', emailError);
            // Don't fail registration if email fails
        }

        res.status(201).json({
            success: true,
            message: 'Registration successful! Please check your email to verify your account.',
            data: {
                userId,
                email: email.toLowerCase(),
                username
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed. Please try again.'
        });
    }
};

/**
 * POST /api/auth/login
 * Login user and return tokens
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find user
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email.toLowerCase()]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        // Check if account is locked
        if (user.locked_until && new Date(user.locked_until) > new Date()) {
            const remainingMinutes = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
            return res.status(423).json({
                success: false,
                message: `Account locked. Try again in ${remainingMinutes} minutes.`
            });
        }

        // Check if account is active
        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated. Please contact support.'
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);

        if (!isPasswordValid) {
            // Increment failed attempts
            const newAttempts = user.failed_login_attempts + 1;

            if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
                const lockUntil = new Date(Date.now() + LOCK_TIME_MINUTES * 60 * 1000);
                await db.query(
                    'UPDATE users SET failed_login_attempts = ?, locked_until = ? WHERE id = ?',
                    [newAttempts, lockUntil, user.id]
                );
                return res.status(423).json({
                    success: false,
                    message: `Too many failed attempts. Account locked for ${LOCK_TIME_MINUTES} minutes.`
                });
            }

            await db.query(
                'UPDATE users SET failed_login_attempts = ? WHERE id = ?',
                [newAttempts, user.id]
            );

            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check email verification
        if (!user.is_email_verified) {
            return res.status(403).json({
                success: false,
                message: 'Please verify your email before logging in.',
                code: 'EMAIL_NOT_VERIFIED'
            });
        }

        // Reset failed attempts and update last login
        await db.query(
            'UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = ?',
            [user.id]
        );

        // Generate tokens
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        // Store refresh token
        const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
        await db.query(
            `INSERT INTO refresh_tokens (user_id, token, expires_at, device_info, ip_address) 
             VALUES (?, ?, ?, ?, ?)`,
            [user.id, refreshToken, refreshExpiry, req.headers['user-agent'], req.ip]
        );

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role || 'user',
                    profileImage: user.profile_image
                },
                accessToken,
                refreshToken
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed. Please try again.'
        });
    }
};

/**
 * POST /api/auth/refresh-token
 * Get new access token using refresh token
 */
const refreshToken = async (req, res) => {
    try {
        const { refreshToken: token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Refresh token required'
            });
        }

        // Check if token exists and is valid
        const [tokens] = await db.query(
            `SELECT rt.*, u.username, u.email, u.is_active 
             FROM refresh_tokens rt 
             JOIN users u ON rt.user_id = u.id 
             WHERE rt.token = ? AND rt.is_revoked = FALSE AND rt.expires_at > NOW()`,
            [token]
        );

        if (tokens.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired refresh token'
            });
        }

        const tokenData = tokens[0];

        if (!tokenData.is_active) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated'
            });
        }

        // Generate new access token
        const user = {
            id: tokenData.user_id,
            username: tokenData.username,
            email: tokenData.email
        };
        const newAccessToken = generateAccessToken(user);

        res.json({
            success: true,
            data: {
                accessToken: newAccessToken
            }
        });

    } catch (error) {
        console.error('Token refresh error:', error);
        res.status(500).json({
            success: false,
            message: 'Token refresh failed'
        });
    }
};

/**
 * POST /api/auth/logout
 * Revoke refresh token
 */
const logout = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (refreshToken) {
            await db.query(
                'UPDATE refresh_tokens SET is_revoked = TRUE WHERE token = ?',
                [refreshToken]
            );
        }

        res.json({
            success: true,
            message: 'Logged out successfully'
        });

    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Logout failed'
        });
    }
};

/**
 * GET /api/auth/verify-email
 * Verify email with token
 */
const verifyEmail = async (req, res) => {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Verification token required'
            });
        }

        // Find token
        const [tokens] = await db.query(
            `SELECT * FROM email_verification_tokens 
             WHERE token = ? AND expires_at > NOW()`,
            [token]
        );

        if (tokens.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired verification token'
            });
        }

        const tokenData = tokens[0];

        // Update user as verified
        await db.query(
            'UPDATE users SET is_email_verified = TRUE WHERE id = ?',
            [tokenData.user_id]
        );

        // Delete used token
        await db.query(
            'DELETE FROM email_verification_tokens WHERE id = ?',
            [tokenData.id]
        );

        res.json({
            success: true,
            message: 'Email verified successfully! You can now log in.'
        });

    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Email verification failed'
        });
    }
};

/**
 * POST /api/auth/resend-verification
 * Resend verification email
 */
const resendVerification = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Find user
        const [users] = await db.query(
            'SELECT id, username, is_email_verified FROM users WHERE email = ?',
            [email.toLowerCase()]
        );

        if (users.length === 0) {
            // Don't reveal if email exists
            return res.json({
                success: true,
                message: 'If this email is registered, a verification link will be sent.'
            });
        }

        const user = users[0];

        if (user.is_email_verified) {
            return res.status(400).json({
                success: false,
                message: 'Email is already verified'
            });
        }

        // Delete old tokens
        await db.query(
            'DELETE FROM email_verification_tokens WHERE user_id = ?',
            [user.id]
        );

        // Generate new token
        const verificationToken = generateRandomToken();
        const tokenExpiry = getTokenExpiry(24);

        await db.query(
            `INSERT INTO email_verification_tokens (user_id, token, expires_at) 
             VALUES (?, ?, ?)`,
            [user.id, verificationToken, tokenExpiry]
        );

        // Send email
        await sendVerificationEmail(email, user.username, verificationToken);

        res.json({
            success: true,
            message: 'If this email is registered, a verification link will be sent.'
        });

    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to resend verification email'
        });
    }
};

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Find user
        const [users] = await db.query(
            'SELECT id, email FROM users WHERE email = ?',
            [email.toLowerCase()]
        );

        // Always return success (security - don't reveal if email exists)
        if (users.length === 0) {
            return res.json({
                success: true,
                message: 'If this email is registered, a password reset link will be sent.'
            });
        }

        const user = users[0];

        // Delete old reset tokens
        await db.query(
            'DELETE FROM password_reset_tokens WHERE user_id = ?',
            [user.id]
        );

        // Generate reset token
        const resetToken = generateRandomToken();
        const tokenExpiry = getTokenExpiry(1); // 1 hour

        await db.query(
            `INSERT INTO password_reset_tokens (user_id, token, expires_at) 
             VALUES (?, ?, ?)`,
            [user.id, resetToken, tokenExpiry]
        );

        // Send email
        await sendPasswordResetEmail(user.email, resetToken);

        res.json({
            success: true,
            message: 'If this email is registered, a password reset link will be sent.'
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process password reset request'
        });
    }
};

/**
 * POST /api/auth/reset-password
 * Reset password with token
 */
const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Token and new password are required'
            });
        }

        // Validate password strength
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character'
            });
        }

        // Find token
        const [tokens] = await db.query(
            `SELECT * FROM password_reset_tokens 
             WHERE token = ? AND expires_at > NOW() AND is_used = FALSE`,
            [token]
        );

        if (tokens.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token'
            });
        }

        const tokenData = tokens[0];

        // Hash new password
        const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

        // Update password
        await db.query(
            'UPDATE users SET password_hash = ?, failed_login_attempts = 0, locked_until = NULL WHERE id = ?',
            [passwordHash, tokenData.user_id]
        );

        // Mark token as used
        await db.query(
            'UPDATE password_reset_tokens SET is_used = TRUE WHERE id = ?',
            [tokenData.id]
        );

        // Revoke all refresh tokens for security
        await db.query(
            'UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = ?',
            [tokenData.user_id]
        );

        res.json({
            success: true,
            message: 'Password reset successful! You can now log in with your new password.'
        });

    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to reset password'
        });
    }
};

/**
 * GET /api/auth/me
 * Get current user profile (protected route)
 */
const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [users] = await db.query(
            'SELECT id, username, email, profile_image, is_email_verified, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: users[0]
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get profile'
        });
    }
};

/**
 * POST /api/auth/send-otp
 * Send a 6-digit OTP to a mobile number
 */
const sendMobileOtp = async (req, res) => {
    try {
        const { mobile } = req.body;

        if (!mobile || !/^[6-9][0-9]{9}$/.test(mobile)) {
            return res.status(400).json({ success: false, message: 'Valid 10-digit Indian mobile number is required.' });
        }

        // Delete expired/old OTPs for this mobile
        await db.query('DELETE FROM mobile_otp_tokens WHERE mobile = ?', [mobile]);

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await db.query(
            'INSERT INTO mobile_otp_tokens (mobile, otp, expires_at) VALUES (?, ?, ?)',
            [mobile, otp, expiresAt]
        );

        if (DEV_MODE) {
            console.log(`[DEV MODE] OTP for ${mobile}: ${otp}`);
            return res.json({
                success: true,
                message: 'OTP sent successfully. (DEV_MODE: check server console)',
                dev_otp: otp   // only in dev
            });
        }

        // TODO: Integrate SMS gateway (Twilio / MSG91 / Fast2SMS) here
        // await sendSms(mobile, `Your ValuerOne OTP is: ${otp}. Valid for 10 minutes.`);

        res.json({ success: true, message: 'OTP sent to your mobile number.' });

    } catch (error) {
        console.error('Send OTP error:', error);
        res.status(500).json({ success: false, message: 'Failed to send OTP.' });
    }
};

/**
 * POST /api/auth/verify-otp
 * Verify the OTP sent to mobile
 */
const verifyMobileOtp = async (req, res) => {
    try {
        const { mobile, otp } = req.body;

        if (!mobile || !otp) {
            return res.status(400).json({ success: false, message: 'Mobile and OTP are required.' });
        }

        const [rows] = await db.query(
            'SELECT * FROM mobile_otp_tokens WHERE mobile = ? AND otp = ? AND expires_at > NOW() AND is_used = FALSE',
            [mobile, otp]
        );

        if (rows.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
        }

        // Mark OTP as used
        await db.query('UPDATE mobile_otp_tokens SET is_used = TRUE WHERE id = ?', [rows[0].id]);

        // If mobile is linked to a user, mark verified
        await db.query(
            'UPDATE users SET mobile_verified = TRUE WHERE mobile = ?',
            [mobile]
        ).catch(() => {}); // ignore if user doesn't exist yet

        res.json({ success: true, message: 'Mobile number verified successfully.' });

    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({ success: false, message: 'OTP verification failed.' });
    }
};

module.exports = {
    register,
    login,
    refreshToken,
    logout,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    getProfile,
    sendMobileOtp,
    verifyMobileOtp
};
