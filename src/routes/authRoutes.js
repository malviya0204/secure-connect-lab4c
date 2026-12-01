const express = require('express');
const { signup, login, getProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/signup', signup);           // POST /api/auth/signup
router.post('/login', login);             // POST /api/auth/login
router.get('/me', authenticate, getProfile); // GET /api/auth/me (protected)

module.exports = router;
