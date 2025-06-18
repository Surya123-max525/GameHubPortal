class QuizGame {
    constructor() {
        this.questions = quizQuestions;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.answers = [];
        
        this.init();
    }
    
    init() {
        this.startButton = document.getElementById('start-quiz-btn');
        this.playAgainButton = document.getElementById('play-again-btn');
        
        this.startSection = document.getElementById('quiz-start');
        this.gameSection = document.getElementById('quiz-game');
        this.resultsSection = document.getElementById('quiz-results');
        
        this.questionText = document.getElementById('question-text');
        this.optionsContainer = document.getElementById('options-container');
        this.progressBar = document.getElementById('progress-bar');
        this.currentQuestionSpan = document.getElementById('current-question');
        this.scoreSpan = document.getElementById('score');
        
        this.startButton.addEventListener('click', () => this.startQuiz());
        this.playAgainButton.addEventListener('click', () => this.resetQuiz());
        
        // Shuffle questions
        this.shuffleQuestions();
    }
    
    shuffleQuestions() {
        for (let i = this.questions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.questions[i], this.questions[j]] = [this.questions[j], this.questions[i]];
        }
    }
    
    startQuiz() {
        this.startSection.classList.add('d-none');
        this.gameSection.classList.remove('d-none');
        this.showQuestion();
    }
    
    showQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        
        this.questionText.textContent = question.question;
        this.currentQuestionSpan.textContent = this.currentQuestionIndex + 1;
        
        // Update progress
        const progress = ((this.currentQuestionIndex + 1) / this.questions.length) * 100;
        this.progressBar.style.width = `${progress}%`;
        
        // Create option buttons
        this.optionsContainer.innerHTML = '';
        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'btn btn-outline-secondary option-btn';
            button.textContent = option;
            button.addEventListener('click', () => this.selectAnswer(index));
            this.optionsContainer.appendChild(button);
        });
    }
    
    selectAnswer(selectedIndex) {
        const question = this.questions[this.currentQuestionIndex];
        const isCorrect = selectedIndex === question.correct;
        
        // Disable all buttons and show results
        const buttons = this.optionsContainer.querySelectorAll('.option-btn');
        buttons.forEach((button, index) => {
            button.disabled = true;
            if (index === question.correct) {
                button.classList.add('correct');
            } else if (index === selectedIndex && !isCorrect) {
                button.classList.add('incorrect');
            }
        });
        
        // Update score
        if (isCorrect) {
            this.score++;
            this.scoreSpan.textContent = this.score;
        }
        
        this.answers.push({
            question: question.question,
            selected: selectedIndex,
            correct: question.correct,
            isCorrect: isCorrect
        });
        
        // Show next question after delay
        setTimeout(() => {
            this.currentQuestionIndex++;
            if (this.currentQuestionIndex < this.questions.length) {
                this.showQuestion();
            } else {
                this.showResults();
            }
        }, 1500);
    }
    
    showResults() {
        this.gameSection.classList.add('d-none');
        this.resultsSection.classList.remove('d-none');
        
        const percentage = Math.round((this.score / this.questions.length) * 100);
        const grade = this.calculateGrade(percentage);
        
        document.getElementById('final-score').textContent = `${this.score}/${this.questions.length}`;
        document.getElementById('percentage').textContent = `${percentage}%`;
        document.getElementById('grade').textContent = grade;
        
        // Submit score
        this.submitScore();
    }
    
    calculateGrade(percentage) {
        if (percentage >= 90) return 'A';
        if (percentage >= 80) return 'B';
        if (percentage >= 70) return 'C';
        if (percentage >= 60) return 'D';
        return 'F';
    }
    
    resetQuiz() {
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.answers = [];
        
        this.resultsSection.classList.add('d-none');
        this.startSection.classList.remove('d-none');
        
        this.scoreSpan.textContent = '0';
        this.progressBar.style.width = '0%';
        
        // Shuffle questions again
        this.shuffleQuestions();
    }
    
    async submitScore() {
        try {
            const response = await fetch('/api/score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    game: 'quiz',
                    score_data: {
                        score: this.score,
                        total: this.questions.length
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
    new QuizGame();
});
