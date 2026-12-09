# TruthLens – AI Image Authenticity Detector

> **Important Advisory & Limitation**:
> Deep-learning image detection is probabilistic. No classifier can guarantee that an image is authentic or AI-generated, especially for images from generators or editing methods not represented in its training data. TruthLens provides empirical feature analysis and Grad-CAM activation mapping to aid human forensic evaluation, but never asserts 100% certainty.

TruthLens is a local, privacy-preserving deep-learning system designed to detect whether an image is **REAL**, **AI GENERATED**, or **MANIPULATED** (edited/spliced), with an automated **UNCERTAIN** fallback when statistical confidence is below configurable thresholds.

**Zero External APIs**: TruthLens operates entirely on local hardware using a fine-tuned Convolutional Neural Network (CNN) backbone with Transfer Learning (EfficientNet-B4 / Xception) and Grad-CAM explainability. No image is ever uploaded to Gemini, OpenAI, Google Vision, or any third-party cloud.

---

## Project Structure

```text
truthlens/
├── backend/
│   ├── app.py                      # Flask REST API server
│   ├── models/
│   │   ├── detector.py             # EfficientNet-B4 / Xception CNN Transfer Learning model
│   │   ├── train.py                # PyTorch training, validation, early stopping & checkpointing
│   │   ├── predict.py              # Inference pipeline, thresholding, and prediction
│   │   ├── preprocess.py           # Standardized normalization, center cropping & tensor conversion
│   │   └── explainability.py       # Grad-CAM activation heatmap generation & overlay
│   ├── dataset/
│   │   ├── dataset.py              # PyTorch Dataset loader & class balancing
│   │   ├── download_samples.py     # Directory scaffolding & smoke-test generator
│   │   └── README.md               # Dataset organization guide
│   └── utils/
│       └── metrics.py              # Accuracy, Precision, Recall, F1, Confusion Matrix
├── trained_models/
│   ├── truthlens_model.pth         # PyTorch trained weights checkpoint
│   └── truthlens_model_info.json   # Model hyperparameter & benchmark metadata
├── src/                            # Full-stack React + Tailwind UI
├── server.ts                       # Integrated Full-Stack Express Server (Port 3000)
├── requirements.txt                # Python backend dependencies
└── README.md
```

---

## Running on Windows

### 1. Create and Activate Virtual Environment
Open **PowerShell** or **Command Prompt** in the project root:

```cmd
python -m venv venv
venv\Scripts\activate
```

### 2. Install Python Dependencies
```cmd
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Prepare the Dataset
Create the directory structure and optional initial test images:
```cmd
python backend/dataset/download_samples.py
```
Place your genuine datasets into:
- `dataset/train/real/`
- `dataset/train/ai_generated/`
- `dataset/train/manipulated/`
- `dataset/validation/...`
- `dataset/test/...`

### 4. Train the Deep Learning Model
Run fine-tuning with progressive transfer learning:
```cmd
python backend/models/train.py --dataset dataset --backbone efficientnet_b4 --epochs 25 --batch-size 16 --lr 0.0003
```
This saves the trained checkpoint to `trained_models/truthlens_model.pth` and records benchmark metrics in `trained_models/truthlens_model_info.json`.

### 5. Start the Python Backend
```cmd
python backend/app.py
```
The API starts at `http://localhost:5000`.

### 6. Start the React Frontend & Full-Stack Server
In a separate terminal:
```cmd
npm install
npm run dev
```
Open your browser to `http://localhost:3000`.

---

## Running on Linux / macOS

```bash
# 1. Setup virtual environment
python3 -m venv venv
source venv/bin/activate

# 2. Install requirements
pip install -r requirements.txt

# 3. Setup dataset & train
python3 backend/dataset/download_samples.py
python3 backend/models/train.py --epochs 25

# 4. Start Python backend
python3 backend/app.py

# 5. In second terminal, run Node frontend
npm install
npm run dev
```

---

## Model Architecture & Pipeline

```text
User Uploaded Image
       ↓
Input Validation (MIME, Dimensions, Format)
       ↓
Image Preprocessing (380x380, RGB, Center Crop, ImageNet Normalization)
       ↓
EfficientNet-B4 / Xception Convolutional Backbone
       ↓
High-Level Feature Map Extraction
       ↓
Transfer Learning Classification Head (Dropout 0.35 + SiLU + Linear 512 + Linear 3)
       ↓
Softmax Probability Distribution (Real, AI Generated, Manipulated)
       ↓
Confidence Evaluation vs Configurable Uncertainty Threshold (default: 0.60)
       ↓
Grad-CAM Gradient Backpropagation & Heatmap Synthesis
       ↓
Interactive Frontend Forensic Dashboard
```

---

## API Reference

### `POST /api/analyze`
Accepts `image` (multipart) or `image_base64` (JSON) and optional `uncertainty_threshold` (float 0.30 - 0.99).
Returns:
```json
{
  "prediction": "AI_GENERATED",
  "confidence": 0.914,
  "uncertainty_threshold": 0.60,
  "probabilities": {
    "real": 0.038,
    "ai_generated": 0.914,
    "manipulated": 0.048
  },
  "gradcam_overlay": "data:image/jpeg;base64,...",
  "image_meta": {
    "width": 1024,
    "height": 1024,
    "format": "JPEG"
  },
  "processing_time_ms": 78.4,
  "model_version": "v1.2.0-efficientnet-b4"
}
```

### `GET /api/model-info`
Returns model metadata, backbone specs, training image volume, and class labels.

### `GET /api/metrics`
Returns accuracy, precision, recall, F1-score, and confusion matrix from the trained model.

### `GET /api/history`
Returns local analysis history.
