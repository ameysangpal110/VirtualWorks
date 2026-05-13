from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)
DB_PATH = 'notes.db'

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, content TEXT NOT NULL)')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/notes', methods=['GET', 'POST'])
def notes():
    if request.method == 'POST':
        content = request.json.get('content')
        if not content:
            return jsonify({'error': 'Content is required'}), 400
        
        with sqlite3.connect(DB_PATH) as conn:
            cursor = conn.cursor()
            cursor.execute('INSERT INTO notes (content) VALUES (?)', (content,))
            conn.commit()
            return jsonify({'id': cursor.lastrowid, 'content': content}), 201
            
    elif request.method == 'GET':
        with sqlite3.connect(DB_PATH) as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT id, content FROM notes ORDER BY id DESC')
            notes = [{'id': row[0], 'content': row[1]} for row in cursor.fetchall()]
            return jsonify(notes)

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5001)
