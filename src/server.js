// Entry point: creates HTTP server, attaches Socket.IO, starts listening
const http = require('http');
const { Server } = require('socket.io');

const { port } = require('./config/env'); // loads dotenv first
const app = require('./app');
const initChat = require('./sockets/chat');

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

initChat(io);

server.listen(port, () => {
  console.log(`[SERVER] Running on http://localhost:${port}`);
  console.log(`[SERVER] Chat test page: http://localhost:${port}`);
});
