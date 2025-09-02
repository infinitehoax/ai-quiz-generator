# AI Quiz Generator

A Flask-based web application that generates quizzes using AI through the OpenRouter API.

## Features

- Generate quizzes on any topic
- Support for 5-60 questions
- Upload context files (PDF, TXT) for custom quizzes
- Multiple choice questions with explanations
- Interactive quiz interface
- PDF download functionality
- Math formula support with KaTeX

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Set up your OpenRouter API key:
   - Copy `.env.example` to `.env`
   - Add your OpenRouter API key to the `.env` file

3. Run the application:
```bash
python app.py
```

4. Open your browser and go to `http://localhost:5000`

## Environment Variables

- `OPENROUTER_API_KEY`: Your OpenRouter API key (required)

## Usage

1. Enter a quiz category/topic
2. Select the number of questions (5-60)
3. Optionally upload a context file (PDF or TXT)
4. Click "Generate Quiz" to create your quiz
5. Answer the questions and submit to see results
6. Download the quiz as PDF if needed

## API Endpoints

- `GET /`: Main quiz interface
- `POST /generate-quiz`: Generate a new quiz

## Technologies Used

- Flask (Python web framework)
- OpenAI Python client (for OpenRouter API)
- KaTeX (math rendering)
- PDF.js (PDF file processing)
- Vanilla JavaScript (frontend)

## Deployment on Render

### Quick Deploy Steps

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/ai-quiz-generator.git
   git push -u origin main
   ```

2. **Deploy on Render**:
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click "New" > "Web Service"
   - Connect your GitHub repository
   - Use these settings:
     - **Language**: Python 3
     - **Build Command**: `pip install -r requirements.txt`
     - **Start Command**: `gunicorn app:app`
     - **Python Version**: 3.11.0 (set in Environment Variables)

3. **Set Environment Variables** in Render Dashboard:
   - `OPENROUTER_API_KEY`: Your OpenRouter API key
   - `SITE_URL`: Your Render app URL (e.g., `https://your-app.onrender.com`)
   - `PYTHON_VERSION`: 3.11.0

4. **Deploy**: Click "Create Web Service" and wait for deployment

### Alternative: One-Click Deploy

You can also use the `render.yaml` file included in this repo for infrastructure-as-code deployment.

### Production Considerations

- The app uses Gunicorn as the WSGI server for production
- Environment variables are used for configuration
- CORS is enabled for cross-origin requests
- Error handling is implemented for API failures

## Troubleshooting

### OpenAI Client Error
If you get a `TypeError: Client.__init__() got an unexpected keyword argument 'proxies'`, this is usually due to version conflicts. The app now handles this by:
- Using a compatible OpenAI client version (>=1.12.0)
- Initializing the client per request instead of at startup
- Providing clear error messages for missing API keys

### Common Issues
1. **Missing API Key**: Make sure your environment variables contain `OPENROUTER_API_KEY=your_key_here`
2. **Port Already in Use**: The app now uses the PORT environment variable provided by Render
3. **Dependencies**: All dependencies are listed in `requirements.txt`
4. **Build Failures**: Check that all files are committed to your Git repository

### Local Development vs Production
- **Local**: Uses `.env` file and runs on port 5000
- **Production**: Uses environment variables and Render's assigned port