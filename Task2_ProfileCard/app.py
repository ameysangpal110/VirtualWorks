from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/generate-card', methods=['POST'])
def generate_card():
    data = request.json
    name = data.get('name', 'Anonymous')
    bio = data.get('bio', 'No bio provided.')
    image_url = data.get('imageUrl', 'https://via.placeholder.com/150')
    
    formatted_data = {
        'name': name.title(),
        'bio': bio,
        'imageUrl': image_url
    }
    return jsonify(formatted_data)

if __name__ == '__main__':
    app.run(debug=True, port=5002)
