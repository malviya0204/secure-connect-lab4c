// Simple file-based database (data/db.json) for data persistence.
// Uses only Node's built-in fs module - no extra libraries needed.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_FILE = path.join(__dirname, '..', '..', 'data', 'db.json');
const EMPTY_DB = { users: [], notes: [], messages: [] };

function load() {
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(EMPTY_DB, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function save(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Generic helpers for any collection (users / notes / messages)
const db = {
  find(collection, filterFn = () => true) {
    return load()[collection].filter(filterFn);
  },
  findOne(collection, filterFn) {
    return load()[collection].find(filterFn) || null;
  },
  insert(collection, doc) {
    const data = load();
    const record = { id: crypto.randomUUID(), ...doc, createdAt: new Date().toISOString() };
    data[collection].push(record);
    save(data);
    return record;
  },
  update(collection, id, changes) {
    const data = load();
    const index = data[collection].findIndex((d) => d.id === id);
    if (index === -1) return null;
    data[collection][index] = {
      ...data[collection][index],
      ...changes,
      updatedAt: new Date().toISOString(),
    };
    save(data);
    return data[collection][index];
  },
  remove(collection, id) {
    const data = load();
    const before = data[collection].length;
    data[collection] = data[collection].filter((d) => d.id !== id);
    save(data);
    return data[collection].length < before;
  },
};

module.exports = db;
