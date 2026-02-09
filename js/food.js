class Food {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.size = 20;
        this.sparkles = [];
        this.maxSparkles = 5;
        this.reposition();
    }

    reposition(snake = null) {
        const gridSize = this.size;
        const maxX = Math.floor(this.canvas.width / gridSize);
        const maxY = Math.floor(this.canvas.height / gridSize);
        
        do {
            this.x = Math.floor(Math.random() * maxX) * gridSize;
            this.y = Math.floor(Math.random() * maxY) * gridSize;
        } while (snake && this.checkSnakeCollision(snake));

        // Create new sparkles
        this.sparkles = [];
        for (let i = 0; i < this.maxSparkles; i++) {
            this.sparkles.push({
                x: Math.random() * this.size,
                y: Math.random() * this.size,
                angle: Math.random() * Math.PI * 2,
                speed: 0.5 + Math.random() * 0.5
            });
        }
    }

    draw(themeColor) {
        this.ctx.save();
        
        // Draw sparkles
        this.updateSparkles();
        this.drawSparkles();

        // Draw apple body
        this.ctx.fillStyle = themeColor || '#ff0000';
        this.ctx.beginPath();
        this.ctx.arc(
            this.x + this.size/2, 
            this.y + this.size/2, 
            this.size/2 - 2, 
            0, 
            Math.PI * 2
        );
        this.ctx.fill();

        // Add shine effect
        const gradient = this.ctx.createRadialGradient(
            this.x + this.size/3,
            this.y + this.size/3,
            this.size/10,
            this.x + this.size/2,
            this.y + this.size/2,
            this.size/2
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0)');
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        // Draw stem
        this.ctx.fillStyle = '#2d5a27';
        this.ctx.fillRect(
            this.x + this.size/2 - 2,
            this.y + 2,
            4,
            6
        );

        // Draw leaf
        this.ctx.fillStyle = '#4CAF50';
        this.ctx.beginPath();
        this.ctx.ellipse(
            this.x + this.size/2 + 4,
            this.y + 5,
            4,
            2,
            Math.PI / 4,
            0,
            Math.PI * 2
        );
        this.ctx.fill();

        this.ctx.restore();
    }

    updateSparkles() {
        this.sparkles.forEach(sparkle => {
            sparkle.angle += sparkle.speed * 0.1;
            sparkle.x = this.size/2 + Math.cos(sparkle.angle) * (this.size/3);
            sparkle.y = this.size/2 + Math.sin(sparkle.angle) * (this.size/3);
        });
    }

    drawSparkles() {
        this.ctx.fillStyle = '#ffeb3b';
        this.sparkles.forEach(sparkle => {
            this.ctx.beginPath();
            this.ctx.arc(
                this.x + sparkle.x,
                this.y + sparkle.y,
                1,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
        });
    }

    checkCollision(snake) {
        return snake.segments[0].x === this.x && snake.segments[0].y === this.y;
    }

    checkSnakeCollision(snake) {
        return snake.segments.some(segment => 
            segment.x === this.x && segment.y === this.y
        );
    }
}