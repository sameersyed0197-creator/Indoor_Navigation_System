# 🦯 Blind Navigation System

Minimal indoor navigation system for visually impaired people using RT-DETR object detection.

## 📁 Project Structure
```
blind-navigation-system/
├── backend/
│   ├── app.py              # Flask API server
│   └── requirements.txt    # Python dependencies
└── frontend/
    ├── index.html          # Main UI
    ├── style.css           # Styling
    └── script.js           # Camera & API logic
```

## 🚀 Quick Start

### Step 1: Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Start Backend Server
```bash
python app.py
```
Backend runs on: http://localhost:5000

### Step 3: Open Frontend
```bash
cd frontend
# Open index.html in browser or use Live Server
```

### Step 4: Test System
1. Click "Start Navigation"
2. Allow camera access
3. Point camera at objects
4. Listen to audio instructions

## 🎯 How It Works

1. **Camera** captures frame every 2.5 seconds
2. **Frontend** sends image to backend API
3. **Backend** runs RT-DETR object detection
4. **Navigation logic** determines direction (left/right/forward/stop)
5. **Audio** speaks instruction to user

## 🔧 Port Forwarding (for mobile testing)

### Using VS Code:
1. Install "Port Forward" extension
2. Forward port 5000
3. Access from mobile using tunnel URL

### Using ngrok:
```bash
ngrok http 5000
```
Update `API_URL` in script.js with ngrok URL

## 📊 Features

- ✅ Real-time object detection
- ✅ Audio navigation instructions
- ✅ Visual feedback with bounding boxes
- ✅ Mobile-friendly interface
- ✅ Zero-cost local development

## 🛠️ Tech Stack

**Backend:**
- Flask (API server)
- PyTorch (RT-DETR model)
- OpenCV (image processing)

**Frontend:**
- Vanilla JavaScript
- Web Speech API (audio)
- MediaDevices API (camera)

## 📝 API Endpoints

### POST /detect
Detects objects and returns navigation instruction.

**Request:**
```json
{
  "image": "data:image/jpeg;base64,..."
}
```

**Response:**
```json
{
  "instruction": "Object on left, turn right",
  "detections": 3,
  "processed_image": "data:image/jpeg;base64,..."
}
```

### GET /health
Health check endpoint.

## 🎨 Customization

### Change detection interval (script.js):
```javascript
this.intervalId = setInterval(() => this.processFrame(), 2500); // 2.5 seconds
```

### Change detection threshold (app.py):
```python
if score > 0.5:  # Confidence threshold
```

### Change navigation zones (app.py):
```python
if x_center < frame_width * 0.4:  # Left zone
elif x_center > frame_width * 0.6:  # Right zone
```

## 🐛 Troubleshooting

**Camera not working?**
- Use HTTPS or localhost
- Check browser permissions

**Backend connection failed?**
- Ensure backend is running on port 5000
- Check CORS settings

**Slow detection?**
- First run downloads RT-DETR model (~100MB)
- Reduce image quality in script.js

## 💰 Cost: ₹0 (Zero Rupees)

Everything runs locally for free!

## 📞 Next Steps

1. Test locally ✅
2. Set up port forwarding for mobile testing
3. Deploy to free hosting (Render.com + GitHub Pages)

---
**Built from scratch with minimal code** 🚀
