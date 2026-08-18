/**
 * Cyber Snake Multiplayer Server
 * WebSocket-based real-time game synchronization
 * 
 * Setup: npm install ws
 * Run: node server.js
 */

const WebSocket = require('ws');
const http = require('http');
const url = require('url');
const os = require('os');

const PORT = 3001;

// Get local IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal and non-IPv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

// Create HTTP server for WebSocket with request handler
const server = http.createServer((req, res) => {
    // Add CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Handle API requests
    if (req.url === '/api/config' && req.method === 'GET') {
        const config = {
            localIP: getLocalIP(),
            port: 5500,
            wsPort: PORT
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(config));
        console.log('[API] /api/config request - returning:', config);
        return;
    }
});

const wss = new WebSocket.Server({ server });

// Store active rooms and players
const rooms = new Map();

class GameRoom {
    constructor(roomId) {
        this.roomId = roomId;
        this.players = new Map();
        this.gameState = {};
        this.createdAt = Date.now();
    }

    addPlayer(playerId, ws, isHost) {
        this.players.set(playerId, {
            ws: ws,
            isHost: isHost,
            snakeBody: [],
            score: 0,
            direction: { x: 0, y: -1 },
            lastUpdate: Date.now()
        });
        
        console.log(`[${this.roomId}] Player ${playerId} joined (Total: ${this.players.size})`);
        
        return this.players.size === 2; // Return true if room is full
    }

    removePlayer(playerId) {
        this.players.delete(playerId);
        console.log(`[${this.roomId}] Player ${playerId} left (Total: ${this.players.size})`);
        return this.players.size === 0; // Return true if room is empty
    }

    getOtherPlayer(playerId) {
        for (let [id, player] of this.players) {
            if (id !== playerId) return { playerId: id, ...player };
        }
        return null;
    }

    broadcast(message, excludePlayerId = null) {
        for (let [playerId, player] of this.players) {
            if (excludePlayerId && playerId === excludePlayerId) continue;
            if (player.ws.readyState === WebSocket.OPEN) {
                player.ws.send(JSON.stringify(message));
            }
        }
    }

    broadcastToAll(message) {
        for (let [playerId, player] of this.players) {
            if (player.ws.readyState === WebSocket.OPEN) {
                player.ws.send(JSON.stringify(message));
            }
        }
    }
}

/**
 * Handle new WebSocket connections
 */
wss.on('connection', (ws) => {
    console.log('New connection established');
    
    let currentRoom = null;
    let currentPlayerId = null;

    /**
     * Handle incoming messages from clients
     */
    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);

            switch (message.type) {
                case 'join':
                    handlePlayerJoin(message, ws);
                    break;
                case 'game-state':
                    handleGameState(message);
                    break;
                case 'game-over':
                    handleGameOver(message);
                    break;
                default:
                    console.warn('Unknown message type:', message.type);
            }
        } catch (error) {
            console.error('Error processing message:', error);
        }
    });

    /**
     * Handle client disconnect
     */
    ws.on('close', () => {
        if (currentRoom && currentPlayerId) {
            const roomEmpty = currentRoom.removePlayer(currentPlayerId);
            
            // Notify other player of disconnection
            currentRoom.broadcast({
                type: 'player-disconnected',
                playerId: currentPlayerId
            }, currentPlayerId);

            // Clean up empty rooms
            if (roomEmpty) {
                rooms.delete(currentRoom.roomId);
                console.log(`Room ${currentRoom.roomId} cleaned up (empty)`);
            }
        }
        console.log('Connection closed');
    });

    /**
     * Handle player joining a room
     */
    function handlePlayerJoin(message, ws) {
        const { roomId, playerId, isHost } = message;

        // Create room if it doesn't exist
        if (!rooms.has(roomId)) {
            rooms.set(roomId, new GameRoom(roomId));
        }

        currentRoom = rooms.get(roomId);
        currentPlayerId = playerId;

        // Add player to room
        const roomFull = currentRoom.addPlayer(playerId, ws, isHost);

        // Send confirmation to joining player
        ws.send(JSON.stringify({
            type: 'room-joined',
            roomId: roomId,
            playerId: playerId,
            playerCount: currentRoom.players.size
        }));

        // Notify other players in the room
        if (currentRoom.players.size > 1) {
            const otherPlayer = currentRoom.getOtherPlayer(playerId);
            
            // Notify both players that someone joined
            currentRoom.broadcast({
                type: 'player-joined',
                roomId: roomId,
                playerId: playerId,
                playerCount: currentRoom.players.size
            }, playerId);

            // Send confirmation to original player
            ws.send(JSON.stringify({
                type: 'player-joined',
                roomId: roomId,
                playerId: otherPlayer.playerId,
                playerCount: currentRoom.players.size
            }));
        }

        console.log(`[${roomId}] Total players in room: ${currentRoom.players.size}`);
    }

    /**
     * Handle game state updates
     */
    function handleGameState(message) {
        if (!currentRoom) return;

        const { playerId, snakeBody, score, direction } = message;
        
        // Update player's game state
        if (currentRoom.players.has(playerId)) {
            const player = currentRoom.players.get(playerId);
            player.snakeBody = snakeBody;
            player.score = score;
            player.direction = direction;
            player.lastUpdate = Date.now();
        }

        // Broadcast to other players
        currentRoom.broadcast({
            type: 'game-state',
            playerId: playerId,
            snakeBody: snakeBody,
            score: score,
            direction: direction
        }, playerId);
    }

    /**
     * Handle game over event
     */
    function handleGameOver(message) {
        if (!currentRoom) return;

        const { playerId, score } = message;

        // Broadcast to other players
        currentRoom.broadcast({
            type: 'game-over',
            playerId: playerId,
            score: score
        }, playerId);

        console.log(`[${currentRoom.roomId}] Player ${playerId} ended game with score ${score}`);
    }
});

/**
 * Server listening
 */
server.listen(PORT, () => {
    console.log(`\n🐍 Cyber Snake Multiplayer Server`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Server running on ws://localhost:${PORT}`);
    console.log(`Open your game at: http://localhost:5500/index.html`);
    console.log(`(Use "Live Server" extension in VS Code or python -m http.server 5500)`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});

/**
 * Handle server errors
 */
server.on('error', (error) => {
    console.error('Server error:', error);
});

/**
 * Graceful shutdown
 */
process.on('SIGINT', () => {
    console.log('\n\nShutting down server...');
    wss.clients.forEach(client => {
        client.close();
    });
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

console.log('Snake Server starting...');
