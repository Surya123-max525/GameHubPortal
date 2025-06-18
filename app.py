import os
import logging
from flask import Flask

# Set up logging
logging.basicConfig(level=logging.DEBUG)

# Create the Flask app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "gaming-platform-secret-key")

# In-memory storage for game scores and statistics
game_scores = {
    'tic_tac_toe': [],
    'quiz': [],
    'memory': [],
    'snake': [],
    'number_guess': [],
    'typing_speed': []
}

game_stats = {
    'tic_tac_toe': {'plays': 0, 'wins': 0},
    'quiz': {'plays': 0, 'high_score': 0},
    'memory': {'plays': 0, 'best_time': float('inf'), 'best_moves': float('inf')},
    'snake': {'plays': 0, 'high_score': 0},
    'number_guess': {'plays': 0, 'wins': 0, 'best_attempts': float('inf')},
    'typing_speed': {'plays': 0, 'best_wpm': 0, 'best_accuracy': 0}
}

# Import routes after app creation to avoid circular imports
from routes import *

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
