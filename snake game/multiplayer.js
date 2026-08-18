/**
 * Multiplayer Snake - Real-time Synchronization Module
 * Handles WebSocket communication, room management, and multiplayer game state
 */

class MultiplayerManager {
    constructor(gameInstance) {
        this.game = gameInstance;
        this.ws = null;
        this.playerId = null;
        this.roomId = null;
        this.isHost = false;
        this.otherPlayer = null;
        this.gameState = {};
        this.serverUrl = 'ws://localhost:3001';
        
        // Try to get URL parameters
        const params = new URLSearchParams(window.location.search);
        this.roomId = params.get('room') || this.generateRoomId();
    }

    /**
     * Initialize WebSocket connection and multiplayer mode
     */
    connect() {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(this.serverUrl);
                
                this.ws.onopen = () => {
                    console.log('Connected to multiplayer server');
                    this.playerId = this.generatePlayerId();
                    this.isHost = !new URLSearchParams(window.location.search).has('room');
                    
                    // Send join message
                    this.send({
                        type: 'join',
                        playerId: this.playerId,
                        roomId: this.roomId,
                        isHost: this.isHost
                    });
                    
                    resolve(true);
                };
                
                this.ws.onmessage = (event) => {
                    this.handleMessage(JSON.parse(event.data));
                };
                
                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    reject(error);
                };
                
                this.ws.onclose = () => {
                    console.log('Disconnected from multiplayer server');
                    this.attemptReconnect();
                };
                
            } catch (error) {
                console.error('Failed to connect:', error);
                reject(error);
            }
        });
    }

    /**
     * Handle incoming WebSocket messages
     */
    handleMessage(message) {
        switch (message.type) {
            case 'room-joined':
                this.handleRoomJoined(message);
                break;
            case 'player-joined':
                this.handlePlayerJoined(message);
                break;
            case 'game-state':
                this.handleGameState(message);
                break;
            case 'player-disconnected':
                this.handlePlayerDisconnected(message);
                break;
            case 'game-over':
                this.handleGameOver(message);
                break;
        }
    }

    /**
     * Handle room joined confirmation
     */
    handleRoomJoined(message) {
        console.log('Joined room:', this.roomId);
        
        // Update UI to show room ID
        const roomDisplay = document.getElementById('room-display');
        if (roomDisplay) {
            // Fetch server config to get the real IP for sharing
            fetch('http://localhost:3001/api/config')
                .then(response => response.json())
                .then(config => {
                    const shareUrl = `http://${config.localIP}:${config.port}/index.html?room=${this.roomId}`;
                    
                    roomDisplay.innerHTML = `
                        <div style="text-align: center; color: var(--neon-cyan); font-family: var(--font-heading); font-size: 14px;">
                            <div>Room: <strong>${this.roomId}</strong></div>
                            <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
                                Share this link: <input type="text" value="${shareUrl}" readonly style="width: 300px; padding: 4px; background: rgba(0,255,136,0.1); border: 1px solid var(--neon-green); color: var(--neon-green); font-size: 11px; cursor: pointer;" onclick="this.select();" title="Click to copy">
                            </div>
                        </div>
                    `;
                    console.log('Room created with shareable link:', shareUrl);
                })
                .catch(error => {
                    // Fallback if API request fails
                    console.error('Failed to fetch server config:', error);
                    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${this.roomId}`;
                    roomDisplay.innerHTML = `
                        <div style="text-align: center; color: var(--neon-cyan); font-family: var(--font-heading); font-size: 14px;">
                            <div>Room: <strong>${this.roomId}</strong></div>
                            <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
                                Share this link: <input type="text" value="${shareUrl}" readonly style="width: 300px; padding: 4px; background: rgba(0,255,136,0.1); border: 1px solid var(--neon-green); color: var(--neon-green); font-size: 11px; cursor: pointer;" onclick="this.select();" title="Click to copy">
                            </div>
                        </div>
                    `;
                    console.log('Fallback link:', shareUrl);
                });
        }
        
        // If not host, we need to wait for host to start game
        if (!this.isHost) {
            this.showWaitingScreen();
        }
    }

    /**
     * Handle other player joining
     */
    handlePlayerJoined(message) {
        console.log('Other player joined:', message.playerId);
        this.otherPlayer = {
            playerId: message.playerId,
            snake: null,
            score: 0
        };
        
        // Hide waiting screen if shown
        const waitingScreen = document.getElementById('waiting-screen');
        if (waitingScreen) {
            waitingScreen.style.display = 'none';
        }
        
        // Update UI to indicate both players are ready
        const readyDisplay = document.getElementById('player-ready-display');
        if (readyDisplay) {
            readyDisplay.style.display = 'block';
        }
    }

    /**
     * Handle incoming game state from other player
     */
    handleGameState(message) {
        this.otherPlayer.snake = message.snakeBody;
        this.otherPlayer.score = message.score;
        this.otherPlayer.direction = message.direction;
    }

    /**
     * Send local game state to other player
     */
    sendGameState() {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.otherPlayer) {
            return;
        }
        
        this.send({
            type: 'game-state',
            roomId: this.roomId,
            playerId: this.playerId,
            snakeBody: this.game.snake.body,
            score: this.game.score,
            direction: this.game.snake.dir
        });
    }

    /**
     * Handle player disconnected
     */
    handlePlayerDisconnected(message) {
        console.log('Other player disconnected');
        this.otherPlayer = null;
        
        const messageEl = document.createElement('div');
        messageEl.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(13, 13, 27, 0.95);
            border: 2px solid var(--neon-pink);
            color: var(--neon-pink);
            padding: 24px;
            border-radius: 12px;
            text-align: center;
            z-index: 1000;
            font-family: var(--font-heading);
        `;
        messageEl.innerHTML = '<div style="font-size: 18px; margin-bottom: 8px;">🔌 Opponent Disconnected</div><div style="font-size: 12px; color: var(--text-muted);">The game will end in 5 seconds...</div>';
        document.body.appendChild(messageEl);
        
        setTimeout(() => {
            this.game.endGame();
            messageEl.remove();
        }, 5000);
    }

    /**
     * Handle game over event
     */
    handleGameOver(message) {
        console.log('Multiplayer game over');
        this.game.multiplayer.multiplayerGameOver = true;
    }

    /**
     * Show waiting for opponent screen
     */
    showWaitingScreen() {
        const waitingScreen = document.createElement('div');
        waitingScreen.id = 'waiting-screen';
        waitingScreen.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(13, 13, 27, 0.95);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 999;
        `;
        waitingScreen.innerHTML = `
            <div style="text-align: center;">
                <div style="color: var(--neon-cyan); font-family: var(--font-heading); font-size: 24px; margin-bottom: 16px;">
                    Waiting for opponent...
                </div>
                <div style="color: var(--text-muted); font-size: 14px; margin-bottom: 24px;">
                    Share the link with your friend to join
                </div>
                <div style="animation: pulse 1.5s infinite;">
                    <div style="color: var(--neon-green); font-size: 32px;">🐍</div>
                </div>
            </div>
        `;
        document.body.appendChild(waitingScreen);
    }

    /**
     * Send message to server
     */
    send(data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        }
    }

    /**
     * Generate unique room ID
     */
    generateRoomId() {
        return 'ROOM_' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    /**
     * Generate unique player ID
     */
    generatePlayerId() {
        return 'PLAYER_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Get shareable link
     */
    getShareableLink() {
        return `${window.location.origin}${window.location.pathname}?room=${this.roomId}`;
    }

    /**
     * Copy link to clipboard
     */
    copyLinkToClipboard() {
        const link = this.getShareableLink();
        navigator.clipboard.writeText(link).then(() => {
            alert('Link copied to clipboard!');
        }).catch(err => {
            console.error('Failed to copy:', err);
        });
    }

    /**
     * Draw other player's snake
     */
    drawOtherSnake(ctx, cellSize) {
        if (!this.otherPlayer || !this.otherPlayer.snake) {
            return;
        }

        const snake = this.otherPlayer.snake;
        
        // Draw other player's snake in different color
        for (let i = snake.length - 1; i >= 0; i--) {
            const segment = snake[i];
            const px = segment.x * cellSize;
            const py = segment.y * cellSize;
            const isHead = i === 0;

            ctx.save();
            if (isHead) {
                // Head styling - different color for other player
                ctx.fillStyle = '#ff00ff';
                ctx.shadowColor = '#ff00ff';
                ctx.shadowBlur = 15;
                ctx.beginPath();
                ctx.roundRect(px + 1, py + 1, cellSize - 2, cellSize - 2, 6);
                ctx.fill();

                // Draw eyes (different expression)
                ctx.fillStyle = '#0a0c16';
                const eyeOffset = cellSize / 4;
                const eyeSize = 3.5;
                ctx.beginPath(); 
                ctx.arc(px + eyeOffset, py + eyeOffset, eyeSize, 0, Math.PI * 2); 
                ctx.fill();
                ctx.beginPath(); 
                ctx.arc(px + cellSize - eyeOffset, py + eyeOffset, eyeSize, 0, Math.PI * 2); 
                ctx.fill();

            } else {
                // Body segments - magenta color
                const ratio = 1 - (i / snake.length) * 0.6;
                ctx.fillStyle = `rgba(255, 0, 255, ${ratio})`;
                ctx.shadowColor = '#ff00ff';
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.roundRect(px + 2, py + 2, cellSize - 4, cellSize - 4, 4);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    /**
     * Attempt to reconnect to server
     */
    attemptReconnect() {
        console.log('Attempting to reconnect...');
        setTimeout(() => {
            this.connect().catch(err => {
                console.error('Reconnection failed:', err);
            });
        }, 3000);
    }

    /**
     * Cleanup and disconnect
     */
    disconnect() {
        if (this.ws) {
            this.ws.close();
        }
    }
}

// Export for use in main game file
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MultiplayerManager;
}
