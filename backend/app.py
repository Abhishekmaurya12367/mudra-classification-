from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import cv2
import numpy as np
from ultralytics import YOLO
import os
from pathlib import Path
import tempfile
import shutil

app = FastAPI(title="Mudra Detection API", version="1.0.0")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # Add your frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mudra class names (same as in the notebook)
MUDRA_NAMES = [
    'Alapadmam', 'Anjali', 'Aralam', 'Ardhachandran', 'Ardhapathaka', 'Berunda', 'Bramaram', 'Chakra', 'Chandrakala', 'Chaturam', 'Garuda',
    'Hamsapaksha', 'Hamsasyam', 'Kangulam', 'Kapith', 'Kapotham', 'Karkatta', 'Kartariswastika', 'Katakamukha_1', 'Katakamukha_2',
    'Katakamukha_3', 'Katakavardhana', 'Katrimukha', 'Khatva', 'Kilaka', 'Kurma', 'Matsya', 'Mayura', 'Mrigasirsha', 'Mukulam', 'Mushti',
    'Nagabandha', 'Padmakosha', 'Pasha', 'Pathaka', 'Pushpaputa', 'Sakata', 'Samputa', 'Sarpasirsha', 'Shanka', 'Shivalinga',
    'Shukatundam', 'Sikharam', 'Simhamukham', 'Suchi', 'Swastikam', 'Tamarachudam', 'Tripathaka', 'Trishulam', 'Varaha'
]

# Load the model
MODEL_PATH = r"../ml/bharatanatyam-mudra/mudra_classification_project/yolov8_mudra_cls6/weights/best.pt"

# Check if model exists
if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")

model = YOLO(MODEL_PATH)

@app.get("/")
async def root():
    return {"message": "Mudra Detection API is running!"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model_loaded": True}

@app.post("/predict")
async def predict_mudra(file: UploadFile = File(...)):
    """
    Predict mudra from uploaded image
    """
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp_file:
            shutil.copyfileobj(file.file, tmp_file)
            tmp_path = tmp_file.name
        
        try:
            # Read image
            image = cv2.imread(tmp_path)
            if image is None:
                raise HTTPException(status_code=400, detail="Could not read image file")
            
            # Convert BGR to RGB
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            # Run prediction
            results = model.predict(image_rgb, save=False)
            
            if not results or len(results) == 0:
                raise HTTPException(status_code=500, detail="Model prediction failed")
            
            result = results[0]
            
            # Get prediction results
            pred_idx = result.probs.top1
            pred_label = MUDRA_NAMES[pred_idx]
            pred_conf = result.probs.top1conf.item()
            
            # Get top 5 predictions for additional context
            top5_indices = result.probs.top5
            top5_confidences = result.probs.top5conf.cpu().numpy()
            
            top5_predictions = []
            for i, (idx, conf) in enumerate(zip(top5_indices, top5_confidences)):
                top5_predictions.append({
                    "rank": i + 1,
                    "mudra": MUDRA_NAMES[idx],
                    "confidence": float(conf)
                })
            
            return JSONResponse(content={
                "success": True,
                "prediction": {
                    "mudra": pred_label,
                    "confidence": pred_conf,
                    "top5": top5_predictions
                },
                "file_info": {
                    "filename": file.filename,
                    "content_type": file.content_type,
                    "size": file.size
                }
            })
            
        finally:
            # Clean up temporary file
            os.unlink(tmp_path)
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.get("/mudras")
async def get_mudra_list():
    """
    Get list of all available mudras
    """
    return {"mudras": MUDRA_NAMES}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

