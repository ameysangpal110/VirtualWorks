from flask import Flask, render_template, request, jsonify
import sqlite3
import urllib.request
import json

app = Flask(__name__)
DB_PATH = 'quotes.db'

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute('CREATE TABLE IF NOT EXISTS quotes_history (id INTEGER PRIMARY KEY, content TEXT, author TEXT)')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/quote', methods=['GET'])
def get_quote():
    try:
        req = urllib.request.Request('https://dummyjson.com/quotes/random')
        req.add_header('User-Agent', 'Mozilla/5.0')
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            content = data.get('quote')
            author = data.get('author')
            
            with sqlite3.connect(DB_PATH) as conn:
                cursor = conn.cursor()
                cursor.execute('INSERT INTO quotes_history (content, author) VALUES (?, ?)', (content, author))
                conn.commit()
                
            return jsonify({'content': content, 'author': author})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT content, author FROM quotes_history ORDER BY id DESC LIMIT 50')
        history = [{'content': row[0], 'author': row[1]} for row in cursor.fetchall()]
        return jsonify(history)

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5004)
