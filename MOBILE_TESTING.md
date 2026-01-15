# 📱 MOBILE TESTING - PORT FORWARDING GUIDE

## Method 1: VS Code Dev Tunnels (EASIEST) ⭐

### Step 1: Start Backend
```powershell
cd d:\blind-navigation-system\backend
python app.py
```

### Step 2: Create Tunnel in VS Code
1. Open VS Code
2. Click **"Ports"** tab (bottom panel, next to Terminal)
3. You'll see port **5000** listed
4. Right-click on port 5000
5. Select **"Port Visibility"** → **"Public"**
6. Copy the **Forwarded Address** (looks like: `https://xxx-5000.app.github.dev`)

### Step 3: Update Frontend
Open `frontend\script.js` and change line 1:
```javascript
const API_URL = 'https://YOUR-TUNNEL-URL-HERE';
```

Example:
```javascript
const API_URL = 'https://abc123-5000.app.github.dev';
```

### Step 4: Test on Mobile
1. Open `frontend\index.html` on your computer
2. Get the file URL (e.g., `file:///d:/blind-navigation-system/frontend/index.html`)
3. Or host frontend on GitHub Pages / Netlify
4. Open on mobile browser
5. Click "Start Navigation"

---

## Method 2: ngrok (ALTERNATIVE)

### Step 1: Download ngrok
```powershell
# Download from: https://ngrok.com/download
# Or use chocolatey:
choco install ngrok
```

### Step 2: Start Backend
```powershell
cd d:\blind-navigation-system\backend
python app.py
```

### Step 3: Start ngrok (New Terminal)
```powershell
ngrok http 5000
```

### Step 4: Copy URL
You'll see:
```
Forwarding    https://abc123.ngrok.io -> http://localhost:5000
```

Copy the HTTPS URL: `https://abc123.ngrok.io`

### Step 5: Update Frontend
In `frontend\script.js` line 1:
```javascript
const API_URL = 'https://abc123.ngrok.io';
```

### Step 6: Test on Mobile
Open frontend on mobile browser

---

## Method 3: Local Network (SAME WIFI)

### Step 1: Find Your IP
```powershell
ipconfig
```
Look for **IPv4 Address** (e.g., `192.168.1.100`)

### Step 2: Update Frontend
In `frontend\script.js`:
```javascript
const API_URL = 'http://192.168.1.100:5000';
```

### Step 3: Allow Firewall
```powershell
# Run as Administrator
netsh advfirewall firewall add rule name="Flask" dir=in action=allow protocol=TCP localport=5000
```

### Step 4: Test on Mobile
- Connect mobile to SAME WiFi
- Open `http://192.168.1.100:5000/health` in mobile browser
- Should see: `{"status":"ok"}`
- Then open frontend

---

## 🚀 QUICK START (VS Code Method)

### 1. Backend Running?
```powershell
python backend\app.py
```

### 2. Open VS Code Ports Tab
- Bottom panel → "Ports"
- Right-click port 5000 → "Public"
- Copy forwarded address

### 3. Update script.js
```javascript
const API_URL = 'https://your-tunnel-url';
```

### 4. Host Frontend (Choose One):

**Option A: GitHub Pages (Best)**
```bash
cd frontend
git init
git add .
git commit -m "Deploy"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/navigation-frontend.git
git push -u origin main

# Enable Pages in repo settings
# URL: https://YOUR_USERNAME.github.io/navigation-frontend
```

**Option B: Netlify Drop**
1. Go to https://app.netlify.com/drop
2. Drag `frontend` folder
3. Get instant URL

**Option C: Local File**
- Open `frontend\index.html` in Chrome
- Copy the file URL
- Send to mobile (WhatsApp/Email)
- Open on mobile

---

## 📱 TESTING CHECKLIST

### Before Testing:
- [ ] Backend running (`python app.py`)
- [ ] Port forwarding active (VS Code/ngrok)
- [ ] Frontend updated with tunnel URL
- [ ] Mobile on internet (WiFi/4G)
- [ ] Camera permissions ready

### During Testing:
- [ ] Open frontend URL on mobile
- [ ] Click "Start Navigation"
- [ ] Allow camera access
- [ ] Point at objects
- [ ] Listen to audio
- [ ] Check detection boxes
- [ ] Test different objects

### Common Issues:
- **CORS Error**: Make sure backend has CORS enabled (already done)
- **Camera not working**: Use HTTPS (tunnel provides this)
- **Slow response**: Normal on mobile, ~2-3 seconds
- **No audio**: Check mobile volume and browser permissions

---

## 🎯 RECOMMENDED SETUP

**For Quick Testing:**
1. VS Code Dev Tunnels (port forwarding)
2. Open `frontend\index.html` locally
3. Update API_URL in script.js
4. Send file URL to mobile

**For Client Demo:**
1. VS Code Dev Tunnels (backend)
2. Netlify Drop (frontend)
3. Professional URLs for both
4. Easy to share and demo

---

## 💡 PRO TIPS

### Keep Tunnel Active:
- VS Code tunnels stay active while VS Code is open
- ngrok free tier: 2 hours, then restart

### Better Mobile Experience:
- Use rear camera (better quality)
- Good lighting helps
- Hold phone steady
- 1-2 meters from objects

### Debugging:
- Check backend console for errors
- Open mobile browser console (Chrome DevTools)
- Test `/health` endpoint first

---

## 🔧 TROUBLESHOOTING

### Tunnel Not Working:
```powershell
# VS Code: Restart port forwarding
# ngrok: Restart ngrok http 5000
```

### CORS Errors:
Backend already has CORS enabled, but if issues:
```python
# In app.py, CORS is already set to allow all origins
CORS(app)  # Already there
```

### Mobile Camera Not Working:
- Must use HTTPS (tunnels provide this)
- Allow camera permissions
- Use Chrome/Safari on mobile

### Slow on Mobile:
- Normal, mobile processing is slower
- Already optimized (640px resize)
- Consider reducing to 480px for faster response

---

## 📞 NEED HELP?

**Check these:**
1. Backend running? (`python app.py`)
2. Tunnel active? (VS Code Ports tab)
3. API_URL updated? (script.js line 1)
4. Mobile on internet? (WiFi/4G)
5. HTTPS URL? (Required for camera)

**Still stuck?**
- Check backend console for errors
- Test `/health` endpoint
- Try different browser on mobile

---

**Ready to test on mobile!** 📱🚀
