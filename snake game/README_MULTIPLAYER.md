# 🐍 Cyber Snake Multiplayer Setup Guide

## Features Added

✅ **Multiplayer Mode** - Play with a friend in real-time
✅ **Link Sharing** - Share a unique room link to invite friends
✅ **Real-time Synchronization** - Both snakes visible on the same board
✅ **WebSocket Server** - Node.js-based communication backend
✅ **Separate Player Colors** - Player 1 (green), Player 2 (magenta)

---

## 🚀 Quick Start

### 1. Install Node.js (if not already installed)
- Download from: https://nodejs.org/
- Install the LTS version
- Verify installation: Open terminal and run `node --version`

### 2. Install Dependencies

Open a terminal in the snake game folder and run:

```bash
npm install
```

This will install the `ws` (WebSocket) package needed for the server.

### 3. Start the Multiplayer Server

In the same terminal, run:

```bash
npm start
```

Or:

```bash
node server.js
```

You should see:
```
🐍 Cyber Snake Multiplayer Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Server running on ws://localhost:3000
Open your game at: http://localhost:5500/index.html
```

### 4. Start a Local Web Server

**Option A: Using VS Code Live Server (Recommended)**
- Install "Live Server" extension in VS Code
- Right-click on `index.html` → "Open with Live Server"
- This automatically opens at `http://localhost:5500`

**Option B: Using Python**
```bash
# Python 3
python -m http.server 5500

# Or Python 2
python -m SimpleHTTPServer 5500
```

**Option C: Using Node.js http-server**
```bash
npm install -g http-server
http-server -p 5500
```

### 5. Play Multiplayer!

1. Open `http://localhost:5500` in your browser
2. Select **"Multiplayer 🎮"** mode
3. Click **"PLAY NOW 🚀"**
4. The game generates a unique room code and waiting screen
5. **Share the link** with your friend
6. When they join, both snakes appear on the same board
7. Play together! 🎮

---

## 📋 How It Works

### Single Player (Original)
- Classic local game
- No server needed
- Play alone against AI

### Multiplayer Mode

**Player 1 (Host)**
1. Selects "Multiplayer" mode
2. Clicks "PLAY NOW"
3. Server creates a room and generates a shareable link
4. Waits for Player 2 to join

**Player 2 (Guest)**
1. Receives the link from Player 1
2. Opens the link in browser
3. Selects same game settings
4. Clicks "PLAY NOW"
5. Server matches them to Player 1's room
6. Game starts with both snakes visible

**During Game**
- Both players' snakes sync in real-time
- Shared food items
- Independent collision detection
- Any player going out-of-bounds ends the game for both

---

## 🔧 Technical Details

### File Structure
```
d:\snake game\
├── index.html           # Main game UI
├── game.js              # Game engine (includes multiplayer integration)
├── multiplayer.js       # WebSocket client manager
├── server.js            # WebSocket server (Node.js)
├── style.css            # Game styling
├── package.json         # Node.js dependencies
└── README_MULTIPLAYER.md # This file
```

### Architecture

**Frontend (Browser)**
- `MultiplayerManager` class handles WebSocket connections
- Sends local snake state to server
- Receives opponent's snake state
- Draws both snakes on canvas

**Backend (Node.js)**
- `GameRoom` manages each multiplayer session
- Broadcasts game states between players
- Handles disconnections gracefully
- Cleans up empty rooms

### Message Types
```javascript
// Join Room
{ type: 'join', roomId, playerId, isHost }

// Room Joined Confirmation
{ type: 'room-joined', roomId, playerId, playerCount }

// Other Player Joined
{ type: 'player-joined', roomId, playerId, playerCount }

// Continuous Game State
{ type: 'game-state', snakeBody, score, direction }

// Disconnection Notice
{ type: 'player-disconnected', playerId }

// Game Over
{ type: 'game-over', playerId, score }
```

---

## 🎮 Game Controls

### Keyboard
- **Arrow Keys** or **WASD** - Move snake
- **P** - Pause/Resume
- **Mouse/Touch** - D-Pad buttons

### Multiplayer Notes
- Both players use independent controls
- Snakes don't interact with each other (no collision damage)
- Game ends if either player hits a wall (Classic/Obstacles mode)
- Shared food items
- Scores tracked independently

---

## ⚡ Troubleshooting

### "Failed to connect to multiplayer server"
**Solution:**
1. Make sure Node.js is installed: `node --version`
2. Make sure server is running: `npm start`
3. Check console for errors
4. Make sure port 3000 is not blocked

### Server shows "port 3000 already in use"
**Solution:**
1. Another process is using port 3000
2. Close any other Node.js processes
3. Or restart your computer

### WebSocket connection timeout
**Solution:**
1. Check firewall settings
2. Make sure both machines are on same network (if using different devices)
3. Clear browser cache
4. Try a different browser

### Opponent snake doesn't move
**Solution:**
1. Check network connection
2. Refresh page and start new game
3. Make sure opponent's game is actually running
4. Check browser console for errors (F12)

### Room link doesn't work
**Solution:**
1. Make sure server is still running
2. Link expires if room creator leaves
3. Create a new game and get a new link

---

## 🌐 Playing Over Internet (Advanced)

To play with friends outside your local network:

### Option 1: Using ngrok (Easiest)
1. Install ngrok: https://ngrok.com/download
2. Run: `ngrok tcp 3000`
3. Note the URL (e.g., `tcp://1.tcp.ngrok.io:12345`)
4. In `multiplayer.js`, change:
   ```javascript
   this.serverUrl = 'ws://localhost:3000';
   ```
   to:
   ```javascript
   this.serverUrl = 'ws://1.tcp.ngrok.io:12345';
   ```

### Option 2: Deploy to Cloud
- Deploy server to: Heroku, Railway, Render, or AWS
- Update `serverUrl` to point to your deployed server
- Ensure WebSocket is enabled on your host

### Option 3: Dedicated Server
- Set up a Linux server with public IP
- Update `serverUrl` to point to your server
- Add SSL (wss://) for security

---

## 📝 Customization

### Change Room ID Format
Edit `multiplayer.js`:
```javascript
generateRoomId() {
    return 'ROOM_' + Math.random().toString(36).substr(2, 9).toUpperCase();
}
```

### Change Player Colors
Edit `multiplayer.js`, function `drawOtherSnake()`:
```javascript
ctx.fillStyle = '#ff00ff';  // Change magenta to your color
```

### Change Server Port
Edit `server.js`:
```javascript
const PORT = 3000;  // Change to desired port
```
And `multiplayer.js`:
```javascript
this.serverUrl = 'ws://localhost:3000';  // Update URL
```

---

## 🎯 Future Enhancements

Potential features to add:
- [ ] Spectator mode (watch other games)
- [ ] Leaderboard system
- [ ] Teams/4-player mode
- [ ] Custom game rules
- [ ] Chat between players
- [ ] Replay system
- [ ] Tournament mode
- [ ] Mobile app version

---

## 📞 Support

If you encounter issues:
1. Check this guide's troubleshooting section
2. Open browser console (F12) and check for errors
3. Check server terminal for connection logs
4. Ensure Node.js and npm are updated

---

## ✨ Credits

Built with:
- Web Audio API (sound effects)
- Canvas API (graphics)
- WebSocket (real-time sync)
- Node.js (server)

Enjoy playing! 🐍🎮

---

**Version:** 1.0.0
**Last Updated:** 2024
