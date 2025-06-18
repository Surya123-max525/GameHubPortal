class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.scores = { X: 0, O: 0 };
        
        this.init();
    }
    
    init() {
        this.cells = document.querySelectorAll('.cell');
        this.statusElement = document.getElementById('game-status');
        this.resetButton = document.getElementById('reset-btn');
        this.newGameButton = document.getElementById('new-game-btn');
        
        this.cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.makeMove(index));
        });
        
        this.resetButton.addEventListener('click', () => this.resetGame());
        this.newGameButton.addEventListener('click', () => this.newGame());
        
        this.updateDisplay();
    }
    
    makeMove(index) {
        if (this.board[index] !== '' || !this.gameActive) {
            return;
        }
        
        this.board[index] = this.currentPlayer;
        this.cells[index].textContent = this.currentPlayer;
        this.cells[index].classList.add('taken');
        
        if (this.checkWinner()) {
            this.gameActive = false;
            this.statusElement.textContent = `Player ${this.currentPlayer} Wins!`;
            this.statusElement.className = 'h4 text-success';
            this.scores[this.currentPlayer]++;
            this.updateScores();
            
            // Submit score to server
            this.submitScore(this.currentPlayer === 'X' ? 'win' : 'lose');
        } else if (this.board.every(cell => cell !== '')) {
            this.gameActive = false;
            this.statusElement.textContent = "It's a Draw!";
            this.statusElement.className = 'h4 text-warning';
            
            // Submit draw score
            this.submitScore('draw');
        } else {
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            this.statusElement.textContent = `Player ${this.currentPlayer}'s Turn`;
            this.statusElement.className = 'h4 text-primary';
        }
    }
    
    checkWinner() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6] // Diagonals
        ];
        
        return winPatterns.some(pattern => {
            const [a, b, c] = pattern;
            return this.board[a] && 
                   this.board[a] === this.board[b] && 
                   this.board[a] === this.board[c];
        });
    }
    
    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        
        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('taken');
        });
        
        this.statusElement.textContent = "Player X's Turn";
        this.statusElement.className = 'h4 text-primary';
    }
    
    newGame() {
        this.resetGame();
        this.scores = { X: 0, O: 0 };
        this.updateScores();
    }
    
    updateScores() {
        document.querySelector('#player1 .score').textContent = this.scores.X;
        document.querySelector('#player2 .score').textContent = this.scores.O;
    }
    
    updateDisplay() {
        this.updateScores();
    }
    
    async submitScore(result) {
        try {
            const response = await fetch('/api/score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    game: 'tic_tac_toe',
                    score_data: {
                        result: result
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
    new TicTacToe();
});
