class Powerup {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.size = 20;
        this.active = false;
        this.animationFrame = 0;
        this.particles = [];
        this.types = [
            {
                name: 'speed',
                color: '#ffff00',
                duration: 150,
                effect: 'Speed Boost',
                icon: '⚡'
            },
            {
                name: 'points',
                color: '#00ffff',
                duration: 100,
                effect: 'Double Points',
                icon: '💎'
            },
            {
                name: 'shield',
                color: '#ff00ff',
                duration: 200,
                effect: 'Shield Active',
                icon: '🛡️'
            },
            {
                name: 'ghost',
                color: '#7f7f7f',
                duration: 125,
                effect: 'Ghost Mode',
                icon: '👻'
            }
        ];
    }

    spawn() {
        if (Math.random() < 0.005 && !this.active) { // 0.5% chance to spawn
            const gridSize = this.size;
            const maxX = Math.floor(this.canvas.width / gridSize);
            const maxY = Math.floor(this.canvas.height / gridSize);
            
            this.x = Math.floor(Math.random() * maxX) * gridSize;
            this.y = Math.floor(Math.random() * maxY) * gridSize;
            this.type = this.types[Math.floor(Math.random() * this.types.length)];
            this.active = true;
            this.spawnTime = Date.now();
            this.createParticles();
        }

        // Update particles
        if (this.active) {
            this.updateParticles();
        }
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            this.particles.push({
                x: this.x + this.size/2,
                y: this.y + this.size/2,
                angle: angle,
                speed: 0.5,
                size: 2,
                alpha: 1
            });
        }
    }

    updateParticles() {
        this.particles.forEach(particle => {
            particle.x += Math.cos(particle.angle) * particle.speed;
            particle.y += Math.sin(particle.angle) * particle.speed;
            particle.alpha = Math.max(0, particle.alpha - 0.01);
            if (particle.alpha <= 0) {
                particle.x = this.x + this.size/2;
                particle.y = this.y + this.size/2;
                particle.alpha = 1;
            }
        });
    }

    draw() {
        if (this.active) {
            this.ctx.save();
            
            // Update animation frame
            this.animationFrame = (this.animationFrame + 1) % 60;
            const scale = 1 + Math.sin(this.animationFrame * 0.1) * 0.1;
            
            // Draw particles
            this.particles.forEach(particle => {
                this.ctx.beginPath();
                this.ctx.fillStyle = `rgba(${this.hexToRgb(this.type.color)}, ${particle.alpha})`;
                this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                this.ctx.fill();
            });

            // Calculate center position
            const centerX = this.x + this.size/2;
            const centerY = this.y + this.size/2;

            // Draw power-up
            this.ctx.translate(centerX, centerY);
            this.ctx.rotate(this.animationFrame * 0.05);
            this.ctx.scale(scale, scale);
            this.ctx.translate(-centerX, -centerY);

            // Draw star shape
            this.ctx.beginPath();
            this.ctx.fillStyle = this.type.color;
            for (let i = 0; i < 5; i++) {
                const angle = (i * 4 * Math.PI) / 5;
                const radius = i % 2 === 0 ? this.size/2 : this.size/4;
                const x = centerX + radius * Math.sin(angle);
                const y = centerY - radius * Math.cos(angle);
                
                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
            this.ctx.closePath();
            this.ctx.fill();

            // Add glow effect
            this.ctx.shadowColor = this.type.color;
            this.ctx.shadowBlur = 15;
            this.ctx.fill();

            this.ctx.restore();

            // Check if power-up should disappear (after 7 seconds)
            if (Date.now() - this.spawnTime > 7000) {
                this.active = false;
            }
        }
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? 
            `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : 
            '255, 255, 255';
    }

    checkCollision(snake) {
        return this.active && 
               snake.segments[0].x === this.x && 
               snake.segments[0].y === this.y;
    }

    collect() {
        this.active = false;
        return {
            type: this.type.name,
            duration: this.type.duration,
            effect: this.type.effect,
            icon: this.type.icon
        };
    }
}