// Signup, login and profile logic
const bcrypt = require('bcrypt');
const db = require('../config/db');
const { saltRounds, adminKey } = require('../config/env');
const { generateToken } = require('../utils/token');
const appEvents = require('../events/appEvents');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Never send the password hash back to the client
const publicUser = ({ password, ...rest }) => rest;

async function signup(req, res, next) {
  try {
    const { username, email, password, adminKey: providedKey } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Username, email and password are required.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const normalisedEmail = email.toLowerCase();
    if (db.findOne('users', (u) => u.email === normalisedEmail)) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    // Hash password with bcrypt before storing
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const role = providedKey && providedKey === adminKey ? 'admin' : 'user';

    const user = db.insert('users', {
      username,
      email: normalisedEmail,
      password: hashedPassword,
      role,
    });

    appEvents.emit('user:registered', user);

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: publicUser(user),
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = db.findOne('users', (u) => u.email === email.toLowerCase());

    // Same message for wrong email or wrong password (doesn't reveal which one)
    const isMatch = user && (await bcrypt.compare(password, user.password));
    if (!isMatch) {
      appEvents.emit('user:loginFailed', email);
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    appEvents.emit('user:loggedIn', user);

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: publicUser(user),
    });
  } catch (err) {
    next(err);
  }
}

function getProfile(req, res) {
  const user = db.findOne('users', (u) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  res.json({ success: true, user: publicUser(user) });
}

// Admin only: list all users
function getAllUsers(req, res) {
  const users = db.find('users').map(publicUser);
  res.json({ success: true, count: users.length, users });
}

module.exports = { signup, login, getProfile, getAllUsers };
