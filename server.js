import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { loadQuestionsFromFile } from './questionParser.js';
import { createApiRouter } from './apiRoutes.js';
import { registerSocketHandlers } from './socketHandlers.js';

// Initialize core server components
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Load resources
const defaultQuestions = loadQuestionsFromFile();

// Mount API routes
app.use(createApiRouter());

// Register Socket.io events
io.on('connection', (socket) => {
  console.log(`New connection: ${socket.id}`);
  registerSocketHandlers(io, socket, defaultQuestions);
});

// Start listening
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Modular Server running on port ${PORT}`);
});
