class Snake {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.size = 20;
        this.color = '#4CAF50';
        this.isShielded = false;
        this.isGhost = false;
        this.effects = new Set();
        this.trailOpacity = 0.5;
        this.trail = [];
        this.maxTrailLength = 10;
        this.reset();
    }

    reset() {
        this.x = Math.floor(this.canvas.width / (2 * this.size)) * this.size;
        this.y = Math.floor(this.canvas.height / (2 * this.size)) * this.size;
        this.segments = [{x: this.x, y: this.y}];
        this.dx = this.size;
        this.dy = 0;
        this.growing = false;
        this.isShielded = false;
        this.isGhost = false;
        this.effects.clear();
        this.trail = [];
    }

    update() {
        // Calculate new head position
        const newHead = {
            x: (this.segments[0].x + this.dx + this.canvas.width) % this.canvas.width,
            y: (this.segments[0].y + this.dy + this.canvas.height) % this.canvas.height
        };

        // Add trail effect if speed boost is active
        if (this.effects.has('speed')) {
            this.trail.unshift({...this.segments[0], opacity: this.trailOpacity});
            if (this.trail.length > this.maxTrailLength) {
                this.trail.pop();
            }
        }

        // Update segments
        this.segments.unshift(newHead);
        if (!this.growing) {
            this.segments.pop();
        }
        this.growing = false;
    }

    draw(themeColor) {
        // Draw trail if speed effect is active
        if (this.effects.has('speed')) {
            this.drawTrail();
        }

        // Draw snake segments
        this.segments.forEach((segment, index) => {
            this.ctx.save();

            // Apply ghost effect
            if (this.isGhost) {
                this.ctx.globalAlpha = 0.5;
            }

            // Determine segment color
            let color = this.isShielded ? 
                `rgba(255, 215, 0, ${0.7 + Math.sin(Date.now() / 200) * 0.3})` : 
                (index === 0 ? themeColor : themeColor + '99');

            // Draw segment
            this.ctx.fillStyle = color;
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = this.effects.has('glow') ? 10 : 0;

            // Draw rounded rectangle for segment
            this.drawRoundedSegment(segment.x, segment.y);

            // Draw head details
            if (index === 0) {
                this.drawHead(segment);
            }

            this.ctx.restore();
        });
    }

    drawTrail() {
        this.trail.forEach((segment, index) => {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${segment.opacity * (1 - index/this.maxTrailLength)})`;
            this.ctx.fillRect(segment.x, segment.y, this.size - 2, this.size - 2);
        });
    }

    drawRoundedSegment(x, y) {
        const radius = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + this.size - radius, y);
        this.ctx.quadraticCurveTo(x + this.size, y, x + this.size, y + radius);
        this.ctx.lineTo(x + this.size, y + this.size - radius);
        this.ctx.quadraticCurveTo(x + this.size, y + this.size, x + this.size - radius, y + this.size);
        this.ctx.lineTo(x + radius, y + this.size);
        this.ctx.quadraticCurveTo(x, y + this.size, x, y + this.size - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
        this.ctx.fill();
    }

    drawHead(segment) {
        // Draw eyes
        const eyeSize = 3;
        this.ctx.fillStyle = '#000000';
        
        if (this.dx > 0) { // Moving right
            this.ctx.fillRect(segment.x + this.size - 8, segment.y + 5, eyeSize, eyeSize);
            this.ctx.fillRect(segment.x + this.size - 8, segment.y + this.size - 8, eyeSize, eyeSize);
        } else if (this.dx < 0) { // Moving left
            this.ctx.fillRect(segment.x + 5, segment.y + 5, eyeSize, eyeSize);
            this.ctx.fillRect(segment.x + 5, segment.y + this.size - 8, eyeSize, eyeSize);
        } else if (this.dy < 0) { // Moving up
            this.ctx.fillRect(segment.x + 5, segment.y + 5, eyeSize, eyeSize);
            this.ctx.fillRect(segment.x + this.size - 8, segment.y + 5, eyeSize, eyeSize);
        } else if (this.dy > 0) { // Moving down
            this.ctx.fillRect(segment.x + 5, segment.y + this.size - 8, eyeSize, eyeSize);
            this.ctx.fillRect(segment.x + this.size - 8, segment.y + this.size - 8, eyeSize, eyeSize);
        }

        // Draw tongue occasionally
        if (Math.random() < 0.1) {
            this.drawTongue(segment);
        }
    }

    drawTongue(segment) {
        this.ctx.fillStyle = '#ff0000';
        this.ctx.beginPath();
        
        let tongueX = segment.x + this.size/2;
        let tongueY = segment.y + this.size/2;
        
        if (this.dx > 0) { // Right
            this.ctx.moveTo(tongueX + this.size/2, tongueY);
            this.ctx.lineTo(tongueX + this.size/2 + 8, tongueY - 2);
            this.ctx.lineTo(tongueX + this.size/2 + 8, tongueY + 2);
        } else if (this.dx < 0) { // Left
            this.ctx.moveTo(tongueX - this.size/2, tongueY);
            this.ctx.lineTo(tongueX - this.size/2 - 8, tongueY - 2);
            this.ctx.lineTo(tongueX - this.size/2 - 8, tongueY + 2);
        } else if (this.dy < 0) { // Up
            this.ctx.moveTo(tongueX, tongueY - this.size/2);
            this.ctx.lineTo(tongueX - 2, tongueY - this.size/2 - 8);
            this.ctx.lineTo(tongueX + 2, tongueY - this.size/2 - 8);
        } else if (this.dy > 0) { // Down
            this.ctx.moveTo(tongueX, tongueY + this.size/2);
            this.ctx.lineTo(tongueX - 2, tongueY + this.size/2 + 8);
            this.ctx.lineTo(tongueX + 2, tongueY + this.size/2 + 8);
        }
        
        this.ctx.closePath();
        this.ctx.fill();
    }

    changeDirection(direction) {
        switch(direction) {
            case 'ArrowUp':
                if (this.dy === 0) {
                    this.dx = 0;
                    this.dy = -this.size;
                }
                break;
            case 'ArrowDown':
                if (this.dy === 0) {
                    this.dx = 0;
                    this.dy = this.size;
                }
                break;
            case 'ArrowLeft':
                if (this.dx === 0) {
                    this.dx = -this.size;
                    this.dy = 0;
                }
                break;
            case 'ArrowRight':
                if (this.dx === 0) {
                    this.dx = this.size;
                    this.dy = 0;
                }
                break;
        }
    }

    grow() {
        this.growing = true;
    }

    addEffect(effect, duration) {
        this.effects.add(effect);
        setTimeout(() => {
            this.effects.delete(effect);
        }, duration);
    }

    checkCollision() {
        if (this.isShielded || this.isGhost) return false;

        const head = this.segments[0];
        return this.segments.slice(1).some(segment => 
            segment.x === head.x && segment.y === head.y
        );
    }

    checkWallCollision() {
        const head = this.segments[0];
        return head.x < 0 || head.x >= this.canvas.width ||
               head.y < 0 || head.y >= this.canvas.height;
    }

    getLength() {
        return this.segments.length;
    }
}