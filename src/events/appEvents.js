// Event-driven features using Node's built-in EventEmitter.
// Controllers emit events; listeners here log them (and could send emails, analytics, etc.)
const EventEmitter = require('events');

class AppEvents extends EventEmitter {}
const appEvents = new AppEvents();

const time = () => new Date().toLocaleTimeString();

appEvents.on('user:registered', (user) => {
  console.log(`[EVENT ${time()}] New user registered: ${user.username} (${user.role})`);
});

appEvents.on('user:loggedIn', (user) => {
  console.log(`[EVENT ${time()}] User logged in: ${user.username}`);
});

appEvents.on('user:loginFailed', (email) => {
  console.log(`[EVENT ${time()}] Failed login attempt for: ${email}`);
});

appEvents.on('note:created', (note) => {
  console.log(`[EVENT ${time()}] Note created: "${note.title}" by user ${note.userId}`);
});

appEvents.on('note:updated', (note) => {
  console.log(`[EVENT ${time()}] Note updated: "${note.title}"`);
});

appEvents.on('note:deleted', (noteId) => {
  console.log(`[EVENT ${time()}] Note deleted: ${noteId}`);
});

appEvents.on('chat:message', (msg) => {
  console.log(`[EVENT ${time()}] Chat message in #${msg.room} from ${msg.username}: ${msg.text}`);
});

module.exports = appEvents;
