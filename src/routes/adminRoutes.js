const express = require('express');
const { getAllUsers } = require('../controllers/authController');
const { getAllNotes } = require('../controllers/notesController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// RBAC: logged in AND role must be "admin"
router.use(authenticate, authorize('admin'));

router.get('/users', getAllUsers); // GET /api/admin/users
router.get('/notes', getAllNotes); // GET /api/admin/notes

module.exports = router;
