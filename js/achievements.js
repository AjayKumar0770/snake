class Achievements {
    constructor() {
        this.achievements = {
            firstApple: {
                id: 'firstApple',
                name: 'First Bite',
                description: 'Eat your first apple',
                icon: '🍎',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            speedDemon: {
                id: 'speedDemon',
                name: 'Speed Demon',
                description: 'Reach level 10',
                icon: '⚡',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            powerCollector: {
                id: 'powerCollector',
                name: 'Power Collector',
                description: 'Collect all types of power-ups',
                icon: '🌟',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            snakeCharmer: {
                id: 'snakeCharmer',
                name: 'Snake Charmer',
                description: 'Score 1000 points',
                icon: '🐍',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            perfectRun: {
                id: 'perfectRun',
                name: 'Perfect Run',
                description: 'Complete a level without hitting walls',
                icon: '🎯',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            longSnake: {
                id: 'longSnake',
                name: 'Long Snake',
                description: 'Grow to length 20',
                icon: '🌿',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            ghostMaster: {
                id: 'ghostMaster',
                name: 'Ghost Master',
                description: 'Use ghost power-up 3 times',
                icon: '👻',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            speedster: {
                id: 'speedster',
                name: 'Speedster',
                description: 'Complete level on extreme difficulty',
                icon: '🏃',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            nightOwl: {
                id: 'nightOwl',
                name: 'Night Owl',
                description: 'Play between midnight and 4 AM',
                icon: '🦉',
                unlocked: false,
                date: null,
                unlockedBy: null
            },
            earlyBird: {
                id: 'earlyBird',
                name: 'Early Bird',
                description: 'Play between 5 AM and 8 AM',
                icon: '🐦',
                unlocked: false,
                date: null,
                unlockedBy: null
            }
        };

        this.stats = {
            gamesPlayed: 0,
            applesEaten: 0,
            totalScore: 0,
            highestLevel: 1,
            powerupsCollected: 0,
            timeSpentPlaying: 0,
            ghostPowerupsUsed: 0,
            lastPlayDate: '2025-05-09',
            collectedPowerups: new Set()
        };

        this.loadAchievements();
        this.setupAchievementsPanel();
    }

    loadAchievements() {
        const saved = localStorage.getItem('snakeAchievements');
        const savedStats = localStorage.getItem('snakeStats');
        
        if (saved) {
            const savedAchievements = JSON.parse(saved);
            Object.keys(savedAchievements).forEach(key => {
                if (this.achievements[key]) {
                    this.achievements[key] = {
                        ...this.achievements[key],
                        ...savedAchievements[key]
                    };
                }
            });
        }

        if (savedStats) {
            this.stats = {
                ...this.stats,
                ...JSON.parse(savedStats)
            };
        }

        this.renderAchievementsList();
    }

    saveAchievements() {
        localStorage.setItem('snakeAchievements', JSON.stringify(this.achievements));
        localStorage.setItem('snakeStats', JSON.stringify(this.stats));
    }

    setupAchievementsPanel() {
        const toggleBtn = document.getElementById('toggleAchievements');
        const panel = document.querySelector('.achievements-panel');

        if (toggleBtn && panel) {
            toggleBtn.addEventListener('click', () => {
                panel.classList.toggle('show');
            });
        }
    }

    updateStats(gameState) {
        if (gameState.score > 0) this.stats.applesEaten++;
        this.stats.totalScore += gameState.score;
        this.stats.highestLevel = Math.max(this.stats.highestLevel, gameState.level);
        this.stats.lastPlayDate = new Date().toISOString().split('T')[0];

        if (gameState.powerup) {
            this.stats.powerupsCollected++;
            this.stats.collectedPowerups.add(gameState.powerup.type);
            if (gameState.powerup.type === 'ghost') {
                this.stats.ghostPowerupsUsed++;
            }
        }

        this.saveAchievements();
    }

    checkAchievements(gameState) {
        const newAchievements = [];
        const currentTime = new Date();
        const hour = currentTime.getHours();

        // Update stats first
        this.updateStats(gameState);

        // First Apple Achievement
        if (!this.achievements.firstApple.unlocked && gameState.score > 0) {
            this.unlockAchievement('firstApple', newAchievements);
        }

        // Speed Demon Achievement
        if (!this.achievements.speedDemon.unlocked && gameState.level >= 10) {
            this.unlockAchievement('speedDemon', newAchievements);
        }

        // Snake Charmer Achievement
        if (!this.achievements.snakeCharmer.unlocked && gameState.score >= 1000) {
            this.unlockAchievement('snakeCharmer', newAchievements);
        }

        // Power Collector Achievement
        if (!this.achievements.powerCollector.unlocked && 
            this.stats.collectedPowerups.size >= 4) {
            this.unlockAchievement('powerCollector', newAchievements);
        }

        // Perfect Run Achievement
        if (!this.achievements.perfectRun.unlocked && 
            gameState.perfectLevel && 
            gameState.level > 1) {
            this.unlockAchievement('perfectRun', newAchievements);
        }

        // Long Snake Achievement
        if (!this.achievements.longSnake.unlocked && 
            gameState.snakeLength >= 20) {
            this.unlockAchievement('longSnake', newAchievements);
        }

        // Ghost Master Achievement
        if (!this.achievements.ghostMaster.unlocked && 
            this.stats.ghostPowerupsUsed >= 3) {
            this.unlockAchievement('ghostMaster', newAchievements);
        }

        // Speedster Achievement
        if (!this.achievements.speedster.unlocked && 
            gameState.difficulty === 'extreme' && 
            gameState.level > 1) {
            this.unlockAchievement('speedster', newAchievements);
        }

        // Time-based achievements
        if (!this.achievements.nightOwl.unlocked && 
            (hour >= 0 && hour < 4)) {
            this.unlockAchievement('nightOwl', newAchievements);
        }

        if (!this.achievements.earlyBird.unlocked && 
            (hour >= 5 && hour < 8)) {
            this.unlockAchievement('earlyBird', newAchievements);
        }

        if (newAchievements.length > 0) {
            this.saveAchievements();
            this.showAchievementNotifications(newAchievements);
            this.renderAchievementsList();
        }

        return newAchievements;
    }

    unlockAchievement(id, newAchievements) {
        this.achievements[id].unlocked = true;
        this.achievements[id].date = new Date().toISOString();
        this.achievements[id].unlockedBy = 'Ajay-Kumar-01'; // Using your login
        newAchievements.push(this.achievements[id]);
    }

    showAchievementNotifications(achievements) {
        achievements.forEach((achievement, index) => {
            setTimeout(() => {
                const notification = document.getElementById('achievementNotification');
                const text = document.getElementById('achievementText');
                
                if (notification && text) {
                    text.innerHTML = `
                        ${achievement.icon} Achievement Unlocked!<br>
                        ${achievement.name}
                    `;
                    notification.classList.add('show');
                    
                    // Play achievement sound if available
                    const achievementSound = new Audio('assets/sounds/achievement.mp3');
                    achievementSound.play().catch(() => {});

                    setTimeout(() => {
                        notification.classList.remove('show');
                    }, 3000);
                }
            }, index * 3500);
        });
    }

    renderAchievementsList() {
        const list = document.getElementById('achievementsList');
        if (!list) return;

        list.innerHTML = '';
        
        // Add stats summary
        const statsDiv = document.createElement('div');
        statsDiv.className = 'achievement-stats';
        statsDiv.innerHTML = `
            <h4>Statistics</h4>
            <p>🎯 Total Score: ${this.stats.totalScore}</p>
            <p>🍎 Apples Eaten: ${this.stats.applesEaten}</p>
            <p>⭐ Highest Level: ${this.stats.highestLevel}</p>
            <p>💫 Powerups Collected: ${this.stats.powerupsCollected}</p>
        `;
        list.appendChild(statsDiv);

        // Add achievements
        Object.values(this.achievements).forEach(achievement => {
            const achievementEl = document.createElement('div');
            achievementEl.className = `achievement-item ${achievement.unlocked ? 'unlocked' : 'locked'}`;
            
            achievementEl.innerHTML = `
                <span class="achievement-icon">${achievement.icon}</span>
                <div class="achievement-info">
                    <h4>${achievement.name}</h4>
                    <p>${achievement.description}</p>
                    ${achievement.unlocked ? `
                        <small>Unlocked: ${new Date(achievement.date).toLocaleDateString()}</small>
                    ` : ''}
                </div>
                <span class="achievement-status">
                    ${achievement.unlocked ? '✓' : '🔒'}
                </span>
            `;
            
            list.appendChild(achievementEl);
        });

        // Add progress summary
        const progress = this.getProgress();
        const progressDiv = document.createElement('div');
        progressDiv.className = 'achievement-progress';
        progressDiv.innerHTML = `
            <div class="progress-bar">
                <div class="progress" style="width: ${progress.percentage}%"></div>
            </div>
            <p>${progress.unlocked}/${progress.total} Achievements (${progress.percentage}%)</p>
        `;
        list.appendChild(progressDiv);
    }

    getProgress() {
        const total = Object.keys(this.achievements).length;
        const unlocked = Object.values(this.achievements)
            .filter(a => a.unlocked).length;
        return {
            total,
            unlocked,
            percentage: Math.round((unlocked / total) * 100)
        };
    }
}