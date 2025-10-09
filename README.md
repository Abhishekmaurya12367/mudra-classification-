# Mudra Detection Project Setup Guide

This guide will help you set up the complete mudra detection system with frontend and backend integration.

## Project Structure

```
sih3/
├── backend/                 # FastAPI backend server
│   ├── app.py              # Main API application
│   ├── requirements.txt    # Python dependencies
│   ├── start_server.py     # Backend startup script
│   └── README.md          # Backend documentation
├── src/                    # React frontend
│   └── App.tsx            # Main React component
├── ml/                     # Machine learning models
│   └── bharatanatyam-mudra/
│       └── run_for_detecting.ipynb
├── start_project.py        # Project startup script
└── SETUP.md               # This file
```

## Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

## Setup Instructions

### 1. Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Verify model path:**
   Make sure your trained model exists at:
   ```
   ../ml/bharatanatyam-mudra/mudra_classification_project/yolov8_mudra_cls6/weights/best.pt
   ```

4. **Start the backend server:**
   ```bash
   python start_server.py
   ```
   
   The API will be available at `http://localhost:8000`

### 2. Frontend Setup

1. **Install frontend dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   ```
   
   The frontend will be available at `http://localhost:5173`

### 3. Quick Start (Alternative)

Use the project startup script:

```bash
python start_project.py
```

This will start the backend server and provide instructions for starting the frontend.

## Usage

1. **Open your browser** and go to `http://localhost:5173`

2. **Upload an image** containing a mudra gesture

3. **Click "Analyze Mudra"** to get the prediction

4. **View results** showing:
   - Detected mudra name
   - Confidence percentage
   - Top 5 predictions

## API Endpoints

- `GET /` - Welcome message
- `GET /health` - Health check
- `GET /mudras` - List all available mudras
- `POST /predict` - Upload image and get mudra prediction

## Troubleshooting

### Backend Issues

1. **Model not found:**
   - Check the model path in `backend/app.py`
   - Ensure the model file exists

2. **Import errors:**
   - Install all dependencies: `pip install -r requirements.txt`
   - Check Python version (3.8+ required)

3. **Port already in use:**
   - Change the port in `backend/app.py` or `start_server.py`
   - Kill any process using port 8000

### Frontend Issues

1. **CORS errors:**
   - Ensure backend is running on port 8000
   - Check CORS settings in `backend/app.py`

2. **API connection failed:**
   - Verify backend is running: `http://localhost:8000/health`
   - Check browser console for error messages

### General Issues

1. **File upload not working:**
   - Ensure file is an image (JPG, PNG, etc.)
   - Check file size (should be under 10MB)

2. **Slow predictions:**
   - This is normal for the first prediction (model loading)
   - Subsequent predictions should be faster

## Development

### Adding New Features

1. **Backend changes:**
   - Modify `backend/app.py`
   - Server will auto-reload with `--reload` flag

2. **Frontend changes:**
   - Modify `src/App.tsx`
   - React dev server will hot-reload

### Testing the API

You can test the API directly using curl:

```bash
curl -X POST "http://localhost:8000/predict" \
     -H "accept: application/json" \
     -H "Content-Type: multipart/form-data" \
     -F "file=@test_image.jpg"
```

## Support

If you encounter any issues:

1. Check the console logs for error messages
2. Verify all dependencies are installed
3. Ensure both backend and frontend are running
4. Check that the model file exists and is accessible

## Next Steps

- Add video support for mudra detection
- Implement real-time camera detection
- Add mudra descriptions and meanings
- Create a database to store prediction history
- Add user authentication and profiles

