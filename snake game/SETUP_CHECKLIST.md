# ✅ Multiplayer Setup Checklist

## Pre-Setup
- [ ] Have Node.js installed? (or know where to get it)
- [ ] Have a text editor/VS Code?
- [ ] Have internet connection?
- [ ] Do you have at least 2 devices to test? (or 2 browser windows)

## Installation Steps

### Step 1: Install Node.js
- [ ] Download Node.js from https://nodejs.org/
- [ ] Install (accept all defaults)
- [ ] Restart computer
- [ ] Open Command Prompt and verify: `node --version`

### Step 2: Install Dependencies
- [ ] Open Command Prompt
- [ ] Navigate: `cd d:\snake game`
- [ ] Run: `npm install`
- [ ] Wait for completion (should see "added X packages")
- [ ] Check: folder `node_modules` exists

### Step 3: Start WebSocket Server
- [ ] One of these methods:
  - [ ] Double-click: `run_server.bat` (easiest)
  - [ ] OR open Command Prompt and run: `npm start`
- [ ] Verify output shows: "Server running on ws://localhost:3000"
- [ ] Keep this window open! (DO NOT CLOSE)

### Step 4: Start Web Server
- [ ] One of these methods:
  - [ ] Open `index.html` in VS Code and click "Live Server"
  - [ ] OR open Command Prompt and run: `python -m http.server 5500`
  - [ ] OR just open browser: `http://localhost:5500`

### Step 5: Test Game
- [ ] Open browser: `http://localhost:5500`
- [ ] See snake game menu ✓
- [ ] Try single player mode first
- [ ] Controls work? (arrows, WASD, or D-Pad) ✓
- [ ] Audio works? ✓
- [ ] Game over works? ✓

## Multiplayer Testing

### Basic Test (Same Computer)
- [ ] Select "Multiplayer 🎮" mode
- [ ] Click "PLAY NOW 🚀"
- [ ] See room ID and shareable link ✓
- [ ] Open second browser window: `http://localhost:5500?room=ROOM_ID`
- [ ] Both players see both snakes ✓
- [ ] Movement syncs in real-time ✓
- [ ] Scores update ✓
- [ ] Food spawns correctly ✓

### Advanced Test (Different Computers)
- [ ] Note your computer's IP: 
  - [ ] Windows: `ipconfig` (look for IPv4 Address like 192.168.x.x)
  - [ ] Mac: `ifconfig` (look for inet)
- [ ] On second computer, edit `multiplayer.js`:
  - [ ] Change `this.serverUrl = 'ws://localhost:3000';`
  - [ ] To: `this.serverUrl = 'ws://YOUR_IP:3000';`
- [ ] Both computers on same network? ✓
- [ ] Firewall allows port 3000? ✓
- [ ] Can see opponent's snake? ✓

## Troubleshooting Checklist

### Server Won't Start
- [ ] Node.js installed? (`node --version`)
- [ ] In correct directory? (`cd d:\snake game`)
- [ ] Ran `npm install`? (check `node_modules` folder)
- [ ] Port 3000 free? (close other programs)
- [ ] Try restarting computer?

### Can't Connect to Game
- [ ] Server running? (check terminal window)
- [ ] Web server running? (can open `http://localhost:5500`?)
- [ ] Check browser console (F12) for errors
- [ ] Try different browser (Chrome, Edge, Firefox)
- [ ] Clear browser cache

### Multiplayer Doesn't Work
- [ ] Both players on same network? ✓
- [ ] Both seeing waiting screen? ✓
- [ ] Room ID displayed correctly? ✓
- [ ] Link format correct? (includes `?room=ROOMID`)
- [ ] Server still running? (check terminal)
- [ ] Check browser console errors (F12)
- [ ] Try creating new room (refresh page)

### Performance Issues
- [ ] Close other applications
- [ ] Close other browser tabs
- [ ] Check internet speed (https://speedtest.net/)
- [ ] Try wired connection instead of Wi-Fi
- [ ] Check if network is congested

## Verification Tests

Run these to confirm everything works:

### ✓ Test 1: Single Player
```
1. Start game
2. Select "Single Player"
3. Play 30 seconds
4. Verify no errors in console
```

### ✓ Test 2: Multiplayer Same Computer
```
1. Start game - Select "Multiplayer"
2. Open second browser window to same room
3. Both snakes move independently
4. Movement syncs in real-time
5. Food appears for both
6. One snake dies -> both see game over
```

### ✓ Test 3: Network Test
```
1. Start game on Computer A
2. Open game on Computer B (same room)
3. Move snake on A -> B sees it move
4. Move snake on B -> A sees it move
5. Latency < 500ms (should be instant)
```

### ✓ Test 4: Disconnection Test
```
1. Start multiplayer game with 2 players
2. Close browser on one computer
3. Other player sees: "Opponent Disconnected"
4. Game ends gracefully
5. Can start new game
```

## Performance Benchmarks

If working correctly, you should see:

| Metric | Expected | Status |
|--------|----------|--------|
| Server Start Time | < 1 second | ☐ Pass |
| Connection Time | < 2 seconds | ☐ Pass |
| Frame Rate | 60 FPS | ☐ Pass |
| Sync Latency | < 100ms | ☐ Pass |
| Network Usage | ~2 KB/sec | ☐ Pass |
| CPU Usage | < 5% | ☐ Pass |
| Memory Usage | < 100 MB | ☐ Pass |

## Documentation Checklist

- [ ] Read QUICK_START.txt
- [ ] Read README_MULTIPLAYER.md
- [ ] Know where run_server.bat is
- [ ] Understand how to share links
- [ ] Know what to do if server crashes
- [ ] Reviewed troubleshooting section

## Deployment Readiness

When ready to go beyond local testing:

- [ ] Understand architecture (see README_MULTIPLAYER.md)
- [ ] Know how to use ngrok for temporary internet play
- [ ] Explored Firebase alternative (MULTIPLAYER_ALTERNATIVES.md)
- [ ] Understand WebSocket basics
- [ ] Have plan for production deployment

## Final Verification

Run this final test before considering it "done":

```
PLAYER 1 COMPUTER:
├─ Terminal 1: npm start (server running)
├─ Terminal 2: python -m http.server 5500 (web server)
└─ Browser: http://localhost:5500 ✓

PLAYER 2 COMPUTER:
├─ Open browser: http://PLAYER1_IP:5500?room=ROOMID
└─ Both see snakes moving ✓

RESULT: ✅ MULTIPLAYER WORKING!
```

---

## Quick Fixes Reference

| Error | Quick Fix |
|-------|-----------|
| "port 3000 in use" | `netstat -ano` \| find "3000" then kill process |
| "npm: command not found" | Restart computer after Node.js install |
| "cannot find multiplayer.js" | Make sure it's in `d:\snake game` folder |
| "WebSocket connection refused" | Check firewall, make sure server is running |
| "opponent not moving" | Restart game, check network connection |

---

## Support Resources

If stuck, check these in order:

1. **QUICK_START.txt** - Fast overview
2. **README_MULTIPLAYER.md** - Detailed guide
3. **Browser Console** - F12, look for errors
4. **Server Terminal** - Check for connection logs
5. **MULTIPLAYER_ALTERNATIVES.md** - Try different method
6. **Main code comments** - Read multiplayer.js and server.js

---

## You're Ready When...

- [ ] ✅ Server starts without errors
- [ ] ✅ Game opens in browser
- [ ] ✅ Single player works
- [ ] ✅ Multiplayer room creates successfully
- [ ] ✅ Can join room with second browser
- [ ] ✅ Both snakes visible and moving
- [ ] ✅ Movement syncs smoothly
- [ ] ✅ Food appears for both players
- [ ] ✅ Game ends correctly
- [ ] ✅ Can start new game without issues

🎉 **Congratulations! Your multiplayer snake game is ready!** 🐍

---

**Last Updated:** 2024
**Version:** 1.0.0
