// JWT helpers: generate and verify tokens
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

function generateToken(user) {
  // Only non-sensitive data goes into the payload
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

function verifyToken(token) {
  return jwt.verify(token, jwtSecret); // throws if invalid or expired
}

module.exports = { generateToken, verifyToken };
