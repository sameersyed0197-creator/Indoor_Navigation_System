const API_URL = 'https://zlx30n8l-5000.inc1.devtunnels.ms';

class NavigationSystem {
    constructor() {
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.switchCameraBtn = document.getElementById('switchCamera');
        this.status = document.getElementById('status');
        this.instruction = document.getElementById('instruction');
        this.detectionCount = document.getElementById('detectionCount');
        this.fps = document.getElementById('fps');
        this.instructionIcon = document.getElementById('instructionIcon');
        this.systemStatus = document.getElementById('systemStatus');
        this.isRunning = false;
        this.isProcessing = false;
        this.useFrontCamera = false;
        this.animationId = null;
        this.voice = null;
        this.lastSpeakTime = 0;
        this.frameCounter = 0;
        this.fpsStartTime = Date.now();
        
        this.initSpeech();
        this.initEventListeners();
    }
    
    initSpeech() {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            const setVoice = () => {
                const voices = speechSynthesis.getVoices();
                this.voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
            };
            setVoice();
            speechSynthesis.onvoiceschanged = setVoice;
        }
    }
    
    initEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.stopBtn.addEventListener('click', () => this.stop());
        this.switchCameraBtn.addEventListener('click', () => this.switchCamera());
    }
    
    async start() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    facingMode: this.useFrontCamera ? 'user' : 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });
            
            this.video.srcObject = stream;
            this.video.onloadedmetadata = () => {
                this.canvas.width = this.video.videoWidth;
                this.canvas.height = this.video.videoHeight;
                this.drawVideoFrame();
                this.continuousDetection();
            };
            
            this.isRunning = true;
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.switchCameraBtn.style.display = 'block';
            this.status.textContent = '✅ Active';
            this.instruction.textContent = 'Starting detection...';
            this.systemStatus.innerHTML = '<span class="status-dot"></span><span>Active</span>';
            this.fpsStartTime = Date.now();
            this.frameCounter = 0;
            
        } catch (error) {
            this.status.textContent = 'Camera access denied';
            console.error(error);
        }
    }
    
    drawVideoFrame() {
        if (!this.isRunning) return;
        this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
        this.animationId = requestAnimationFrame(() => this.drawVideoFrame());
    }
    
    async continuousDetection() {
        if (!this.isRunning) return;
        
        if (!this.isProcessing) {
            await this.processFrame();
        }
        
        setTimeout(() => this.continuousDetection(), 100);
    }
    
    stop() {
        this.isRunning = false;
        this.isProcessing = false;
        cancelAnimationFrame(this.animationId);
        speechSynthesis.cancel();
        
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
        }
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.switchCameraBtn.style.display = 'none';
        this.status.textContent = 'Stopped';
        this.instruction.textContent = 'Press Start to Begin';
        this.detectionCount.textContent = '0';
        this.fps.textContent = '0';
        this.instructionIcon.textContent = '🚶';
        this.systemStatus.innerHTML = '<span class="status-dot"></span><span>Ready</span>';
    }
    
    async switchCamera() {
        if (!this.isRunning) return;
        this.useFrontCamera = !this.useFrontCamera;
        const wasRunning = this.isRunning;
        this.stop();
        if (wasRunning) await this.start();
    }
    
    async processFrame() {
        if (!this.isRunning || this.isProcessing) return;
        
        this.isProcessing = true;
        const imageData = this.canvas.toDataURL('image/jpeg', 0.7);
        
        try {
            this.status.textContent = 'Detecting...';
            
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 8000);
            
            const response = await fetch(`${API_URL}/detect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData }),
                signal: controller.signal
            });
            
            clearTimeout(timeout);
            const result = await response.json();
            
            if (result.error) {
                this.status.textContent = 'Error';
                this.isProcessing = false;
                return;
            }
            
            this.status.textContent = `✅ ${result.detections} detected`;
            this.detectionCount.textContent = result.detections;
            this.instruction.textContent = result.instruction;
            
            // Update FPS
            this.frameCounter++;
            const elapsed = (Date.now() - this.fpsStartTime) / 1000;
            if (elapsed > 1) {
                this.fps.textContent = (this.frameCounter / elapsed).toFixed(1);
                this.frameCounter = 0;
                this.fpsStartTime = Date.now();
            }
            
            // Update icon
            const inst = result.instruction.toLowerCase();
            if (inst.includes('left')) {
                this.instructionIcon.textContent = '⬅️';
            } else if (inst.includes('right')) {
                this.instructionIcon.textContent = '➡️';
            } else if (inst.includes('stop') || inst.includes('ahead')) {
                this.instructionIcon.textContent = '⛔';
            } else {
                this.instructionIcon.textContent = '⬆️';
            }
            
            // Draw boxes
            if (result.boxes && result.boxes.length > 0) {
                this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
                this.drawBoxes(result.boxes);
            }
            
            // Speak instruction
            this.speak(result.instruction);
            
        } catch (error) {
            if (error.name !== 'AbortError') {
                this.status.textContent = 'Connection error';
                console.error(error);
            }
        }
        
        this.isProcessing = false;
    }
    
    drawBoxes(boxes) {
        boxes.forEach(box => {
            const { x1, y1, x2, y2, label, confidence } = box;
            
            // Draw green box
            this.ctx.strokeStyle = '#00FF00';
            this.ctx.lineWidth = 4;
            this.ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
            
            // Draw label background
            const text = `${label} ${(confidence * 100).toFixed(0)}%`;
            this.ctx.font = 'bold 18px Arial';
            const textWidth = this.ctx.measureText(text).width;
            
            this.ctx.fillStyle = '#00FF00';
            this.ctx.fillRect(x1, y1 - 30, textWidth + 10, 30);
            
            // Draw label text
            this.ctx.fillStyle = '#000000';
            this.ctx.fillText(text, x1 + 5, y1 - 8);
        });
    }
    
    speak(text) {
        if (!('speechSynthesis' in window)) return;
        
        const now = Date.now();
        if (now - this.lastSpeakTime < 2000) return;
        this.lastSpeakTime = now;
        
        speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.3;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        if (this.voice) utterance.voice = this.voice;
        
        speechSynthesis.speak(utterance);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new NavigationSystem();
});
