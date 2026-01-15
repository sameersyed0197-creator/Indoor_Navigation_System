const API_URL = 'https://zlx30n8l-5000.inc1.devtunnels.ms';

class NavigationSystem {
    constructor() {
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.status = document.getElementById('status');
        this.instruction = document.getElementById('instruction');
        this.resultImage = document.getElementById('resultImage');
        this.detectionCount = document.getElementById('detectionCount');
        this.fps = document.getElementById('fps');
        this.instructionIcon = document.getElementById('instructionIcon');
        this.systemStatus = document.getElementById('systemStatus');
        this.startTime = null;
        this.isRunning = false;
        this.intervalId = null;
        this.isProcessing = false;
        this.lastInstruction = '';
        this.frameSkipCount = 0;
        
        // Load voices when available
        if ('speechSynthesis' in window) {
            speechSynthesis.getVoices();
            window.speechSynthesis.onvoiceschanged = () => {
                speechSynthesis.getVoices();
            };
        }
        
        this.initEventListeners();
    }
    
    initEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.stopBtn.addEventListener('click', () => this.stop());
    }
    
    async start() {
        try {
            // Get camera access
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            
            this.video.srcObject = stream;
            this.isRunning = true;
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.status.textContent = '✅ Active - Monitoring environment';
            this.instruction.textContent = 'Scanning for objects...';
            this.systemStatus.innerHTML = '<span class="status-dot"></span><span>Navigation Active</span>';
            this.startTime = Date.now();
            
            // Start processing frames - faster interval
            this.intervalId = setInterval(() => this.processFrame(), 1500);
            
        } catch (error) {
            this.status.textContent = 'Camera access denied';
            console.error(error);
        }
    }
    
    stop() {
        this.isRunning = false;
        clearInterval(this.intervalId);
        
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
        }
        
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.status.textContent = 'System stopped';
        this.instruction.textContent = 'Press Start to Begin Navigation';
        this.detectionCount.textContent = '0';
        this.fps.textContent = '0';
        this.instructionIcon.textContent = '🚶';
        this.systemStatus.innerHTML = '<span class="status-dot"></span><span>System Ready</span>';
    }
    
    async processFrame() {
        if (!this.isRunning || this.isProcessing) return;
        
        this.isProcessing = true;
        
        // Capture frame with lower quality for faster upload
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
        this.ctx.drawImage(this.video, 0, 0);
        
        const imageData = this.canvas.toDataURL('image/jpeg', 0.6);
        
        try {
            this.status.textContent = 'Analyzing...';
            
            // Send to backend
            const response = await fetch(`${API_URL}/detect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData })
            });
            
            const result = await response.json();
            
            if (result.error) {
                this.status.textContent = 'Error: ' + result.error;
                this.isProcessing = false;
                return;
            }
            
            // Update UI
            this.status.textContent = `✅ Detected ${result.detections} objects`;
            this.detectionCount.textContent = result.detections;
            this.instruction.textContent = result.instruction;
            
            // Update instruction icon based on direction
            if (result.instruction.includes('left')) {
                this.instructionIcon.textContent = '⬅️';
            } else if (result.instruction.includes('right')) {
                this.instructionIcon.textContent = '➡️';
            } else if (result.instruction.includes('Stop')) {
                this.instructionIcon.textContent = '⛔';
            } else {
                this.instructionIcon.textContent = '⬆️';
            }
            
            // Calculate FPS
            if (this.startTime) {
                const elapsed = (Date.now() - this.startTime) / 1000;
                const fps = (1 / 1.5).toFixed(1);
                this.fps.textContent = fps;
            }
            
            // Show processed image
            this.resultImage.src = result.processed_image;
            this.resultImage.style.display = 'block';
            
            // Speak only if instruction changed (avoid repetition)
            if (result.instruction !== this.lastInstruction) {
                this.speak(result.instruction);
                this.lastInstruction = result.instruction;
            }
            
        } catch (error) {
            this.status.textContent = 'Connection error';
            console.error(error);
        }
        
        this.isProcessing = false;
    }
    
    speak(text) {
        if ('speechSynthesis' in window) {
            // Cancel any ongoing speech
            speechSynthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            
            // Improved voice settings for clarity
            utterance.rate = 0.9;      // Slower for better clarity
            utterance.pitch = 1.0;     // Natural pitch
            utterance.volume = 1.0;    // Full volume
            utterance.lang = 'en-US';  // Clear English
            
            // Try to use a better voice if available
            const voices = speechSynthesis.getVoices();
            const preferredVoice = voices.find(voice => 
                voice.name.includes('Google') || 
                voice.name.includes('Microsoft') ||
                voice.name.includes('Enhanced')
            );
            
            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }
            
            speechSynthesis.speak(utterance);
        }
    }
}

// Initialize when page loads
window.addEventListener('DOMContentLoaded', () => {
    new NavigationSystem();
});
