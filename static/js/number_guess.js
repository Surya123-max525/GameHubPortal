class NumberGuessingGame {
    constructor() {
        this.targetNumber = 0;
        this.attempts = 0;
        this.maxAttempts = 10;
        this.guesses = [];
        this.gameActive = false;
        
        this.init();
    }
    
    init() {
        this.startButton = document.getElementById('start-number-btn');
        this.playAgainButton = document.getElementById('play-again-number-btn');
        this.submitButton = document.getElementById('submit-guess-btn');
        this.guessInput = document.getElementById('guess-input');
        
        this.startSection = document.getElementById('number-start');
        this.gameSection = document.getElementById('number-game');
        this.completeSection = document.getElementById('number-complete');
        
        this.attemptsDisplay = document.getElementById('attempts');
        this.remainingDisplay = document.getElementById('remaining');
        this.hintMessage = document.getElementById('hint-message');
        this.guessesList = document.getElementById('guesses-list');
        
        this.startButton.addEventListener('click', () => this.startGame());
        this.playAgainButton.addEventListener('click', () => this.resetGame());
        this.submitButton.addEventListener('click', () => this.makeGuess());
        
        this.guessInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.makeGuess();
            }
        });
        
        this.guessInput.addEventListener('input', (e) => {
            this.submitButton.disabled = !e.target.value || 
                                        e.target.value < 1 || 
                                        e.target.value > 100;
        });
    }
    
    startGame() {
        this.targetNumber = Math.floor(Math.random() * 100) + 1;
        this.attempts = 0;
        this.guesses = [];
        this.gameActive = true;
        
        this.startSection.classList.add('d-none');
        this.gameSection.classList.remove('d-none');
        
        this.updateDisplay();
        this.guessInput.focus();
        
        console.log('Target number:', this.targetNumber); // For debugging
    }
    
    makeGuess() {
        if (!this.gameActive) return;
        
        const guess = parseInt(this.guessInput.value);
        
        if (!guess || guess < 1 || guess > 100) {
            this.showHint('Please enter a number between 1 and 100.', 'warning');
            return;
        }
        
        if (this.guesses.includes(guess)) {
            this.showHint('You already guessed that number!', 'warning');
            return;
        }
        
        this.attempts++;
        this.guesses.push(guess);
        
        if (guess === this.targetNumber) {
            this.endGame(true);
        } else if (this.attempts >= this.maxAttempts) {
            this.endGame(false);
        } else {
            const hint = guess < this.targetNumber ? 'Too low! Try higher.' : 'Too high! Try lower.';
            this.showHint(hint, guess < this.targetNumber ? 'info' : 'danger');
            this.addGuessToHistory(guess, guess < this.targetNumber ? 'too-low' : 'too-high');
        }
        
        this.updateDisplay();
        this.guessInput.value = '';
        this.guessInput.focus();
    }
    
    showHint(message, type) {
        this.hintMessage.textContent = message;
        this.hintMessage.className = `alert alert-${type}`;
        this.hintMessage.classList.remove('d-none');
    }
    
    addGuessToHistory(guess, type) {
        const guessElement = document.createElement('span');
        guessElement.className = `guess-number ${type}`;
        guessElement.textContent = guess;
        this.guessesList.appendChild(guessElement);
    }
    
    updateDisplay() {
        this.attemptsDisplay.textContent = this.attempts;
        this.remainingDisplay.textContent = this.maxAttempts - this.attempts;
        this.submitButton.disabled = !this.guessInput.value;
    }
    
    endGame(won) {
        this.gameActive = false;
        
        this.gameSection.classList.add('d-none');
        this.completeSection.classList.remove('d-none');
        
        if (won) {
            document.getElementById('win-message').classList.remove('d-none');
            document.getElementById('lose-message').classList.add('d-none');
        } else {
            document.getElementById('win-message').classList.add('d-none');
            document.getElementById('lose-message').classList.remove('d-none');
            document.getElementById('correct-number').textContent = this.targetNumber;
        }
        
        document.getElementById('final-attempts').textContent = this.attempts;
        document.getElementById('reveal-number').textContent = this.targetNumber;
        
        // Submit score
        this.submitScore(won);
    }
    
    resetGame() {
        this.completeSection.classList.add('d-none');
        this.startSection.classList.remove('d-none');
        
        this.hintMessage.classList.add('d-none');
        this.guessesList.innerHTML = '';
        this.guessInput.value = '';
    }
    
    async submitScore(won) {
        try {
            const response = await fetch('/api/score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    game: 'number_guess',
                    score_data: {
                        attempts: this.attempts,
                        won: won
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
    new NumberGuessingGame();
});
