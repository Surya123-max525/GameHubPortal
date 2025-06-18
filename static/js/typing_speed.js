class TypingSpeedTest {
    constructor() {
        this.sentences = [
            "The quick brown fox jumps over the lazy dog.",
            "Programming is the art of telling another human what one wants the computer to do.",
            "Life is what happens to you while you're busy making other plans.",
            "The only way to do great work is to love what you do.",
            "Innovation distinguishes between a leader and a follower.",
            "Stay hungry, stay foolish, and always keep learning new things.",
            "Code is poetry written in logic and creativity combined together.",
            "Every expert was once a beginner who never gave up on their dreams."
        ];
        
        this.currentText = '';
        this.typedText = '';
        this.startTime = null;
        this.duration = 60; // seconds
        this.timer = null;
        this.gameActive = false;
        this.wpm = 0;
        this.accuracy = 100;
        
        this.init();
    }
    
    init() {
        this.startButton = document.getElementById('start-typing-btn');
        this.tryAgainButton = document.getElementById('try-again-typing-btn');
        this.resetButton = document.getElementById('reset-typing-btn');
        this.durationSelect = document.getElementById('duration-select');
        this.typingInput = document.getElementById('typing-input');
        
        this.startSection = document.getElementById('typing-start');
        this.gameSection = document.getElementById('typing-game');
        this.resultsSection = document.getElementById('typing-results');
        
        this.textDisplay = document.getElementById('text-display');
        this.wpmDisplay = document.getElementById('wpm');
        this.accuracyDisplay = document.getElementById('accuracy');
        this.timeLeftDisplay = document.getElementById('time-left');
        this.wordsTypedDisplay = document.getElementById('words-typed');
        
        this.startButton.addEventListener('click', () => this.startTest());
        this.tryAgainButton.addEventListener('click', () => this.resetTest());
        this.resetButton.addEventListener('click', () => this.resetTest());
        this.typingInput.addEventListener('input', () => this.handleInput());
        
        this.durationSelect.addEventListener('change', (e) => {
            this.duration = parseInt(e.target.value);
        });
    }
    
    startTest() {
        this.duration = parseInt(this.durationSelect.value);
        
        this.startSection.classList.add('d-none');
        this.gameSection.classList.remove('d-none');
        
        this.generateText();
        this.gameActive = true;
        this.startTime = Date.now();
        this.typedText = '';
        
        this.typingInput.disabled = false;
        this.typingInput.value = '';
        this.typingInput.focus();
        
        this.timeLeftDisplay.textContent = this.duration;
        this.startTimer();
        this.updateDisplay();
    }
    
    generateText() {
        // Randomly select and combine sentences to create a longer text
        const selectedSentences = [];
        const numSentences = Math.floor(Math.random() * 3) + 3; // 3-5 sentences
        
        for (let i = 0; i < numSentences; i++) {
            const randomSentence = this.sentences[Math.floor(Math.random() * this.sentences.length)];
            selectedSentences.push(randomSentence);
        }
        
        this.currentText = selectedSentences.join(' ');
        this.displayText();
    }
    
    displayText() {
        this.textDisplay.innerHTML = '';
        
        for (let i = 0; i < this.currentText.length; i++) {
            const char = document.createElement('span');
            char.textContent = this.currentText[i];
            
            if (i < this.typedText.length) {
                if (this.typedText[i] === this.currentText[i]) {
                    char.classList.add('text-correct');
                } else {
                    char.classList.add('text-incorrect');
                }
            } else if (i === this.typedText.length) {
                char.classList.add('text-current');
            }
            
            this.textDisplay.appendChild(char);
        }
    }
    
    handleInput() {
        if (!this.gameActive) return;
        
        this.typedText = this.typingInput.value;
        this.displayText();
        this.calculateStats();
        this.updateDisplay();
        
        // Check if test is complete
        if (this.typedText.length >= this.currentText.length) {
            this.endTest();
        }
    }
    
    calculateStats() {
        if (!this.startTime) return;
        
        const timeElapsed = (Date.now() - this.startTime) / 1000 / 60; // minutes
        const wordsTyped = this.typedText.trim().split(/\s+/).length;
        
        // Calculate WPM
        this.wpm = timeElapsed > 0 ? Math.round(wordsTyped / timeElapsed) : 0;
        
        // Calculate accuracy
        let correctChars = 0;
        for (let i = 0; i < this.typedText.length; i++) {
            if (i < this.currentText.length && this.typedText[i] === this.currentText[i]) {
                correctChars++;
            }
        }
        this.accuracy = this.typedText.length > 0 ? Math.round((correctChars / this.typedText.length) * 100) : 100;
    }
    
    updateDisplay() {
        this.wpmDisplay.textContent = this.wpm;
        this.accuracyDisplay.textContent = `${this.accuracy}%`;
        
        const wordsTyped = this.typedText.trim().split(/\s+/).filter(word => word.length > 0).length;
        this.wordsTypedDisplay.textContent = wordsTyped;
    }
    
    startTimer() {
        let timeLeft = this.duration;
        this.timeLeftDisplay.textContent = timeLeft;
        
        this.timer = setInterval(() => {
            timeLeft--;
            this.timeLeftDisplay.textContent = timeLeft;
            
            if (timeLeft <= 0) {
                this.endTest();
            }
        }, 1000);
    }
    
    endTest() {
        this.gameActive = false;
        clearInterval(this.timer);
        this.typingInput.disabled = true;
        
        this.calculateStats();
        this.showResults();
    }
    
    showResults() {
        this.gameSection.classList.add('d-none');
        this.resultsSection.classList.remove('d-none');
        
        const wordsTyped = this.typedText.trim().split(/\s+/).filter(word => word.length > 0).length;
        const charsTyped = this.typedText.length;
        
        document.getElementById('final-wpm').textContent = this.wpm;
        document.getElementById('final-accuracy').textContent = `${this.accuracy}%`;
        document.getElementById('total-words').textContent = wordsTyped;
        document.getElementById('total-chars').textContent = charsTyped;
        
        // Submit score
        this.submitScore();
    }
    
    resetTest() {
        this.gameActive = false;
        
        if (this.timer) {
            clearInterval(this.timer);
        }
        
        this.resultsSection.classList.add('d-none');
        this.gameSection.classList.add('d-none');
        this.startSection.classList.remove('d-none');
        
        this.typedText = '';
        this.wpm = 0;
        this.accuracy = 100;
    }
    
    async submitScore() {
        try {
            const response = await fetch('/api/score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    game: 'typing_speed',
                    score_data: {
                        wpm: this.wpm,
                        accuracy: this.accuracy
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
    new TypingSpeedTest();
});
