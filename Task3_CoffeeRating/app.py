from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)
DB_PATH = 'coffee.db'

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute('CREATE TABLE IF NOT EXISTS coffees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, votes INTEGER DEFAULT 0)')
        
        cursor = conn.cursor()
        cursor.execute('SELECT COUNT(*) FROM coffees')
        if cursor.fetchone()[0] == 0:
            initial_coffees = [('Espresso', 0), ('Latte', 0), ('Cappuccino', 0), ('Americano', 0), ('Mocha', 0)]
            cursor.executemany('INSERT INTO coffees (name, votes) VALUES (?, ?)', initial_coffees)
        conn.commit()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/coffees', methods=['GET'])
def get_coffees():
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT id, name, votes FROM coffees ORDER BY votes DESC')
        coffees = [{'id': row[0], 'name': row[1], 'votes': row[2]} for row in cursor.fetchall()]
        return jsonify(coffees)

@app.route('/api/vote/<int:coffee_id>', methods=['POST'])
def vote(coffee_id):
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute('UPDATE coffees SET votes = votes + 1 WHERE id = ?', (coffee_id,))
        conn.commit()
        
        cursor.execute('SELECT id, name, votes FROM coffees WHERE id = ?', (coffee_id,))
        row = cursor.fetchone()
        if row:
            return jsonify({'id': row[0], 'name': row[1], 'votes': row[2]})
        return jsonify({'error': 'Coffee not found'}), 404

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5003)
