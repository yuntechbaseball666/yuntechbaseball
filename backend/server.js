const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Import routes
const playerRoutes = require('./routes/players');
const gameRoutes = require('./routes/games');

// Use routes
app.use('/api/players', playerRoutes);
app.use('/api/games', gameRoutes);

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('add-ball', (gameId) => {
    io.emit('update-game', { type: 'ball', gameId });
  });

  socket.on('add-strike', (gameId) => {
    io.emit('update-game', { type: 'strike', gameId });
  });

  socket.on('add-out', (gameId) => {
    io.emit('update-game', { type: 'out', gameId });
  });

  socket.on('update-batter', (data) => {
    io.emit('update-game', { type: 'batter', ...data });
  });

  socket.on('update-pitcher', (data) => {
    io.emit('update-game', { type: 'pitcher', ...data });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
