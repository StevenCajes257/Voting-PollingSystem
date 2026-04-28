const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIO = require('socket.io');
require('dotenv').config();

const db = require('./db/sqlite');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('io', io);
app.set('db', db);

// Import routes
const authRoutes = require('./routes/authRoutes');
const pollRoutes = require('./routes/pollRoutes');
const voteRoutes = require('./routes/voteRoutes');

// Use routes
app.use('/api/auth', authRoutes(db));
app.use('/api/polls', pollRoutes(db));
app.use('/api/votes', voteRoutes(db));

// Test route
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', database: 'SQLite' });
});

// Socket.io
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    socket.on('join-poll', (pollId) => {
        socket.join(`poll-${pollId}`);
        console.log(`Socket ${socket.id} joined poll ${pollId}`);
    });
    
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`✅ Using SQLite database`);
});