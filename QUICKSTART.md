# ⚡ QUICK START GUIDE

## 🎯 3 Steps to Run Locally

### 1️⃣ Install Dependencies (First time only)
```bash
cd d:\blind-navigation-system\backend
pip install -r requirements.txt
```
⏱️ Takes 5-10 minutes (downloads PyTorch + RT-DETR model)

### 2️⃣ Start Backend
```bash
cd d:\blind-navigation-system
start_backend.bat
```
✅ Backend running on http://localhost:5000

### 3️⃣ Open Frontend
- Open `frontend\index.html` in Chrome/Edge
- Or use VS Code Live Server extension

---

## 📱 Test on Mobile (Port Forwarding)

### Option A: VS Code Dev Tunnels
1. Open VS Code terminal
2. Run: `python backend/app.py`
3. Click "Port: 5000" → "Forward Port"
4. Copy tunnel URL (e.g., https://xxx.devtunnels.ms)
5. Update `script.js` line 1:
   ```javascript
   const API_URL = 'https://xxx.devtunnels.ms';
   ```
6. Open frontend on mobile browser

### Option B: ngrok
1. Download ngrok: https://ngrok.com/download
2. Run: `ngrok http 5000`
3. Copy HTTPS URL
4. Update `script.js` API_URL
5. Access from mobile

---

## 🎮 How to Use

1. Click **"Start Navigation"**
2. Allow camera access
3. Point camera at objects
4. Listen to audio instructions:
   - "Path clear, move forward"
   - "Object on left, turn right"
   - "Object on right, turn left"
   - "Object ahead, stop"

---

## 🔧 Troubleshooting

**Problem: pip install fails**
```bash
python -m pip install --upgrade pip
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
```

**Problem: Camera not working**
- Use Chrome or Edge browser
- Allow camera permissions
- Use HTTPS or localhost only

**Problem: Backend connection failed**
- Check if backend is running (http://localhost:5000/health)
- Check API_URL in script.js matches backend URL
- Disable browser extensions (ad blockers)

**Problem: Slow detection**
- First run downloads model (~100MB)
- Subsequent runs are faster
- Reduce image quality in script.js

---

## 📊 System Requirements

**Minimum:**
- Python 3.8+
- 4GB RAM
- 2GB free disk space
- Webcam/camera

**Recommended:**
- Python 3.10+
- 8GB RAM
- GPU (optional, speeds up detection)

---

## 🎯 What's Next?

✅ **Local Testing** (You are here)
⬜ **Mobile Testing** (Port forwarding)
⬜ **Free Deployment** (Render.com + GitHub Pages)

---

## 💡 Tips

- Keep camera steady for 2-3 seconds
- Good lighting improves detection
- Test with common indoor objects (chair, table, door)
- Adjust detection interval in script.js if needed

---

**Need help?** Check README.md for detailed documentation.
