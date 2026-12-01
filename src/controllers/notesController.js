// Secure Notes API - every user can only access their own notes (admins can see all)
const db = require('../config/db');
const appEvents = require('../events/appEvents');

// Finds a note and checks ownership. Returns the note, or sends an error response.
function findOwnedNote(req, res) {
  const note = db.findOne('notes', (n) => n.id === req.params.id);
  if (!note) {
    res.status(404).json({ success: false, message: 'Note not found.' });
    return null;
  }
  if (note.userId !== req.user.id && req.user.role !== 'admin') {
    res.status(403).json({ success: false, message: 'You are not allowed to access this note.' });
    return null;
  }
  return note;
}

function getNotes(req, res) {
  const notes = db.find('notes', (n) => n.userId === req.user.id);
  res.json({ success: true, count: notes.length, notes });
}

function getNoteById(req, res) {
  const note = findOwnedNote(req, res);
  if (note) res.json({ success: true, note });
}

function createNote(req, res) {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required.' });
  }

  const note = db.insert('notes', { title, content, userId: req.user.id });
  appEvents.emit('note:created', note);
  res.status(201).json({ success: true, message: 'Note created.', note });
}

function updateNote(req, res) {
  const note = findOwnedNote(req, res);
  if (!note) return;

  const { title, content } = req.body;
  if (!title && !content) {
    return res.status(400).json({ success: false, message: 'Provide a title or content to update.' });
  }

  const updated = db.update('notes', note.id, {
    ...(title && { title }),
    ...(content && { content }),
  });
  appEvents.emit('note:updated', updated);
  res.json({ success: true, message: 'Note updated.', note: updated });
}

function deleteNote(req, res) {
  const note = findOwnedNote(req, res);
  if (!note) return;

  db.remove('notes', note.id);
  appEvents.emit('note:deleted', note.id);
  res.json({ success: true, message: 'Note deleted.' });
}

// Admin only: view every user's notes
function getAllNotes(req, res) {
  const notes = db.find('notes');
  res.json({ success: true, count: notes.length, notes });
}

module.exports = { getNotes, getNoteById, createNote, updateNote, deleteNote, getAllNotes };
