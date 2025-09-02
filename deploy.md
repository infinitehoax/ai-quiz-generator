# Deployment Guide for AI Quiz Generator

## Step-by-Step Render Deployment

### 1. Prepare Your Repository

First, make sure all your files are ready:

```bash
# Check that all files are present
ls -la
# Should see: app.py, requirements.txt, templates/, static/, render.yaml, Procfile, runtime.txt
```

### 2. Create GitHub Repository

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - AI Quiz Generator"

# Create main branch
git branch -M main

# Add your GitHub repository (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/ai-quiz-generator.git

# Push to GitHub
git push -u origin main
```

### 3. Deploy on Render

1. **Go to Render**: Visit [dashboard.render.com](https://dashboard.render.com)

2. **Create New Web Service**:
   - Click "New" → "Web Service"
   - Connect your GitHub account if not already connected
   - Select your `ai-quiz-generator` repository

3. **Configure Service**:
   - **Name**: `ai-quiz-generator` (or your preferred name)
   - **Language**: Python 3
   - **Branch**: main
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`

4. **Set Environment Variables**:
   - Click "Advanced" → "Add Environment Variable"
   - Add these variables:
     ```
     OPENROUTER_API_KEY = your_actual_api_key_here
     SITE_URL = https://your-app-name.onrender.com
     PYTHON_VERSION = 3.11.0
     ```

5. **Deploy**:
   - Click "Create Web Service"
   - Wait for the build to complete (usually 2-5 minutes)

### 4. Test Your Deployment

Once deployed, your app will be available at: `https://your-app-name.onrender.com`

Test the following:
- [ ] Homepage loads correctly
- [ ] Can enter a quiz category
- [ ] Quiz generation works
- [ ] File upload works (if needed)

### 5. Update Your App

For future updates:

```bash
# Make your changes
git add .
git commit -m "Your update message"
git push origin main
```

Render will automatically redeploy when you push to the main branch.

## Troubleshooting Deployment

### Build Fails
- Check that `requirements.txt` is correct
- Ensure all files are committed to Git
- Check build logs in Render dashboard

### App Won't Start
- Verify the start command: `gunicorn app:app`
- Check that `app.py` has the Flask app named `app`
- Review application logs in Render dashboard

### API Errors
- Verify `OPENROUTER_API_KEY` is set correctly
- Check that the API key is valid
- Ensure `SITE_URL` matches your Render app URL

### Static Files Not Loading
- Verify `static/` and `templates/` folders are in your repository
- Check that Flask is configured to serve static files correctly

## Free Tier Limitations

Render's free tier includes:
- 750 hours/month of runtime
- Apps sleep after 15 minutes of inactivity
- Cold start delay when waking up

For production use, consider upgrading to a paid plan for better performance and uptime.