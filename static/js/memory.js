class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.gameActive = false;
        this.timer = null;
        
        // Card symbols
        this.symbols = ['🎮', '🎯', '🎲', '🃏', '🎪', '🎨', '🎭', '🎪'];
        
        this.init();
    }
    
    init() {
        this.startButton = document.getElementById('start-memory-btn');
        this.playAgainButton = document.getElementById('play-again-memory-btn');
        
        this.startSection = document.getElementById('memory-start');
        this.gameSection = document.getElementById('memory-board');
        this.completeSection = document.getElementById('memory-complete');
        
        this.movesDisplay = document.getElementById('moves');
        this.matchesDisplay = document.getElementById('matches');
        this.timerDisplay = document.getElementById('timer');
        this.cardGrid = document.getElementById('card-grid');
        
        this.startButton.addEventListener('click', () => this.startGame());
        this.playAgainButton.addEventListener('click', () => this.resetGame());
    }
    
    startGame() {
        this.startSection.classList.add('d-none');
        this.gameSection.classList.remove('d-none');
        
        this.gameActive = true;
        this.startTime = Date.now();
        this.startTimer();
        this.createCards();
    }
    
    createCards() {
        // Create pairs of cards
        const cardPairs = [...this.symbols, ...this.symbols];
        this.shuffleArray(cardPairs);
        
        this.cardGrid.innerHTML = '';
        this.cards = [];
        
        cardPairs.forEach((symbol, index) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.symbol = symbol;
            card.dataset.index = index;
            card.addEventListener('click', () => this.flipCard(card));
            
            this.cardGrid.appendChild(card);
            this.cards.push({
                element: card,
                symbol: symbol,
                flipped: false,
                matched: false
            });
        });
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    flipCard(cardElement) {
        if (!this.gameActive) return;
        
        const cardIndex = parseInt(cardElement.dataset.index);
        const card = this.cards[cardIndex];
        
        if (card.flipped || card.matched || this.flippedCards.length >= 2) {
            return;
        }
        
        // Flip the card
        card.flipped = true;
        cardElement.classList.add('flipped');
        cardElement.textContent = card.symbol;
        this.flippedCards.push(card);
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.movesDisplay.textContent = this.moves;
            
            setTimeout(() => this.checkMatch(), 500);
        }
    }
    
    checkMatch() {
        const [card1, card2] = this.flippedCards;
        
        if (card1.symbol === card2.symbol) {
            // Match found
            card1.matched = true;
            card2.matched = true;
            card1.element.classList.add('matched');
            card2.element.classList.add('matched');
            
            this.matchedPairs++;
            this.matchesDisplay.textContent = this.matchedPairs;
            
            if (this.matchedPairs === this.symbols.length) {
                this.endGame();
            }
        } else {
            // No match - flip cards back
            setTimeout(() => {
                card1.flipped = false;
                card2.flipped = false;
                card1.element.classList.remove('flipped');
                card2.element.classList.remove('flipped');
                card1.element.textContent = '';
                card2.element.textContent = '';
            }, 500);
        }
        
        this.flippedCards = [];
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            this.timerDisplay.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
    
    endGame() {
        this.gameActive = false;
        clearInterval(this.timer);
        
        const finalTime = Math.floor((Date.now() - this.startTime) / 1000);
        
        // Show completion screen
        setTimeout(() => {
            this.gameSection.classList.add('d-none');
            this.completeSection.classList.remove('d-none');
            
            document.getElementById('final-moves').textContent = this.moves;
            document.getElementById('final-time').textContent = this.timerDisplay.textContent;
            
            // Submit score
            this.submitScore(finalTime);
        }, 1000);
    }
    
    resetGame() {
        this.moves = 0;
        this.matchedPairs = 0;
        this.flippedCards = [];
        this.gameActive = false;
        
        if (this.timer) {
            clearInterval(this.timer);
        }
        
        this.movesDisplay.textContent = '0';
        this.matchesDisplay.textContent = '0';
        this.timerDisplay.textContent = '00:00';
        
        this.completeSection.classList.add('d-none');
        this.startSection.classList.remove('d-none');
    }
    
    async submitScore(timeInSeconds) {
        try {
            const response = await fetch('/api/score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    game: 'memory',
                    score_data: {
                        moves: this.moves,
                        time: timeInSeconds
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
    new MemoryGame();
});
