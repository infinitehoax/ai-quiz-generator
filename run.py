#!/usr/bin/env python3
"""
Simple runner script for the Quiz Generator Flask app
"""

if __name__ == '__main__':
    from app import app
    print("Starting AI Quiz Generator...")
    print("Open your browser and go to: http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)