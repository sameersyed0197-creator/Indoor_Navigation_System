# 🚀 Deploy to Hugging Face Spaces

## Step-by-Step Guide

### 1. Prepare Repository

```bash
cd blind-navigation-system

# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Blind Navigation System with YOLOv8"
```

### 2. Push to GitHub

```bash
# Create repo on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/blind-navigation-system.git
git branch -M main
git push -u origin main
```

### 3. Create Hugging Face Space

1. Go to https://huggingface.co/spaces
2. Click **"Create new Space"**
3. Fill in:
   - **Space name**: `blind-navigation-system`
   - **License**: MIT
   - **SDK**: Docker
   - **Hardware**: GPU (T4 small) - FREE!
4. Click **"Create Space"**

### 4. Connect GitHub to Hugging Face

**Option A: Direct Upload**
1. In your Space, click **"Files"**
2. Upload all files from your project
3. Make sure `README_HF.md` is renamed to `README.md`

**Option B: Git Push (Recommended)**
```bash
# Add HF remote
git remote add hf https://huggingface.co/spaces/YOUR_USERNAME/blind-navigation-system

# Push to HF
git push hf main
```

### 5. Configure Space

In your Space settings:
- **SDK**: Docker
- **Hardware**: GPU (T4 small)
- **Port**: 5000
- **Public**: Yes

### 6. Wait for Build

- Build takes 5-10 minutes
- Check logs for any errors
- Once built, your app will be live!

### 7. Access Your App

Your app will be available at:
```
https://huggingface.co/spaces/YOUR_USERNAME/blind-navigation-system
```

## 🎯 Expected Performance on HF Spaces

| Metric | Local (Your CPU) | HF Spaces (GPU) |
|--------|------------------|-----------------|
| FPS | 3-5 | 30-60 |
| Detection Time | 300-500ms | 15-30ms |
| Latency | High | Low |
| Cost | Free | Free |

## 🐛 Troubleshooting

**Build fails?**
- Check Dockerfile syntax
- Ensure requirements.txt is correct
- Check logs in Space settings

**App doesn't start?**
- Verify port 5000 is exposed
- Check app.py runs without errors
- Review Space logs

**Camera not working?**
- HF Spaces requires HTTPS (automatic)
- Browser will ask for camera permission
- Use mobile for better camera access

## 📝 Important Notes

1. **Model File**: Make sure `yolov8n.pt` or `yolov8n_finetuned.pt` is in the repo
2. **File Size**: Keep repo under 500MB
3. **GPU**: Free T4 GPU is always available
4. **Uptime**: Space sleeps after 48h inactivity, wakes on access

## 🎉 Success!

Once deployed, share your Space URL with anyone! They'll get GPU-accelerated detection at 30-60 FPS! 🚀

## 📞 Need Help?

- HF Docs: https://huggingface.co/docs/hub/spaces
- Community: https://discuss.huggingface.co/
