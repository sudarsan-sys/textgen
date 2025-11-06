# AI Text Generation Web Application

A modern web application for generating text using AI models, featuring a clean interface, multiple writing modes, and various output options.

## Features

- **Multiple Writing Modes**: Blog, Story, Poem, Code, Social Media, Email
- **Tone Selection**: Formal, Casual, Humorous, Professional, and more
- **Real-time Preview**: See your generated text with markdown formatting
- **History**: Save and revisit your previous generations
- **Dark Mode**: Easy on the eyes in low-light environments
- **Responsive Design**: Works on desktop and mobile devices
- **Export Options**: Copy to clipboard or download as text file

## Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```

3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will be available at `http://localhost:8000`

### Frontend Setup

1. In a new terminal, navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install the required Node.js packages:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```
   The frontend will be available at `http://localhost:3000`

## Using the Application

1. Enter your prompt in the text area
2. Select your preferred writing mode and tone
3. Adjust the generation parameters (length, temperature, etc.)
4. Click "Generate" to create your text
5. View the output in the preview panel
6. Use the toolbar to copy or download the generated text

## Customizing the Model

To use your own trained model:

1. Update the `MODEL_NAME` in `backend/main.py` to point to your model
2. Make sure your model is compatible with the Hugging Face `AutoModelForCausalLM` class
3. Restart the backend server after making changes

## Deployment

### Backend

For production deployment, consider using:
- Gunicorn + Uvicorn for the ASGI server
- Nginx as a reverse proxy
- Environment variables for configuration

### Frontend

To create a production build:
```bash
cd frontend
npm run build
```

Serve the `build` directory using a static file server like Nginx or deploy to platforms like Vercel or Netlify.

## License

This project is open source and available under the [MIT License](LICENSE).
