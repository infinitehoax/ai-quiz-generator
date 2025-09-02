from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from openai import OpenAI
import os
import json
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# OpenAI client will be initialized per request

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/generate-quiz', methods=['POST'])
def generate_quiz():
    try:
        data = request.get_json()
        category = data.get('category', '')
        question_count = data.get('questionCount', 5)
        file_content = data.get('fileContent', '')
        
        if not category:
            return jsonify({'error': 'Category is required'}), 400
            
        api_key = os.getenv("OPENROUTER_API_KEY", "")
        if not api_key or api_key == "<OPENROUTER_API_KEY>":
            return jsonify({'error': 'OpenRouter API key not configured. Please set OPENROUTER_API_KEY in your .env file.'}), 500
        
        # Initialize OpenAI client with OpenRouter for this request
        client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=api_key,
        )
        
        # Prepare the system message
        system_message = f"""You are a quiz generator. Generate a quiz with {question_count} multiple-choice questions. 
                           Each question should have 4 options with one correct answer and an explanation.
                           {('Use the provided content as context for the questions.' if file_content else '')}
                           Respond directly with JSON following this schema, and no other text:
                           {{
                             "questions": [
                               {{
                                 "question": "string",
                                 "options": ["string", "string", "string", "string"],
                                 "correctAnswer": 0,
                                 "explanation": "string"
                               }}
                             ]
                           }}"""
        
        # Prepare the user message
        user_message = f"Generate a quiz about {category}."
        if file_content:
            user_message += f"\nHere is the context to use:\n{file_content}"
        
        # Make the API call to OpenRouter
        site_url = os.getenv("SITE_URL", "https://your-app.onrender.com")
        completion = client.chat.completions.create(
            extra_headers={
                "HTTP-Referer": site_url,  # Your site URL
                "X-Title": "AI Quiz Generator",  # Your site title
            },
            extra_body={},
            model="deepseek/deepseek-chat-v3.1:free",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_message}
            ]
        )
        
        # Parse the response
        response_content = completion.choices[0].message.content
        
        # Try to parse JSON from the response
        try:
            quiz_data = json.loads(response_content)
        except json.JSONDecodeError:
            # If direct parsing fails, try to extract JSON from the response
            import re
            json_match = re.search(r'\{.*\}', response_content, re.DOTALL)
            if json_match:
                quiz_data = json.loads(json_match.group())
            else:
                raise ValueError("Could not parse JSON from response")
        
        return jsonify(quiz_data)
        
    except Exception as e:
        print(f"Error generating quiz: {str(e)}")
        return jsonify({'error': f'Failed to generate quiz: {str(e)}'}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    app.run(debug=debug, host='0.0.0.0', port=port)