const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// Email transporter
const createTransporter = () => nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, company } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const allowedRoles = ['user', 'jobposter'];
    const userRole = allowedRoles.includes(role) ? role : 'user';

    const user = await User.create({ name, email, password, role: userRole, company: company || '' });
    const token = signToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id, name: user.name, email: user.email,
        role: user.role, avatar: user.avatar, company: user.company
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'Account deactivated. Contact support.' });

    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id);
    res.json({
      token,
      user: {
        id: user._id, name: user.name, email: user.email,
        role: user.role, avatar: user.avatar, company: user.company,
        phone: user.phone, location: user.location
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, location, bio, company, companyWebsite, industry } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, location, bio, company, companyWebsite, industry },
      { new: true, runValidators: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.json({ message: 'If that email exists, a reset code has been sent.' });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

    user.passwordResetToken = otpHash;
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save({ validateBeforeSave: false });

    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Smart CV" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: `${otp} is your Smart CV reset code`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #2563EB, #1D4ED8); padding: 28px; border-radius: 14px 14px 0 0; text-align: center;">
            <h1 style="color: #fff; margin: 0; font-size: 26px; font-weight: 800;">Smart<span style="color: #F59E0B;">CV</span></h1>
            <p style="color: rgba(255,255,255,0.8); margin: 6px 0 0; font-size: 14px;">Password Reset</p>
          </div>
          <div style="background: #fff; padding: 32px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 14px 14px; text-align: center;">
            <p style="color: #374151; font-size: 16px; margin-bottom: 8px;">Hi <strong>${user.name}</strong>, use this code to reset your password:</p>
            <div style="background: #F3F4F6; border-radius: 12px; padding: 20px; margin: 24px 0; display: inline-block; width: 100%;">
              <div style="font-size: 48px; font-weight: 900; letter-spacing: 12px; color: #2563EB; font-family: monospace;">${otp}</div>
            </div>
            <p style="color: #6B7280; font-size: 14px; margin: 0;">This code expires in <strong>15 minutes</strong>.</p>
            <p style="color: #9CA3AF; font-size: 12px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #F3F4F6;">
              If you didn't request this, ignore this email. Your password won't change.
            </p>
          </div>
        </div>
      `,
    });

    res.json({ message: 'A 6-digit reset code has been sent to your email.' });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.status(500).json({ message: 'Failed to send reset code. Please try again.' });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required' });

    const otpHash = crypto.createHash('sha256').update(otp.toString()).digest('hex');
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      passwordResetToken: otpHash,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired code. Please try again.' });

    res.json({ message: 'Code verified.', valid: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const otpHash = crypto.createHash('sha256').update(otp.toString()).digest('hex');
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      passwordResetToken: otpHash,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired code.' });

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully. You can now sign in.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided' });

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: avatarUrl },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
