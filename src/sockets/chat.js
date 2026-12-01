// Real-time chat with Socket.IO. Only users with a valid JWT can connect.
const { verifyToken } = require('../utils/token');
const db = require('../config/db');
const appEvents = require('../events/appEvents');

const DEFAULT_ROOM = 'general';

function initChat(io) {
  // Socket authentication middleware - runs before 'connection'
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error: no token'));

    try {
      socket.user = verifyToken(token);
      next();
    } catch {
      next(new Error('Authentication error: invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { username } = socket.user;
    console.log(`[SOCKET] ${username} connected (${socket.id})`);

    // Every user starts in the general room
    socket.join(DEFAULT_ROOM);
    socket.currentRoom = DEFAULT_ROOM;
    socket.to(DEFAULT_ROOM).emit('notification', `${username} joined #${DEFAULT_ROOM}`);

    // Send the last 20 messages of the room
    const history = db.find('messages', (m) => m.room === DEFAULT_ROOM).slice(-20);
    socket.emit('chatHistory', history);

    // Switch rooms
    socket.on('joinRoom', (room) => {
      if (!room || typeof room !== 'string') return;
      socket.leave(socket.currentRoom);
      socket.to(socket.currentRoom).emit('notification', `${username} left #${socket.currentRoom}`);

      socket.join(room);
      socket.currentRoom = room;
      console.log(`[SOCKET] ${username} joined room #${room}`);
      socket.to(room).emit('notification', `${username} joined #${room}`);
      socket.emit('chatHistory', db.find('messages', (m) => m.room === room).slice(-20));
    });

    // Send message to everyone in the current room
    socket.on('chatMessage', (text) => {
      if (!text || typeof text !== 'string' || !text.trim()) return;

      const message = db.insert('messages', {
        room: socket.currentRoom,
        userId: socket.user.id,
        username,
        text: text.trim().slice(0, 500),
      });

      io.to(socket.currentRoom).emit('chatMessage', message);
      appEvents.emit('chat:message', message);
    });

    // Typing indicator
    socket.on('typing', (isTyping) => {
      socket.to(socket.currentRoom).emit('typing', { username, isTyping: Boolean(isTyping) });
    });

    socket.on('disconnect', () => {
      console.log(`[SOCKET] ${username} disconnected`);
      socket.to(socket.currentRoom).emit('notification', `${username} left the chat`);
    });
  });
}

module.exports = initChat;
