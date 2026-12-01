// Loads .env and exposes config values in one place
require('dotenv').config();

const config = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10,
  adminKey: process.env.ADMIN_KEY,
};

if (!config.jwtSecret) {
  console.error('[CONFIG] JWT_SECRET is missing. Copy .env.example to .env first.');
  process.exit(1);
}

module.exports = config;
