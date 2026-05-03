const nodemailer = require('nodemailer');

// Create transporter (configure based on your email service)
const createTransporter = () => {
    // Check if email configuration exists
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('Warning: Email configuration not set. Email sending will be disabled.');
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

/**
 * Send email verification link
 */
const sendVerificationEmail = async (email, username, token) => {
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`[DEV MODE] Verification email would be sent to ${email}`);
        console.log(`[DEV MODE] Verification token: ${token}`);
        return { success: true, devMode: true };
    }

    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/verify-email?token=${token}`;

    const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@valuerone.com',
        to: email,
        subject: 'Verify Your Email - ValuerOne',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #2c3e50;">Welcome to ValuerOne, ${username}!</h2>
                <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${verificationUrl}" 
                       style="background-color: #3498db; color: white; padding: 12px 30px; 
                              text-decoration: none; border-radius: 5px; display: inline-block;">
                        Verify Email
                    </a>
                </div>
                <p style="color: #7f8c8d; font-size: 14px;">
                    This link will expire in 24 hours. If you didn't create an account, please ignore this email.
                </p>
                <p style="color: #7f8c8d; font-size: 12px;">
                    Or copy this link: ${verificationUrl}
                </p>
            </div>
        `
    };

    return transporter.sendMail(mailOptions);
};

/**
 * Send password reset link
 */
const sendPasswordResetEmail = async (email, token) => {
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`[DEV MODE] Password reset email would be sent to ${email}`);
        console.log(`[DEV MODE] Reset token: ${token}`);
        return { success: true, devMode: true };
    }

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/reset-password?token=${token}`;

    const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@valuerone.com',
        to: email,
        subject: 'Password Reset Request - ValuerOne',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #2c3e50;">Password Reset Request</h2>
                <p>We received a request to reset your password. Click the button below to create a new password:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" 
                       style="background-color: #e74c3c; color: white; padding: 12px 30px; 
                              text-decoration: none; border-radius: 5px; display: inline-block;">
                        Reset Password
                    </a>
                </div>
                <p style="color: #7f8c8d; font-size: 14px;">
                    This link will expire in 1 hour. If you didn't request a password reset, please ignore this email.
                </p>
                <p style="color: #7f8c8d; font-size: 12px;">
                    Or copy this link: ${resetUrl}
                </p>
            </div>
        `
    };

    return transporter.sendMail(mailOptions);
};

/**
 * Send Valuer Registration Confirmation
 */
const sendValuerRegistrationConfirmation = async (email, fullName, referenceNumber) => {
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`[DEV MODE] Valuer registration confirmation email would be sent to ${email}`);
        console.log(`[DEV MODE] Reference Number: ${referenceNumber}`);
        return { success: true, devMode: true };
    }

    const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@valuerone.com',
        to: email,
        subject: `Application Received – Reference: ${referenceNumber} | ValuerOne`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                <div style="background: #1a1a2e; padding: 24px 32px; border-radius: 8px 8px 0 0;">
                    <h1 style="color: #fff; margin: 0; font-size: 22px;">ValuerOne</h1>
                    <p style="color: #90caf9; margin: 4px 0 0; font-size: 13px;">Trusted Valuation Network</p>
                </div>

                <div style="background: #fff; padding: 32px; border: 1px solid #e0e0e0; border-top: none;">
                    <h2 style="color: #27ae60;">Application Received! ✅</h2>
                    <p>Dear <strong>${fullName}</strong>,</p>
                    <p>Thank you for applying to join the <strong>ValuerOne</strong> platform. We have received your application and it is currently under review.</p>

                    <div style="background: #f0fdf4; border: 2px dashed #27ae60; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
                        <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #666;">Your Reference Number</p>
                        <p style="margin: 0; font-size: 28px; font-weight: 800; color: #27ae60; letter-spacing: 4px;">${referenceNumber}</p>
                    </div>

                    <h3 style="color: #1a1a2e;">What happens next?</h3>
                    <ol style="line-height: 2;">
                        <li><strong>Document &amp; Profile Review</strong> — Our team will verify your credentials within <em>3–5 business days</em>.</li>
                        <li><strong>Decision Notification</strong> — You will receive an email with your approval status.</li>
                        <li><strong>Go Live</strong> — Once approved, your profile will appear in the ValuerOne directory.</li>
                    </ol>

                    <p style="color: #888; font-size: 13px; margin-top: 24px;">
                        If you have any questions, reply to this email or contact us at
                        <a href="mailto:support@valuerone.com" style="color: #27ae60;">support@valuerone.com</a>
                        quoting your reference number <strong>${referenceNumber}</strong>.
                    </p>
                </div>

                <div style="background: #f5f5f5; padding: 16px 32px; border-radius: 0 0 8px 8px; text-align: center;">
                    <p style="margin: 0; font-size: 12px; color: #999;">&copy; ${new Date().getFullYear()} ValuerOne. All rights reserved.</p>
                </div>
            </div>
        `
    };

    return transporter.sendMail(mailOptions);
};

module.exports = {
    sendVerificationEmail,
    sendPasswordResetEmail,
    sendValuerRegistrationConfirmation,
    sendValuerApprovalEmail,
    sendValuerRejectionEmail,
    sendPaymentVerifiedEmail
};

/**
 * Send Valuer Approval Email
 */
async function sendValuerApprovalEmail(email, fullName, referenceNumber) {
    const transporter = createTransporter();
    if (!transporter) {
        console.log(`[DEV MODE] Approval email → ${email} | Ref: ${referenceNumber}`);
        return { success: true, devMode: true };
    }
    const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/find-valuer`;
    return transporter.sendMail({
        from: process.env.EMAIL_FROM || 'noreply@valuerone.com',
        to: email,
        subject: `🎉 Your ValuerOne Application is Approved! – ${referenceNumber}`,
        html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333;">
            <div style="background:#1a1a2e;padding:24px 32px;border-radius:8px 8px 0 0;">
                <h1 style="color:#fff;margin:0;">ValuerOne</h1>
            </div>
            <div style="background:#fff;padding:32px;border:1px solid #e0e0e0;border-top:none;">
                <h2 style="color:#27ae60;">Congratulations, ${fullName}! 🎉</h2>
                <p>Your application to join the <strong>ValuerOne</strong> network has been <strong>approved</strong>.</p>
                <p>Your reference number: <strong style="color:#27ae60;">${referenceNumber}</strong></p>
                <p>Your profile is now live and visible to banks, NBFCs, and insurance companies on the ValuerOne platform.</p>
                <div style="text-align:center;margin:32px 0;">
                    <a href="${loginUrl}" style="background:#27ae60;color:#fff;padding:14px 32px;text-decoration:none;border-radius:6px;font-weight:bold;">
                        View Directory
                    </a>
                </div>
                <p style="color:#888;font-size:13px;">Questions? Email <a href="mailto:support@valuerone.com">support@valuerone.com</a></p>
            </div>
        </div>`
    });
}

/**
 * Send Valuer Rejection Email
 */
async function sendValuerRejectionEmail(email, fullName, reason) {
    const transporter = createTransporter();
    if (!transporter) {
        console.log(`[DEV MODE] Rejection email → ${email} | Reason: ${reason}`);
        return { success: true, devMode: true };
    }
    return transporter.sendMail({
        from: process.env.EMAIL_FROM || 'noreply@valuerone.com',
        to: email,
        subject: 'Update on Your ValuerOne Application',
        html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333;">
            <div style="background:#1a1a2e;padding:24px 32px;border-radius:8px 8px 0 0;">
                <h1 style="color:#fff;margin:0;">ValuerOne</h1>
            </div>
            <div style="background:#fff;padding:32px;border:1px solid #e0e0e0;border-top:none;">
                <h2 style="color:#e74c3c;">Application Update</h2>
                <p>Dear <strong>${fullName}</strong>,</p>
                <p>After reviewing your application, we are unable to approve it at this time.</p>
                ${reason ? `<div style="background:#fdf2f2;border-left:4px solid #e74c3c;padding:16px;margin:16px 0;border-radius:4px;">
                    <strong>Reason:</strong><br/>${reason}
                </div>` : ''}
                <p>If you believe this is an error or have additional documentation, please contact us at
                <a href="mailto:support@valuerone.com">support@valuerone.com</a>.</p>
            </div>
        </div>`
    });
}

/**
 * Send Payment Verified Email
 */
async function sendPaymentVerifiedEmail(email, fullName, referenceNumber) {
    const transporter = createTransporter();
    if (!transporter) {
        console.log(`[DEV MODE] Payment verified email → ${email} | Ref: ${referenceNumber}`);
        return { success: true, devMode: true };
    }
    return transporter.sendMail({
        from: process.env.EMAIL_FROM || 'noreply@valuerone.com',
        to: email,
        subject: `Payment Verified – ValuerOne Application ${referenceNumber}`,
        html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333;">
            <div style="background:#1a1a2e;padding:24px 32px;border-radius:8px 8px 0 0;">
                <h1 style="color:#fff;margin:0;">ValuerOne</h1>
            </div>
            <div style="background:#fff;padding:32px;border:1px solid #e0e0e0;border-top:none;">
                <h2 style="color:#27ae60;">Payment Verified ✅</h2>
                <p>Dear <strong>${fullName}</strong>,</p>
                <p>Your payment has been successfully verified for application <strong>${referenceNumber}</strong>.</p>
                <p>Our team is now reviewing your profile and credentials. You will be notified once the final decision is made.</p>
                <p style="color:#888;font-size:13px;">Questions? <a href="mailto:support@valuerone.com">support@valuerone.com</a></p>
            </div>
        </div>`
    });
}
