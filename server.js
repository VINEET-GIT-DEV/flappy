const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const QRCode = require('qrcode');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// Store room state
const rooms = new Map(); // roomId -> { hostSocketId, controllerSocketId, createdAt }

function generateRoomCode() {
    return Math.random().toString(36).substring(2, 6).toUpperCase();
}

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Host creates a room
    socket.on('create_room', async () => {
        let roomCode = generateRoomCode();
        while (rooms.has(roomCode)) {
            roomCode = generateRoomCode();
        }

        rooms.set(roomCode, {
            hostSocketId: socket.id,
            controllerSocketId: null,
            createdAt: Date.now()
        });

        socket.join(roomCode);
        socket.emit('room_created', roomCode);

        // Generate QR Code data URL
        // In a real deployed scenario, this URL needs to be the actual public URL.
        // For local dev, we might guess or let the client build it if it knows the host.
        // We will send just the code, and let the client ask for the QR or generating it client side
        // is actually easier for IP handling if we want to support local network simply.
        // BUT, server knows its interface IP maybe? stick to client generation or server helper.
        // Let's implement a helper to get local IP for convenience, but rely on client for main logic.
    });

    // Controller joins a room
    socket.on('join_room', (roomCode) => {
        roomCode = roomCode.toUpperCase();
        const room = rooms.get(roomCode);

        if (!room) {
            socket.emit('error_message', 'Invalid room code');
            return;
        }

        if (room.controllerSocketId) {
            socket.emit('error_message', 'Room already full');
            return;
        }

        room.controllerSocketId = socket.id;
        socket.join(roomCode);
        socket.emit('joined_room', roomCode);
        
        // Notify host
        io.to(room.hostSocketId).emit('controller_connected');
    });

    // Handle Input (Controller -> Host)
    // Using binary for optimization if client sends buffer, but socket.io handles objects well.
    // Client will send { type: 'flap', ts: number }
    socket.on('input_event', (data) => {
        // Find room of this socket
        // A bit inefficient to search, but for prototype fine. Better: store roomCode on socket object
        const roomCode = Array.from(socket.rooms).find(r => r !== socket.id);
        if (roomCode && rooms.has(roomCode)) {
            const room = rooms.get(roomCode);
            // Verify it's the controller sending
            if (socket.id === room.controllerSocketId) {
                 io.to(room.hostSocketId).emit('input_event', data);
            }
        }
    });

    // Handle Ping (latency check)
    socket.on('ping', (callback) => {
        if(typeof callback === 'function') callback();
    });

    socket.on('disconnect', () => {
        // Cleanup
        // If host disconnects, destroy room
        // If controller disconnects, notify host
        
        let roomCodeToDelete = null;

        for (const [code, room] of rooms.entries()) {
            if (room.hostSocketId === socket.id) {
                io.to(code).emit('host_disconnected'); // Notify controller
                roomCodeToDelete = code;
                break;
            } else if (room.controllerSocketId === socket.id) {
                io.to(room.hostSocketId).emit('controller_disconnected');
                room.controllerSocketId = null;
                break;
            }
        }

        if (roomCodeToDelete) {
            rooms.delete(roomCodeToDelete);
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
