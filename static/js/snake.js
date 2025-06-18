class SnakeGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.snake = [{ x: 200, y: 200 }];
        this.direction = { x: 0, y: 0 };
        this.food = { x: 0, y: 0 };
        this.score = 0;
        this.highScore = 0;
        this.gameActive = false;
        this.gameLoop = null;
        this.isPaused = false;
        
        this.gridSize = 20;
        this.canvasSize = 400;
        
        this.init();
    }
    
    init() {
        this.canvas = document.getElementById('snake-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.startButton = document.getElementById('start-snake-btn');
        this.pauseButton = document.getElementById('pause-btn');
        this.playAgainButton = document.getElementById('play-again-snake-btn');
        
        this.startSection = document.getElementById('snake-start');
        this.gameSection = document.getElementById('snake-game');
        this.gameOverSection = document.getElementById('snake-game-over');
        
        this.currentScoreDisplay = document.getElementById('current-score');
        this.highScoreDisplay = document.getElementById('high-score');
        
        this.startButton.addEventListener('click', () => this.startGame());
        this.pauseButton.addEventListener('click', () => this.togglePause());
        this.playAgainButton.addEventListener('click', () => this.resetGame());
        
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        this.generateFood();
        this.draw();
        
        // Load high score from localStorage
        this.highScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
        this.highScoreDisplay.textContent = this.highScore;
    }
    
    startGame() {
        this.startSection.classList.add('d-none');
        this.gameSection.classList.remove('d-none');
        
        this.gameActive = true;
        this.isPaused = false;
        this.score = 0;
        this.snake = [{ x: 200, y: 200 }];
        this.direction = { x: 0, y: 0 };
        
        this.updateScore();
        this.generateFood();
        this.gameLoop = setInterval(() => this.update(), 150);
    }
    
    update() {
        if (!this.gameActive || this.isPaused) return;
        
        // Move snake
        const head = { x: this.snake[0].x + this.direction.x, y: this.snake[0].y + this.direction.y };
        
        // Check wall collision
        if (head.x < 0 || head.x >= this.canvasSize || head.y < 0 || head.y >= this.canvasSize) {
            this.gameOver();
            return;
        }
        
        // Check self collision
        if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            this.gameOver();
            return;
        }
        
        this.snake.unshift(head);
        
        // Check food collision
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.updateScore();
            this.generateFood();
        } else {
            this.snake.pop();
        }
        
        this.draw();
    }
    
    generateFood() {
        do {
            this.food = {
                x: Math.floor(Math.random() * (this.canvasSize / this.gridSize)) * this.gridSize,
                y: Math.floor(Math.random() * (this.canvasSize / this.gridSize)) * this.gridSize
            };
        } while (this.snake.some(segment => segment.x === this.food.x && segment.y === this.food.y));
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvasSize, this.canvasSize);
        
        // Draw snake
        this.ctx.fillStyle = '#0f0';
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                this.ctx.fillStyle = '#0a0'; // Darker green for head
            } else {
                this.ctx.fillStyle = '#0f0';
            }
            this.ctx.fillRect(segment.x, segment.y, this.gridSize - 2, this.gridSize - 2);
        });
        
        // Draw food
        this.ctx.fillStyle = '#f00';
        this.ctx.fillRect(this.food.x, this.food.y, this.gridSize - 2, this.gridSize - 2);
    }
    
    handleKeyPress(e) {
        if (!this.gameActive) return;
        
        switch (e.key) {
            case 'ArrowUp':
                if (this.direction.y === 0) {
                    this.direction = { x: 0, y: -this.gridSize };
                }
                break;
            case 'ArrowDown':
                if (this.direction.y === 0) {
                    this.direction = { x: 0, y: this.gridSize };
                }
                break;
            case 'ArrowLeft':
                if (this.direction.x === 0) {
                    this.direction = { x: -this.gridSize, y: 0 };
                }
                break;
            case 'ArrowRight':
                if (this.direction.x === 0) {
                    this.direction = { x: this.gridSize, y: 0 };
                }
                break;
            case ' ':
                e.preventDefault();
                this.togglePause();
                break;
        }
        
        e.preventDefault();
    }
    
    togglePause() {
        if (!this.gameActive) return;
        
        this.isPaused = !this.isPaused;
        this.pauseButton.innerHTML = this.isPaused ? 
            '<i class="fas fa-play me-2"></i>Resume' : 
            '<i class="fas fa-pause me-2"></i>Pause';
    }
    
    updateScore() {
        this.currentScoreDisplay.textContent = this.score;
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreDisplay.textContent = this.highScore;
            localStorage.setItem('snakeHighScore', this.highScore.toString());
        }
    }
    
    gameOver() {
        this.gameActive = false;
        clearInterval(this.gameLoop);
        
        const isNewHighScore = this.score === this.highScore && this.score > 0;
        
        this.gameSection.classList.add('d-none');
        this.gameOverSection.classList.remove('d-none');
        
        document.getElementById('final-snake-score').textContent = this.score;
        
        if (isNewHighScore) {
            document.getElementById('new-high-score').classList.remove('d-none');
        } else {
            document.getElementById('new-high-score').classList.add('d-none');
        }
        
        // Submit score
        this.submitScore();
    }
    
    resetGame() {
        this.gameOverSection.classList.add('d-none');
        this.startSection.classList.remove('d-none');
        
        this.pauseButton.innerHTML = '<i class="fas fa-pause me-2"></i>Pause';
        this.draw(); // Redraw initial state
    }
    
    async submitScore() {
        try {
            const response = await fetch('/api/score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    game: 'snake',
                    score_data: {
                        score: this.score
                    }
                })
            });
            
            if (!response.ok) {
                console.error('Failed to submit score');
            }
        } catch (error) {
            console.error('Error submitting score:', error);
        }
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});
