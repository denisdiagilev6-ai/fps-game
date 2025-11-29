const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const GameServer = require('./game/GameServer');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Serve static files
app.use(express.static(path.join(__dirname, '../client')));

// Create game server
const gameServer = new GameServer(io);

// Socket connection handling
io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);
    
    socket.on('join', (data) => {
        gameServer.addPlayer(socket, data);
    });
    
    socket.on('playerInput', (input) => {
        gameServer.handleInput(socket.id, input);
    });
    
    socket.on('shoot', (data) => {
        gameServer.handleShoot(socket.id, data);
    });
    
    socket.on('reload', () => {
        gameServer.handleReload(socket.id);
    });
    
    socket.on('switchWeapon', (weaponIndex) => {
        gameServer.handleWeaponSwitch(socket.id, weaponIndex);
    });
    
    socket.on('chat', (message) => {
        gameServer.handleChat(socket.id, message);
    });
    
    socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`);
        gameServer.removePlayer(socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`FPS Server running on port ${PORT}`);
});