const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

// Determine user role based on email
const determineUserRole = (email) => {
  const domain = (process.env.ALLOWED_EMAIL_DOMAIN || '').trim();
  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase());
  const teacherEmails = (process.env.TEACHER_EMAILS || '').split(',').map(e => e.trim().toLowerCase());

  if (!email.endsWith(`@${domain}`)) return null;
  if (adminEmails.includes(email.toLowerCase())) return 'admin';
  if (teacherEmails.includes(email.toLowerCase())) return 'teacher';
  return 'student';
};

// Signup
exports.signup = async (req, res) => {
  const { name, email, password, deviceId } = req.body;
  try {
    const role = determineUserRole(email);
    if (!role) return res.status(403).json({ message: 'Email domain not allowed' });

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    user = new User({ name, email, password: hashedPassword, role, deviceId });
    await user.save();

    const token = generateToken(user);

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    console.error('Signup Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Login
exports.login = async (req, res) => {
  const { email, password, deviceId } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const role = determineUserRole(email);
    if (!role) return res.status(403).json({ message: 'Email domain not allowed' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    // Device binding check
    if (user.deviceId && user.deviceId !== deviceId) {
      return res.status(403).json({ message: 'Login from this device is not allowed' });
    }

    // Bind device if first-time login
    if (!user.deviceId) {
      user.deviceId = deviceId;
      await user.save();
    }

    const token = generateToken(user);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.json({ message: 'Login successful', user });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Logout
exports.logout = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });
  res.json({ message: 'Logged out successfully' });
};

// Get Current User
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
