from flask import render_template, request, jsonify, redirect, url_for
from app import app, game_scores, game_stats
from game_data import games_data, quiz_questions
import random
import time

@app.route('/')
def index():
    """Landing page with all games"""
    return render_template('index.html', games=games_data, stats=game_stats)

@app.route('/game/<game_name>')
def game(game_name):
    """Individual game pages"""
    if game_name not in games_data:
        return redirect(url_for('index'))
    
    game_info = games_data[game_name]
    template_path = f'games/{game_name}.html'
    
    # Pass quiz questions for quiz game
    if game_name == 'quiz':
        return render_template(template_path, game=game_info, questions=quiz_questions)
    
    return render_template(template_path, game=game_info)

@app.route('/api/score', methods=['POST'])
def submit_score():
    """Submit game score via AJAX"""
    data = request.get_json()
    game_name = data.get('game')
    score_data = data.get('score_data')
    
    if game_name not in game_scores:
        return jsonify({'error': 'Invalid game'}), 400
    
    # Update game statistics
    game_stats[game_name]['plays'] += 1
    
    # Process score based on game type
    if game_name == 'tic_tac_toe':
        result = score_data.get('result')  # 'win', 'lose', 'draw'
        if result == 'win':
            game_stats[game_name]['wins'] += 1
        game_scores[game_name].append({
            'result': result,
            'timestamp': time.time()
        })
    
    elif game_name == 'quiz':
        score = score_data.get('score', 0)
        total = score_data.get('total', 0)
        if score > game_stats[game_name]['high_score']:
            game_stats[game_name]['high_score'] = score
        game_scores[game_name].append({
            'score': score,
            'total': total,
            'percentage': (score / total * 100) if total > 0 else 0,
            'timestamp': time.time()
        })
    
    elif game_name == 'memory':
        moves = score_data.get('moves', 0)
        time_taken = score_data.get('time', 0)
        if moves < game_stats[game_name]['best_moves']:
            game_stats[game_name]['best_moves'] = moves
        if time_taken < game_stats[game_name]['best_time']:
            game_stats[game_name]['best_time'] = time_taken
        game_scores[game_name].append({
            'moves': moves,
            'time': time_taken,
            'timestamp': time.time()
        })
    
    elif game_name == 'snake':
        score = score_data.get('score', 0)
        if score > game_stats[game_name]['high_score']:
            game_stats[game_name]['high_score'] = score
        game_scores[game_name].append({
            'score': score,
            'timestamp': time.time()
        })
    
    elif game_name == 'number_guess':
        attempts = score_data.get('attempts', 0)
        won = score_data.get('won', False)
        if won:
            game_stats[game_name]['wins'] += 1
            if attempts < game_stats[game_name]['best_attempts']:
                game_stats[game_name]['best_attempts'] = attempts
        game_scores[game_name].append({
            'attempts': attempts,
            'won': won,
            'timestamp': time.time()
        })
    
    elif game_name == 'typing_speed':
        wpm = score_data.get('wpm', 0)
        accuracy = score_data.get('accuracy', 0)
        if wpm > game_stats[game_name]['best_wpm']:
            game_stats[game_name]['best_wpm'] = wpm
        if accuracy > game_stats[game_name]['best_accuracy']:
            game_stats[game_name]['best_accuracy'] = accuracy
        game_scores[game_name].append({
            'wpm': wpm,
            'accuracy': accuracy,
            'timestamp': time.time()
        })
    
    return jsonify({'success': True, 'message': 'Score submitted successfully'})

@app.route('/api/leaderboard/<game_name>')
def get_leaderboard(game_name):
    """Get leaderboard for a specific game"""
    if game_name not in game_scores:
        return jsonify({'error': 'Invalid game'}), 400
    
    scores = game_scores[game_name]
    stats = game_stats[game_name]
    
    # Sort scores based on game type
    if game_name == 'quiz' or game_name == 'snake':
        scores = sorted(scores, key=lambda x: x.get('score', 0), reverse=True)[:10]
    elif game_name == 'memory':
        scores = sorted(scores, key=lambda x: (x.get('moves', float('inf')), x.get('time', float('inf'))))[:10]
    elif game_name == 'typing_speed':
        scores = sorted(scores, key=lambda x: x.get('wpm', 0), reverse=True)[:10]
    else:
        scores = scores[-10:]  # Last 10 scores for other games
    
    return jsonify({
        'scores': scores,
        'stats': stats
    })
