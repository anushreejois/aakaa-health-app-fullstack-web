const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const auth = require('../middleware/auth');
const User = require('../models/User');

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    let user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '24h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/auth/forgot-password
// @desc    Send 6-digit reset OTP to admin email
// @access  Public
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email || !email.trim()) {
    return res.status(400).json({ message: 'Please provide your admin email.' });
  }

  const smtpUser = process.env.EMAIL_USER || process.env.SMTP_USER;
  const smtpPass = process.env.EMAIL_PASS || process.env.SMTP_PASS;

  if (!smtpUser || !smtpPass) {
    return res.status(503).json({
      message: 'Email service is not configured on the server yet (missing EMAIL_USER / EMAIL_PASS).'
    });
  }

  try {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.json({
        message: 'If that admin email is registered, a 6-digit reset code has been sent.'
      });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

    user.resetOtp = otpHash;
    user.resetOtpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

    await transporter.sendMail({
      from: `"AakaA Admin Security" <${smtpUser}>`,
      to: user.email,
      subject: 'AakaA Admin Password Reset Code',
      text: `Your AakaA Admin password reset code is: ${otp}\n\nThis code expires in 15 minutes. If you did not request this, please ignore this email.`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
          <h2 style="color: #1B4332; margin-top: 0;">AakaA Admin Security</h2>
          <p style="color: #4b5563; font-size: 14px;">Use the verification code below to reset your administrator security key:</p>
          <div style="background: #f9fafb; padding: 16px; border-radius: 12px; text-align: center; margin: 20px 0;">
            <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #1B4332;">${otp}</span>
          </div>
          <p style="color: #6b7280; font-size: 12px;">This code expires in 15 minutes. If you did not request a reset, you can safely ignore this message.</p>
        </div>
      `
    });

    res.json({
      message: 'If that admin email is registered, a 6-digit reset code has been sent.'
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Failed to send reset code. Please check server email configuration.' });
  }
});

// @route   POST api/auth/reset-password
// @desc    Verify OTP and update admin password
// @access  Public
router.post('/reset-password', async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: 'Email, reset code, and new security key are required.' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New security key must be at least 6 characters.' });
  }

  try {
    const normalizedEmail = email.toLowerCase().trim();
    const otpHash = crypto.createHash('sha256').update(otp.trim()).digest('hex');

    const user = await User.findOne({
      email: normalizedEmail,
      resetOtp: otpHash,
      resetOtpExpiry: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetOtp = undefined;
    user.resetOtpExpiry = undefined;
    await user.save();

    res.json({ message: 'Security key updated successfully. You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Server error while resetting security key.' });
  }
});

module.exports = router;
