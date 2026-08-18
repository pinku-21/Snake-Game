/**
 * Cyber Snake - Modern HTML5 Canvas Game Engine
 * Features: Web Audio API sound synthesizer, particle systems, multi-mode gameplay,
 * smooth interpolation, power-ups, and local storage high scores.
 */

// --- 1. Sound Synthesizer (Web Audio API) ---
class SoundManager {
    constructor() {
        this.ctx = null;
        this.muted = false;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playEatSound() {
        if (this.muted || !this.ctx) return;
        this.init();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.1);
        
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    playPowerupSound() {
        if (this.muted || !this.ctx) return;
        this.init();

        const notes = [400, 600, 800, 1200];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.05);

            gain.gain.setValueAtTime(0.25, this.ctx.currentTime + idx * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + idx * 0.05 + 0.08);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(this.ctx.currentTime + idx * 0.05);
            osc.stop(this.ctx.currentTime + idx * 0.05 + 0.08);
        });
    }

    playGameOverSound() {
        if (this.muted || !this.ctx) return;
        this.init();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(60, this.ctx.currentTime + 0.4);

        gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
    }

    playClickSound() {
        if (this.muted || !this.ctx) return;
        this.init();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(500, this.ctx.currentTime);
        
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.04);
    }
}

// --- 2. Visual Particle System ---
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.radius = Math.random() * 4 + 2;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = (Math.random() - 0.5) * 6;
        this.alpha = 1;
        this.decay = Math.random() * 0.04 + 0.02;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    burst(x, y, color, count = 16) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }
}

// --- 3. Snake Entity (Array & Loops Demonstration) ---
class Snake {
    constructor(gridCols, gridRows) {
        this.gridCols = gridCols;
        this.gridRows = gridRows;
        this.reset();
    }

    reset() {
        const startX = Math.floor(this.gridCols / 2);
        const startY = Math.floor(this.gridRows / 2);
        
        // Array of Snake Segment Objects {x, y}
        this.body = [
            { x: startX, y: startY },
            { x: startX, y: startY + 1 },
            { x: startX, y: startY + 2 }
        ];
        
        this.dir = { x: 0, y: -1 }; // Start moving UP
        this.nextDir = { x: 0, y: -1 };
        this.growPending = 0;
    }

    setDirection(dirX, dirY) {
        // Prevent 180 degree instant self-reversal
        if (this.dir.x + dirX !== 0 || this.dir.y + dirY !== 0) {
            this.nextDir = { x: dirX, y: dirY };
        }
    }

    move(mode) {
        this.dir = { ...this.nextDir };
        const head = { x: this.body[0].x + this.dir.x, y: this.body[0].y + this.dir.y };

        // Handle Wrap Around for No Walls Mode
        if (mode === 'nowalls') {
            if (head.x < 0) head.x = this.gridCols - 1;
            if (head.x >= this.gridCols) head.x = 0;
            if (head.y < 0) head.y = this.gridRows - 1;
            if (head.y >= this.gridRows) head.y = 0;
        }

        // Add new head to body array
        this.body.unshift(head);

        if (this.growPending > 0) {
            this.growPending--;
        } else {
            // Remove tail segment if not growing
            this.body.pop();
        }
    }

    checkWallCollision() {
        const head = this.body[0];
        return head.x < 0 || head.x >= this.gridCols || head.y < 0 || head.y >= this.gridRows;
    }

    checkSelfCollision() {
        const head = this.body[0];
        // Loop over tail segments (starting from index 1)
        for (let i = 1; i < this.body.length; i++) {
            if (this.body[i].x === head.x && this.body[i].y === head.y) {
                return true;
            }
        }
        return false;
    }

    draw(ctx, cellSize) {
        // Draw Tail to Head with neon gradient glow
        for (let i = this.body.length - 1; i >= 0; i--) {
            const segment = this.body[i];
            const px = segment.x * cellSize;
            const py = segment.y * cellSize;
            const isHead = i === 0;

            ctx.save();
            if (isHead) {
                // Head styling
                ctx.fillStyle = '#00ff88';
                ctx.shadowColor = '#00ff88';
                ctx.shadowBlur = 15;
                ctx.beginPath();
                ctx.roundRect(px + 1, py + 1, cellSize - 2, cellSize - 2, 6);
                ctx.fill();

                // Draw Eyes
                ctx.fillStyle = '#0a0c16';
                const eyeOffset = cellSize / 4;
                const eyeSize = 3.5;
                if (this.dir.x === 1) { // Right
                    ctx.beginPath(); ctx.arc(px + cellSize - eyeOffset, py + eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(px + cellSize - eyeOffset, py + cellSize - eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
                } else if (this.dir.x === -1) { // Left
                    ctx.beginPath(); ctx.arc(px + eyeOffset, py + eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(px + eyeOffset, py + cellSize - eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
                } else if (this.dir.y === -1) { // Up
                    ctx.beginPath(); ctx.arc(px + eyeOffset, py + eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(px + cellSize - eyeOffset, py + eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
                } else { // Down
                    ctx.beginPath(); ctx.arc(px + eyeOffset, py + cellSize - eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(px + cellSize - eyeOffset, py + cellSize - eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
                }

            } else {
                // Body Segment styling with color fade along tail
                const ratio = 1 - (i / this.body.length) * 0.6;
                ctx.fillStyle = `rgba(0, 229, 255, ${ratio})`;
                ctx.shadowColor = '#00e5ff';
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.roundRect(px + 2, py + 2, cellSize - 4, cellSize - 4, 4);
                ctx.fill();
            }
            ctx.restore();
        }
    }
}

// --- 4. Food & Power-Up Items Manager ---
class FoodManager {
    constructor(gridCols, gridRows) {
        this.gridCols = gridCols;
        this.gridRows = gridRows;
        this.activeFood = null;
        this.obstacles = [];
    }

    spawn(snakeBody, mode) {
        const types = [
            { type: 'apple', color: '#ff0055', icon: '🍎', points: 10, grow: 1, duration: null },
            { type: 'gold', color: '#ffc800', icon: '⭐', points: 30, grow: 2, duration: null },
            { type: 'speed', color: '#00e5ff', icon: '⚡', points: 15, grow: 1, duration: 6000 },
            { type: 'freeze', color: '#9d00ff', icon: '🧊', points: 15, grow: 1, duration: 6000 }
        ];

        // Weighted random selection: 65% normal apple, 15% gold, 10% speed, 10% freeze
        const rand = Math.random();
        let selectedType = types[0];
        if (rand > 0.85) selectedType = types[3];
        else if (rand > 0.75) selectedType = types[2];
        else if (rand > 0.60) selectedType = types[1];

        let valid = false;
        let foodX = 0, foodY = 0;

        while (!valid) {
            foodX = Math.floor(Math.random() * this.gridCols);
            foodY = Math.floor(Math.random() * this.gridRows);

            valid = true;
            // Check snake collision
            for (let seg of snakeBody) {
                if (seg.x === foodX && seg.y === foodY) {
                    valid = false;
                    break;
                }
            }
            // Check obstacle collision
            for (let obs of this.obstacles) {
                if (obs.x === foodX && obs.y === foodY) {
                    valid = false;
                    break;
                }
            }
        }

        this.activeFood = { x: foodX, y: foodY, ...selectedType };

        // Spawn obstacles if in Survival Mode
        if (mode === 'survival' && Math.random() < 0.35 && this.obstacles.length < 10) {
            let obsX = Math.floor(Math.random() * this.gridCols);
            let obsY = Math.floor(Math.random() * this.gridRows);
            if ((obsX !== foodX || obsY !== foodY) && !snakeBody.some(s => s.x === obsX && s.y === obsY)) {
                this.obstacles.push({ x: obsX, y: obsY });
            }
        }
    }

    draw(ctx, cellSize) {
        // Draw Obstacles (Survival mode bombs)
        this.obstacles.forEach(obs => {
            ctx.save();
            ctx.fillStyle = '#ff0033';
            ctx.shadowColor = '#ff0033';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(obs.x * cellSize + cellSize / 2, obs.y * cellSize + cellSize / 2, cellSize / 2 - 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // Draw Active Food Item
        if (this.activeFood) {
            const px = this.activeFood.x * cellSize;
            const py = this.activeFood.y * cellSize;

            ctx.save();
            ctx.fillStyle = this.activeFood.color;
            ctx.shadowColor = this.activeFood.color;
            ctx.shadowBlur = 15;
            
            ctx.beginPath();
            ctx.arc(px + cellSize / 2, py + cellSize / 2, cellSize / 2 - 2, 0, Math.PI * 2);
            ctx.fill();

            // Draw Icon/Symbol inside
            ctx.font = `${cellSize * 0.6}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.activeFood.icon, px + cellSize / 2, py + cellSize / 2 + 1);

            ctx.restore();
        }
    }
}

// --- 5. Main Game Controller Engine ---
class CyberSnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.gridCols = 20;
        this.gridRows = 20;
        this.cellSize = this.canvas.width / this.gridCols;

        this.snake = new Snake(this.gridCols, this.gridRows);
        this.foodManager = new FoodManager(this.gridCols, this.gridRows);
        this.particleSystem = new ParticleSystem();
        this.sound = new SoundManager();

        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('cybersnake_highscore')) || 0;
        this.applesEaten = 0;
        this.multiplier = 1;

        this.gameMode = 'classic'; // classic, nowalls, survival
        this.isMultiplayer = false;
        this.multiplayer = null;
        this.baseSpeed = 80;
        this.currentSpeed = 80;
        
        this.isLoopRunning = false;
        this.isPaused = false;
        this.gameOver = false;
        this.powerupTimer = null;
        this.activePowerup = null;

        this.initUI();
        this.initInputListeners();
        this.updateHUD();
    }

    initUI() {
        document.getElementById('highscore-display').innerText = this.highScore;

        // Start Button
        document.getElementById('start-btn').addEventListener('click', () => {
            this.sound.playClickSound();
            this.hideModals();
            this.startGame();
        });

        // Replay Button
        document.getElementById('replay-btn').addEventListener('click', () => {
            this.sound.playClickSound();
            this.hideModals();
            this.startGame();
        });

        // Resume Button
        document.getElementById('resume-btn').addEventListener('click', () => {
            this.sound.playClickSound();
            this.togglePause();
        });

        // Restart from Pause Button
        document.getElementById('restart-from-pause-btn').addEventListener('click', () => {
            this.sound.playClickSound();
            this.hideModals();
            this.startGame();
        });

        // Main Menu Button
        document.getElementById('menu-btn').addEventListener('click', () => {
            this.sound.playClickSound();
            this.showModal('menu-modal');
        });

        // Sound Toggle Button
        document.getElementById('audio-toggle-btn').addEventListener('click', (e) => {
            this.sound.muted = !this.sound.muted;
            e.target.innerText = this.sound.muted ? '🔇 SOUND: OFF' : '🔊 SOUND: ON';
        });

        // Play Mode Selection (Single Player / Multiplayer)
        document.querySelectorAll('[data-play-mode]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.sound.playClickSound();
                document.querySelectorAll('[data-play-mode]').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                this.isMultiplayer = e.target.getAttribute('data-play-mode') === 'multi';
                
                // Show/hide room display based on mode
                const roomDisplay = document.getElementById('room-display');
                if (this.isMultiplayer) {
                    roomDisplay.style.display = 'block';
                } else {
                    roomDisplay.style.display = 'none';
                }
            });
        });

        // Radio Buttons (Mode & Speed)
        document.querySelectorAll('[data-mode]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.sound.playClickSound();
                document.querySelectorAll('[data-mode]').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                this.gameMode = e.target.getAttribute('data-mode');
            });
        });

        document.querySelectorAll('[data-speed]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.sound.playClickSound();
                document.querySelectorAll('[data-speed]').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                this.baseSpeed = parseInt(e.target.getAttribute('data-speed'));
                this.currentSpeed = this.baseSpeed;
            });
        });
    }

    initInputListeners() {
        // Keyboard arrow/WASD listeners
        window.addEventListener('keydown', (e) => {
            if (this.gameOver) return;

            switch (e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    this.snake.setDirection(0, -1);
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    this.snake.setDirection(0, 1);
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    this.snake.setDirection(-1, 0);
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    this.snake.setDirection(1, 0);
                    break;
                case 'p':
                case 'P':
                    this.togglePause();
                    break;
            }
        });

        // Virtual D-Pad Touch / Mouse Controls
        const dpadMap = {
            'dpad-up': [0, -1],
            'dpad-down': [0, 1],
            'dpad-left': [-1, 0],
            'dpad-right': [1, 0]
        };

        Object.entries(dpadMap).forEach(([id, dir]) => {
            document.getElementById(id).addEventListener('click', () => {
                this.sound.playClickSound();
                this.snake.setDirection(dir[0], dir[1]);
            });
        });
    }

    startGame() {
        // Initialize multiplayer if selected
        if (this.isMultiplayer) {
            if (!this.multiplayer) {
                this.multiplayer = new MultiplayerManager(this);
            }
            this.multiplayer.connect().then(() => {
                this._initializeGame();
            }).catch(err => {
                alert('Failed to connect to multiplayer server. Make sure the server is running.\n\nRun: node server.js');
                console.error('Multiplayer connection error:', err);
                this.isMultiplayer = false;
                this._initializeGame();
            });
        } else {
            this._initializeGame();
        }
    }

    _initializeGame() {
        this.snake.reset();
        this.foodManager.obstacles = [];
        this.foodManager.spawn(this.snake.body, this.gameMode);
        
        this.score = 0;
        this.applesEaten = 0;
        this.multiplier = 1;
        this.gameOver = false;
        this.isPaused = false;
        this.currentSpeed = this.baseSpeed;
        this.clearPowerup();
        
        this.updateHUD();
        document.getElementById('canvas-wrapper').classList.add('active-game');

        if (!this.isLoopRunning) {
            this.isLoopRunning = true;
            this.lastTickTime = performance.now();
            requestAnimationFrame((time) => this.gameLoop(time));
        }
    }

    togglePause() {
        if (this.gameOver) return;
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.showModal('pause-modal');
        } else {
            this.hideModals();
        }
    }

    showModal(modalId) {
        this.hideModals();
        document.getElementById(modalId).classList.add('active');
    }

    hideModals() {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
    }

    gameLoop(now) {
        if (!this.isLoopRunning) return;

        const delta = now - this.lastTickTime;

        if (!this.isPaused && !this.gameOver && delta >= this.currentSpeed) {
            this.update();
            this.lastTickTime = now;
        }

        this.render();
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update() {
        this.snake.move(this.gameMode);

        // 1. Wall Collision Check
        if (this.gameMode !== 'nowalls' && this.snake.checkWallCollision()) {
            this.triggerGameOver('You crashed into a wall!');
            return;
        }

        // 2. Self Collision Check
        if (this.snake.checkSelfCollision()) {
            this.triggerGameOver('You ran into your own tail!');
            return;
        }

        // 3. Obstacle Collision Check (Survival Mode)
        const head = this.snake.body[0];
        for (let obs of this.foodManager.obstacles) {
            if (obs.x === head.x && obs.y === head.y) {
                this.triggerGameOver('You stepped on an obstacle bomb!');
                return;
            }
        }

        // 4. Food Consumption Check
        const food = this.foodManager.activeFood;
        if (food && head.x === food.x && head.y === food.y) {
            // Apply points & growth
            this.score += food.points * this.multiplier;
            this.applesEaten++;
            this.snake.growPending += food.grow;

            // Trigger Particle Effects & Sound
            const px = food.x * this.cellSize + this.cellSize / 2;
            const py = food.y * this.cellSize + this.cellSize / 2;
            this.particleSystem.burst(px, py, food.color, 20);

            if (food.type === 'apple') {
                this.sound.playEatSound();
            } else {
                this.sound.playPowerupSound();
                this.applyPowerup(food);
            }

            // High Score update
            if (this.score > this.highScore) {
                this.highScore = this.score;
                localStorage.setItem('cybersnake_highscore', this.highScore);
            }

            this.updateHUD();
            this.foodManager.spawn(this.snake.body, this.gameMode);
        }

        this.particleSystem.update();
    }

    applyPowerup(food) {
        this.clearPowerup();
        this.activePowerup = food;

        const nameEl = document.getElementById('powerup-name');
        const iconEl = document.getElementById('powerup-icon');
        const fillEl = document.getElementById('powerup-timer-fill');

        nameEl.innerText = food.type.toUpperCase();
        iconEl.innerText = food.icon;
        fillEl.style.width = '100%';

        if (food.type === 'speed') {
            this.currentSpeed = Math.max(30, this.baseSpeed - 30);
            this.multiplier = 2;
        } else if (food.type === 'freeze') {
            this.currentSpeed = this.baseSpeed + 40;
            this.multiplier = 1;
        }

        if (food.duration) {
            const startTime = Date.now();
            this.powerupTimer = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const remaining = Math.max(0, 100 - (elapsed / food.duration) * 100);
                fillEl.style.width = `${remaining}%`;

                if (elapsed >= food.duration) {
                    this.clearPowerup();
                }
            }, 50);
        }
    }

    clearPowerup() {
        if (this.powerupTimer) clearInterval(this.powerupTimer);
        this.activePowerup = null;
        this.currentSpeed = this.baseSpeed;
        this.multiplier = 1;

        document.getElementById('powerup-name').innerText = 'None';
        document.getElementById('powerup-icon').innerText = '🍎';
        document.getElementById('powerup-timer-fill').style.width = '0%';
        this.updateHUD();
    }

    triggerGameOver(reason) {
        this.gameOver = true;
        this.sound.playGameOverSound();

        const head = this.snake.body[0];
        this.particleSystem.burst(
            head.x * this.cellSize + this.cellSize / 2,
            head.y * this.cellSize + this.cellSize / 2,
            '#ff0055',
            35
        );

        document.getElementById('gameover-reason').innerText = reason;
        document.getElementById('final-score').innerText = this.score;
        document.getElementById('final-length').innerText = this.snake.body.length;
        document.getElementById('final-apples').innerText = this.applesEaten;
        document.getElementById('canvas-wrapper').classList.remove('active-game');

        setTimeout(() => {
            this.showModal('gameover-modal');
        }, 500);
    }

    updateHUD() {
        document.getElementById('score-display').innerText = this.score;
        document.getElementById('highscore-display').innerText = this.highScore;
        document.getElementById('multiplier-display').innerText = `${this.multiplier}x`;
    }

    render() {
        // Clear Background with grid lines
        this.ctx.fillStyle = '#080a14';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Subtle Grid
        this.ctx.strokeStyle = 'rgba(0, 229, 255, 0.04)';
        this.ctx.lineWidth = 1;
        for (let x = 0; x <= this.canvas.width; x += this.cellSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y <= this.canvas.height; y += this.cellSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }

        // Draw Game Entities
        this.foodManager.draw(this.ctx, this.cellSize);
        this.snake.draw(this.ctx, this.cellSize);
        
        // Draw opponent's snake if multiplayer
        if (this.isMultiplayer && this.multiplayer) {
            this.multiplayer.drawOtherSnake(this.ctx, this.cellSize);
            
            // Send game state to opponent
            if (!this.gameOver && this.isLoopRunning) {
                this.multiplayer.sendGameState();
            }
        }
        
        this.particleSystem.draw(this.ctx);
    }

    endGame() {
        this.gameOver = true;
        if (this.isMultiplayer && this.multiplayer) {
            this.multiplayer.disconnect();
        }
        this.triggerGameOver('Game Ended');
    }
}

// Launch Game Engine when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    window.gameEngine = new CyberSnakeGame();
});
