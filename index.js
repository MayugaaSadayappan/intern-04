const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

// Creating HTTP server using express instance
const server = http.createServer(app);

// Configuring Socket.io with CORS handling
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000", // React local development server port
        methods: ["GET", "POST"]
    }
});

// Storing mappings of sockets to rooms for signaling pipeline
const socketToRoomMap = {};

io.on('connection', (socket) => {
    console.log(`User connected to infrastructure: ${socket.id}`);

    // Triggered when a client initiates a room join request
    socket.on('join-room', (roomId, userId) => {
        socket.join(roomId);
        socketToRoomMap[socket.id] = roomId;
        console.log(`User ID [${userId}] joined Room ID [${roomId}]`);
        
        // Notify other existing clients inside the specific room channel
        socket.to(roomId).emit('user-connected', userId);
    });

    // WebRTC Signaling Relay Pipeline: Forwarding connection offer/signals
    socket.on('sending-signal', (payload) => {
        io.to(payload.userToSignal).emit('user-connected-signal', {
            signal: payload.signal,
            callerId: payload.callerId
        });
    });

    // WebRTC Signaling Relay Pipeline: Returning handshake response signal
    socket.on('returning-signal', (payload) => {
        io.to(payload.callerId).emit('signal-returned', {
            signal: payload.signal,
            id: socket.id
        });
    });

    // Whiteboard Real-time Synchronization Broadcast Engine
    socket.on('drawing-data', (data) => {
        const { roomId, x1, y1, x2, y2 } = data;
        // Broadcast drawing coordinates to everyone else in the room
        socket.to(roomId).emit('draw-line', { x1, y1, x2, y2 });
    });

    // Infrastructure cleanup logic during client disconnection state
    socket.on('disconnect', () => {
        const roomId = socketToRoomMap[socket.id];
        if (roomId) {
            socket.to(roomId).emit('user-disconnected', socket.id);
            delete socketToRoomMap[socket.id];
        }
        console.log(`User disconnected from session: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Signaling control node running on port ${PORT}`);
});