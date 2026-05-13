from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)
DB_PATH = 'team.db'

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute('CREATE TABLE IF NOT EXISTS members (id INTEGER PRIMARY KEY, name TEXT NOT NULL, is_available BOOLEAN DEFAULT 1)')
        
        cursor = conn.cursor()
        cursor.execute('SELECT COUNT(*) FROM members')
        if cursor.fetchone()[0] == 0:
            initial_members = [('Alice', True), ('Bob', False), ('Charlie', True), ('Diana', False)]
            cursor.executemany('INSERT INTO members (name, is_available) VALUES (?, ?)', initial_members)
        conn.commit()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/members', methods=['GET'])
def get_members():
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT id, name, is_available FROM members ORDER BY id')
        members = [{'id': row[0], 'name': row[1], 'is_available': bool(row[2])} for row in cursor.fetchall()]
        return jsonify(members)

@app.route('/api/members/<int:member_id>/toggle', methods=['POST'])
def toggle_availability(member_id):
    data = request.json
    new_status = data.get('is_available')
    
    if new_status is None:
        return jsonify({'error': 'is_available is required'}), 400

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute('UPDATE members SET is_available = ? WHERE id = ?', (new_status, member_id))
        conn.commit()
        
        return jsonify({'id': member_id, 'is_available': new_status})

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5005)
