class Game {
    constructor() {
        // Canvas setup
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            console.error('Canvas element not found!');
            return;
        }

        this.canvas.width = 600;
        this.canvas.height = 400;
        this.ctx = this.canvas.getContext('2d');
        
        // Game objects
        this.snake = new Snake(this.canvas);
        this.food = new Food(this.canvas);
        this.powerup = new Powerup(this.canvas);
        
        // Game state
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.level = 1;
        this.gameSpeed = 100;
        this.isRunning = false;
        this.isPaused = false;
        this.soundEnabled = true;
        this.perfectLevel = true;
        this.lastRenderTime = 0;
        this.currentPowerup = null;
        
        // Initialize systems
        this.achievements = new Achievements();
        this.setupThemes();
        this.loadSounds();
        this.setupEventListeners();
        this.setupSettingsModal();
        this.setupMobileControls();
        
        // Set default theme
        this.theme = 'default';
        this.setTheme(this.theme);

        // Initial render
        this.draw();
    }

    setupThemes() {
        this.themes = {
            default: {
                backgroundColor: '#1a1a1a',
                surfaceColor: '#2a2a2a',
                primaryColor: '#4CAF50',
                secondaryColor: '#2196F3',
                textColor: '#ffffff',
                snakeColor: '#4CAF50',
                foodColor: '#ff0000'
            },
            dark: {
                backgroundColor: '#000000',
                surfaceColor: '#121212',
                primaryColor: '#BB86FC',
                secondaryColor: '#03DAC6',
                textColor: '#ffffff',
                snakeColor: '#BB86FC',
                foodColor: '#03DAC6'
            },
            neon: {
                backgroundColor: '#000000',
                surfaceColor: '#0a0a0a',
                primaryColor: '#ff00ff',
                secondaryColor: '#00ffff',
                textColor: '#ffffff',
                snakeColor: '#ff00ff',
                foodColor: '#00ffff'
            },
            retro: {
                backgroundColor: '#383838',
                surfaceColor: '#585858',
                primaryColor: '#00ff00',
                secondaryColor: '#ffff00',
                textColor: '#ffffff',
                snakeColor: '#00ff00',
                foodColor: '#ffff00'
            }
        };
    }

    loadSounds() {
        this.sounds = {
            eat: new Audio('assets/sounds/eat.mp3'),
            gameOver: new Audio('assets/sounds/gameover.mp3'),
            powerup: new Audio('assets/sounds/powerup.mp3'),
            background: new Audio('assets/sounds/background.mp3'),
            levelUp: new Audio('assets/sounds/levelup.mp3')
        };
        
        // Configure background music
        this.sounds.background.loop = true;
        this.sounds.background.volume = 0.5;
        
        // Configure sound effects volumes
        this.sounds.eat.volume = 0.7;
        this.sounds.gameOver.volume = 0.8;
        this.sounds.powerup.volume = 0.7;
        this.sounds.levelUp.volume = 0.7;
    }

    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
                this.snake.changeDirection(e.key);
            } else if (e.code === 'Space') {
                e.preventDefault();
                this.togglePause();
            }
        });

        // Button controls
        document.getElementById('startBtn').addEventListener('click', () => {
            if (!this.isRunning) {
                this.start();
            }
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });

        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.setDifficulty(e.target.value);
        });

        document.getElementById('toggleSound').addEventListener('click', () => {
            this.toggleSound();
        });

        // Game over modal restart button
        document.getElementById('restartBtn').addEventListener('click', () => {
            document.getElementById('gameOverModal').style.display = 'none';
            this.start();
        });
    }

    setupSettingsModal() {
        const modal = document.getElementById('settingsModal');
        const closeBtn = document.getElementById('closeSettings');
        const settingsBtn = document.getElementById('settingsBtn');
        const themeSelect = document.getElementById('themeSelect');
        const speedSlider = document.getElementById('speedSlider');
        const bgMusicToggle = document.getElementById('bgMusicToggle');
        const sfxToggle = document.getElementById('sfxToggle');

        settingsBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
            if (this.isRunning && !this.isPaused) {
                this.togglePause();
            }
        });

        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            if (this.isRunning && this.isPaused) {
                this.togglePause();
            }
        });

        themeSelect.addEventListener('change', (e) => {
            this.setTheme(e.target.value);
        });

        speedSlider.addEventListener('input', (e) => {
            this.setGameSpeed(e.target.value);
        });

        bgMusicToggle.addEventListener('change', (e) => {
            this.sounds.background.muted = !e.target.checked;
        });

        sfxToggle.addEventListener('change', (e) => {
            Object.keys(this.sounds).forEach(key => {
                if (key !== 'background') {
                    this.sounds[key].muted = !e.target.checked;
                }
            });
        });
    }

    setupMobileControls() {
        const buttons = document.querySelectorAll('.direction-btn');
        buttons.forEach(button => {
            button.addEventListener('click', () => {
                const direction = button.getAttribute('data-direction');
                this.snake.changeDirection(direction);
            });
        });
    }

    start() {
        this.reset();
        this.isRunning = true;
        this.isPaused = false;
        
        // Update button text
        document.getElementById('startBtn').innerHTML = '<i class="fas fa-redo"></i> Restart';
        
        if (this.soundEnabled) {
            this.sounds.background.play().catch(() => {
                console.log('Background music autoplay failed');
            });
        }

        this.gameLoop();
    }

    reset() {
        this.snake.reset();
        this.food.reposition(this.snake);
        this.score = 0;
        this.level = 1;
        this.perfectLevel = true;
        this.currentPowerup = null;
        this.updateScore();
        this.updateLevel();
        document.getElementById('powerupStatus').textContent = '';
    }

    gameLoop(currentTime) {
        if (!this.isRunning || this.isPaused) return;

        window.requestAnimationFrame((time) => this.gameLoop(time));

        const secondsSinceLastRender = (currentTime - this.lastRenderTime) / 1000;
        if (secondsSinceLastRender < 1 / (1000 / this.gameSpeed)) return;

        this.lastRenderTime = currentTime;
        this.update();
        this.draw();
    }

    update() {
        this.snake.update();

        // Check wall collision
        if (this.snake.checkWallCollision()) {
            this.perfectLevel = false;
        }

        // Check food collision
        if (this.food.checkCollision(this.snake)) {
            if (this.soundEnabled) this.sounds.eat.play();
            
            let points = this.level * 10;
            if (this.currentPowerup && this.currentPowerup.type === 'points') {
                points *= 2;
            }
            this.score += points;
            
            this.updateScore();
            this.snake.grow();
            this.food.reposition(this.snake);
            this.checkLevelUp();
        }

        // Handle power-ups
        this.powerup.spawn();
        if (this.powerup.active && this.powerup.checkCollision(this.snake)) {
            if (this.soundEnabled) this.sounds.powerup.play();
            this.currentPowerup = this.powerup.collect();
            this.applyPowerup(this.currentPowerup);
        }

        // Check game over
        if (this.snake.checkCollision()) {
            this.gameOver();
            return;
        }

        // Update achievements
        this.achievements.checkAchievements({
            score: this.score,
            level: this.level,
            powerup: this.currentPowerup,
            perfectLevel: this.perfectLevel,
            snakeLength: this.snake.getLength(),
            difficulty: document.getElementById('difficulty').value
        });
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = this.themes[this.theme].backgroundColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        this.drawGrid();

        // Draw game elements
        this.snake.draw(this.themes[this.theme].snakeColor);
        this.food.draw(this.themes[this.theme].foodColor);
        if (this.powerup.active) {
            this.powerup.draw();
        }
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 0.5;

        for (let x = 0; x < this.canvas.width; x += 20) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y < this.canvas.height; y += 20) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    togglePause() {
        if (!this.isRunning) return;

        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            if (this.soundEnabled) this.sounds.background.pause();
            document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-play"></i> Resume';
        } else {
            if (this.soundEnabled) this.sounds.background.play();
            document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-pause"></i> Pause';
            this.lastRenderTime = performance.now();
            this.gameLoop();
        }
    }

    gameOver() {
        this.isRunning = false;
        if (this.soundEnabled) {
            this.sounds.background.pause();
            this.sounds.gameOver.play();
        }
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
        }

        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalHighScore').textContent = this.highScore;

        const modal = document.getElementById('gameOverModal');
        modal.style.display = 'flex';
    }

    setDifficulty(level) {
        switch(level) {
            case 'easy':
                this.gameSpeed = 100;
                break;
            case 'medium':
                this.gameSpeed = 75;
                break;
            case 'hard':
                this.gameSpeed = 50;
                break;
            case 'extreme':
                this.gameSpeed = 35;
                break;
        }
    }

    setTheme(themeName) {
        const theme = this.themes[themeName];
        document.documentElement.style.setProperty('--background-color', theme.backgroundColor);
        document.documentElement.style.setProperty('--surface-color', theme.surfaceColor);
        document.documentElement.style.setProperty('--primary-color', theme.primaryColor);
        document.documentElement.style.setProperty('--secondary-color', theme.secondaryColor);
        document.documentElement.style.setProperty('--text-color', theme.textColor);
        this.theme = themeName;
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const soundBtn = document.getElementById('toggleSound');
        soundBtn.innerHTML = this.soundEnabled ? 
            '<i class="fas fa-volume-up"></i>' : 
            '<i class="fas fa-volume-mute"></i>';
        
        if (!this.soundEnabled) {
            Object.values(this.sounds).forEach(sound => sound.pause());
        } else if (this.isRunning && !this.isPaused) {
            this.sounds.background.play();
        }
    }

    checkLevelUp() {
        if (this.score > 0 && this.score % 100 === 0) {
            this.level++;
            if (this.soundEnabled) this.sounds.levelUp.play();
            this.updateLevel();
            this.gameSpeed = Math.max(this.gameSpeed - 5, 30);
            this.showNotification(`Level ${this.level}!`, 'level-up');
        }
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `game-notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 2000);
    }

    updateScore() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
    }

    updateLevel() {
        document.getElementById('level').textContent = this.level;
    }

    applyPowerup(powerup) {
        document.getElementById('powerupStatus').textContent = 
            `${powerup.icon} ${powerup.effect}`;
        
        switch(powerup.type) {
            case 'speed':
                this.snake.addEffect('speed', powerup.duration);
                break;
            case 'points':
                this.snake.addEffect('points', powerup.duration);
                break;
            case 'shield':
                this.snake.isShielded = true;
                setTimeout(() => {
                    this.snake.isShielded = false;
                }, powerup.duration * this.gameSpeed);
                break;
            case 'ghost':
                this.snake.isGhost = true;
                setTimeout(() => {
                    this.snake.isGhost = false;
                }, powerup.duration * this.gameSpeed);
                break;
        }

        setTimeout(() => {
            document.getElementById('powerupStatus').textContent = '';
            this.currentPowerup = null;
        }, powerup.duration * this.gameSpeed);
    }
}

// Initialize game when document is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing Snake Game...');
    const game = new Game();
    window.gameInstance = game; // For debugging purposes
});