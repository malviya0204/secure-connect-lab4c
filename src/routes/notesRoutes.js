const express = require('express');
const notes = require('../controllers/notesController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Every notes route requires a valid JWT
router.use(authenticate);

router.get('/', notes.getNotes);          // GET    /api/notes
router.post('/', notes.createNote);       // POST   /api/notes
router.get('/:id', notes.getNoteById);    // GET    /api/notes/:id
router.put('/:id', notes.updateNote);     // PUT    /api/notes/:id
router.delete('/:id', notes.deleteNote);  // DELETE /api/notes/:id

module.exports = router;
