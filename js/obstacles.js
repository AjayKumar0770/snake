// New class for handling obstacles
class Obstacle {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.obstacles = [];
        this.size = 20;
    }

    spawn(snake, food) {
        if (Math.random() < 0.01 && this.obstacles.length < 5) {
            let x, y;
            do {
                x = Math.floor(Math.random() * (this.canvas.width / this.size)) * this.size;
                y = Math.floor(Math.random() * (this.canvas.height / this.size)) * this.size;
            } while (this.checkCollision(x, y, snake, food));

            this.obstacles.push({
                x,
                y,
                rotation: 0,
                pulseScale: 1
            });
        }
    }

    checkCollision(x, y, snake, food) {
        // Check collision with snake
        const snakeCollision = snake.segments.some(segment => 
            segment.x === x && segment.y === y
        );

        // Check collision with food
        const foodCollision = food.x === x && food.y === y;

        // Check collision with other obstacles
        const obstacleCollision = this.obstacles.some(obs => 
            obs.x === x && obs.y === y
        );

        return snakeCollision || foodCollision || obstacleCollision;
    }

    draw() {
        this.obstacles.forEach(obstacle => {
            this.ctx.save();

            // Update obstacle animation
            obstacle.rotation += 0.02;
            obstacle.pulseScale = 1 + Math.sin(Date.now() / 200) * 0.1;

            // Draw obstacle with effects
            this.ctx.translate(obstacle.x + this.size/2, obstacle.y + this.size/2);
            this.ctx.rotate(obstacle.rotation);
            this.ctx.scale(obstacle.pulseScale, obstacle.pulseScale);
            
            // Danger pattern
            this.ctx.fillStyle = '#ff4444';
            this.ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
            
            // Warning stripes
            this.ctx.fillStyle = '#000000';
            for (let i = 0; i < 4; i++) {
                this.ctx.fillRect(
                    -this.size/2 + (i * this.size/4),
                    -this.size/2,
                    this.size/8,
                    this.size
                );
            }

            this.ctx.restore();
        });
    }

    checkSnakeCollision(snake) {
        if (snake.isGhost) return false;
        
        const head = snake.segments[0];
        return this.obstacles.some(obstacle =>
            head.x === obstacle.x && head.y === obstacle.y
        );
    }
}