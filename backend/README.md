# Mudra Detection API

A FastAPI backend service that provides mudra (classical Indian dance gesture) detection using a trained YOLO model.

## Features

- Upload images and get mudra predictions
- Returns top 5 predictions with confidence scores
- CORS enabled for frontend integration
- Health check endpoint
- Interactive API documentation

## Setup

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Verify model path:**
   Make sure the model file exists at:
   ```
   ../ml/bharatanatyam-mudra/mudra_classification_project/yolov8_mudra_cls6/weights/best.pt
   ```

3. **Start the server:**
   ```bash
   python start_server.py
   ```
   
   Or manually:
   ```bash
   uvicorn app:app --host 0.0.0.0 --port 8000 --reload
   ```

## API Endpoints

- `GET /` - Welcome message
- `GET /health` - Health check
- `GET /mudras` - List all available mudras
- `POST /predict` - Upload image and get mudra prediction

## Usage

### Upload an image for mudra detection:

```bash
curl -X POST "http://localhost:8000/predict" \
     -H "accept: application/json" \
     -H "Content-Type: multipart/form-data" \
     -F "file=@your_image.jpg"
```

### Response format:

```json
{
  "success": true,
  "prediction": {
    "mudra": "Anjali",
    "confidence": 0.95,
    "top5": [
      {"rank": 1, "mudra": "Anjali", "confidence": 0.95},
      {"rank": 2, "mudra": "Namaskara", "confidence": 0.03},
      ...
    ]
  },
  "file_info": {
    "filename": "image.jpg",
    "content_type": "image/jpeg",
    "size": 12345
  }
}
```

## Frontend Integration

The API is configured to accept requests from:
- `http://localhost:3000` (React dev server)
- `http://localhost:5173` (Vite dev server)

To integrate with your frontend, make a POST request to `/predict` with a FormData object containing the image file.

## Troubleshooting

1. **Model not found error:**
   - Check that the model path in `app.py` is correct
   - Ensure the model file exists and is accessible

2. **CORS errors:**
   - Add your frontend URL to the `allow_origins` list in `app.py`

3. **Import errors:**
   - Make sure all dependencies are installed: `pip install -r requirements.txt`
   - Check Python version compatibility (3.8+ recommended)

