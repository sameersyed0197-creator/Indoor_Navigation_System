const API_URL = 'http://localhost:5000';

class NavigationSystem {
    constructor() {
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.flipCameraBtn = document.getElementById('flipCameraBtn');
        this.status = document.getElementById('status');
        this.instruction = document.getElementById('instruction');
        this.detectionCount = document.getElementById('detectionCount');
        this.fps = document.getElementById('fps');
        this.isRunning = false;
        this.isProcessing = false;
        this.isSpeaking = false;
        this.lastInstruction = '';
        this.voice = null;
        this.useFrontCamera = false;
        this.currentBoxes = [];
        
        this.initSpeech();
        this.initEventListeners();
    }
    
    initSpeech() {
        if ('speechSynthesis' in window) {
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
        this.flipCameraBtn.addEventListener('click', () => this.flipCamera());
    }
    
    async start() {
        try {
            console.log('🎥 Requesting camera access...');
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    facingMode: this.useFrontCamera ? 'user' : 'environment',
                    width: { ideal: 1280 }, 
                    height: { ideal: 720 } 
                }
            });
            
            console.log('✅ Camera access granted');
            this.video.srcObject = stream;
            this.video.onloadedmetadata = () => {
                console.log(`📹 Video loaded: ${this.video.videoWidth}x${this.video.videoHeight}`);
                this.canvas.width = this.video.videoWidth;
                this.canvas.height = this.video.videoHeight;
                this.drawLoop();
                this.continuousDetection();
            };
            
            this.isRunning = true;
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.flipCameraBtn.style.display = 'flex';
            this.status.textContent = 'Active';
            
        } catch (error) {
            this.status.textContent = 'Camera denied';
            alert('Camera access denied!');
            console.error('❌ Camera error:', error);
        }
    }
    
    drawLoop() {
        if (!this.isRunning) return;
        
        this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
        
        if (this.currentBoxes.length > 0) {
            this.drawBoxes(this.currentBoxes);
        }
        
        requestAnimationFrame(() => this.drawLoop());
    }
    
    async continuousDetection() {
        if (!this.isRunning) return;
        
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (!this.isProcessing) {
            await this.processFrame();
        }
        setTimeout(() => this.continuousDetection(), 2000);
    }
    
    stop() {
        this.isRunning = false;
        this.isProcessing = false;
        this.isSpeaking = false;
        this.currentBoxes = [];
        speechSynthesis.cancel();
        
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
        }
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.flipCameraBtn.style.display = 'none';
        this.status.textContent = 'Stopped';
        this.instruction.textContent = 'Press Start';
        this.detectionCount.textContent = '0';
        this.fps.textContent = '0';
    }
    
    async flipCamera() {
        this.useFrontCamera = !this.useFrontCamera;
        const wasRunning = this.isRunning;
        this.stop();
        if (wasRunning) {
            await this.start();
        }
    }
    
    async processFrame() {
        if (!this.isRunning || this.isProcessing) {
            console.log('⏭️ Skipping frame - isRunning:', this.isRunning, 'isProcessing:', this.isProcessing);
            return;
        }
        
        this.isProcessing = true;
        
        try {
            const imageData = this.canvas.toDataURL('image/jpeg', 0.3);
            console.log('📤 Sending frame to backend... Size:', Math.round(imageData.length / 1024), 'KB');
            
            const response = await fetch(`${API_URL}/detect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData })
            });
            
            console.log('📥 Response status:', response.status);
            
            if (!response.ok) throw new Error('Network error');
            
            const result = await response.json();
            
            console.log(`✅ Detected ${result.detections} objects`);
            
            this.status.textContent = `${result.detections} detected`;
            this.detectionCount.textContent = result.detections;
            this.instruction.textContent = result.instruction;
            this.fps.textContent = result.fps || '0';
            
            this.currentBoxes = result.boxes || [];
            
            if (result.instruction !== this.lastInstruction) {
                this.speak(result.instruction);
                this.lastInstruction = result.instruction;
            }
            
        } catch (error) {
            this.status.textContent = 'Connection error';
            console.error('❌ Detection error:', error);
        } finally {
            this.isProcessing = false;
        }
    }
    
    drawBoxes(boxes) {
        this.ctx.save();
        
        boxes.forEach(box => {
            const { x1, y1, x2, y2, label, confidence, depth } = box;
            
            const scaleX = this.canvas.width / 640;
            const scaleY = this.canvas.height / 640;
            const sx1 = x1 * scaleX;
            const sy1 = y1 * scaleY;
            const sx2 = x2 * scaleX;
            const sy2 = y2 * scaleY;
            
            let color = '#00FF00';
            if (depth === 'very_close') color = '#FF0000';
            else if (depth === 'close') color = '#FFA500';
            else if (depth === 'near') color = '#FFFF00';
            
            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = 8;
            this.ctx.strokeRect(sx1, sy1, sx2 - sx1, sy2 - sy1);
            
            const text = `${label} ${Math.round(confidence * 100)}%`;
            this.ctx.font = 'bold 28px Arial';
            const textWidth = this.ctx.measureText(text).width;
            
            this.ctx.fillStyle = color;
            this.ctx.fillRect(sx1, sy1 - 40, textWidth + 24, 40);
            
            this.ctx.fillStyle = '#000000';
            this.ctx.fillText(text, sx1 + 12, sy1 - 10);
        });
        
        this.ctx.restore();
    }
    
    speak(text) {
        if (!('speechSynthesis' in window)) return;
        
        speechSynthesis.cancel();
        this.isSpeaking = false;
        
        setTimeout(() => {
            this.isSpeaking = true;
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.1;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            utterance.lang = 'en-US';
            
            if (this.voice) utterance.voice = this.voice;
            
            utterance.onend = () => {
                this.isSpeaking = false;
            };
            utterance.onerror = () => {
                this.isSpeaking = false;
            };
            
            speechSynthesis.speak(utterance);
        }, 100);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new NavigationSystem();
});
