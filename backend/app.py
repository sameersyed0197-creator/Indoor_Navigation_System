from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from PIL import Image
import base64
import io
from ultralytics import YOLO
import time

app = Flask(__name__)
CORS(app)

# Load YOLOv8 nano model for speed
model = YOLO('yolov8n.pt')
model.fuse()
print("✅ YOLOv8 Nano Model Loaded - Ready for continuous detection")

CLASS_NAMES = [
    'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck', 'boat',
    'traffic light', 'fire hydrant', 'stop sign', 'parking meter', 'bench', 'bird', 'cat',
    'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'backpack',
    'umbrella', 'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball',
    'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket',
    'bottle', 'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple',
    'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair',
    'couch', 'potted plant', 'bed', 'dining table', 'toilet', 'tv', 'laptop', 'mouse',
    'keyboard', 'cell phone', 'microwave', 'oven', 'toaster', 'sink', 'refrigerator', 'book',
    'clock', 'vase', 'scissors', 'teddy bear', 'hair drier', 'toothbrush'
]

# Priority objects for indoor navigation
PRIORITY = {
    'person', 'chair', 'couch', 'bed', 'dining table', 'tv', 
    'laptop', 'bottle', 'cup', 'book', 'backpack', 'handbag', 
    'potted plant', 'bench', 'suitcase'
}

def get_clear_instruction(detections, w, h):
    """Generate clear, actionable navigation commands"""
    if not detections:
        return "Path clear. Move forward."
    
    # Find closest object (largest area)
    closest = max(detections, key=lambda x: x['area'])
    x_center = closest['x_center']
    y_center = closest['y_center']
    name = closest['name']
    conf = closest['confidence']
    area_percent = (closest['area'] / (w * h)) * 100
    
    # Distance estimation based on area
    if area_percent > 30:
        distance = "very close"
    elif area_percent > 15:
        distance = "close"
    else:
        distance = "ahead"
    
    # Direction determination (3 zones)
    if x_center < w * 0.35:
        direction = "on your left"
        action = "Turn right"
    elif x_center > w * 0.65:
        direction = "on your right"
        action = "Turn left"
    else:
        direction = "directly ahead"
        action = "Stop"
    
    # Build clear command
    if area_percent > 20:
        return f"{action}! {name.capitalize()} {distance} {direction}."
    else:
        return f"{name.capitalize()} {direction}. {action}."

@app.route('/detect', methods=['POST'])
def detect():
    start_time = time.time()
    
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400
            
        # Decode image
        image_data = data['image'].split(',')[1]
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        img_array = np.array(image)
        
        # Resize for optimal performance
        h, w = img_array.shape[:2]
        target_size = 640
        if max(h, w) > target_size:
            scale = target_size / max(h, w)
            new_w, new_h = int(w * scale), int(h * scale)
            img_array = cv2.resize(img_array, (new_w, new_h))
            h, w = new_h, new_w
        
        # Run YOLO detection with optimized parameters
        results = model(
            img_array,
            conf=0.45,      # Good confidence threshold
            iou=0.4,        # Aggressive NMS for clean boxes
            verbose=False,
            max_det=15,     # Limit detections
            half=False
        )
        
        detections = []
        boxes_data = []
        
        for result in results:
            if result.boxes is None or len(result.boxes) == 0:
                continue
                
            for box in result.boxes:
                x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                confidence = float(box.conf[0])
                class_id = int(box.cls[0])
                
                if class_id >= len(CLASS_NAMES):
                    continue
                    
                obj_name = CLASS_NAMES[class_id]
                
                # Apply confidence filtering
                min_conf = 0.45 if obj_name in PRIORITY else 0.60
                if confidence < min_conf:
                    continue
                
                x_center = (x1 + x2) / 2
                y_center = (y1 + y2) / 2
                area = (x2 - x1) * (y2 - y1)
                
                detections.append({
                    'x_center': float(x_center),
                    'y_center': float(y_center),
                    'area': float(area),
                    'name': obj_name,
                    'confidence': confidence
                })
                
                # Store box data for frontend drawing
                boxes_data.append({
                    'x1': int(x1),
                    'y1': int(y1),
                    'x2': int(x2),
                    'y2': int(y2),
                    'label': obj_name,
                    'confidence': confidence
                })
        
        # Generate clear instruction
        instruction = get_clear_instruction(detections, w, h)
        
        # Calculate processing time
        process_time = time.time() - start_time
        fps = 1 / process_time if process_time > 0 else 0
        
        print(f"✅ Detected {len(detections)} objects in {process_time:.3f}s | FPS: {fps:.1f}")
        
        return jsonify({
            'instruction': instruction,
            'detections': len(detections),
            'boxes': boxes_data,
            'fps': f'{fps:.1f}',
            'process_time': f'{process_time:.3f}s'
        })
        
    except Exception as e:
        print(f"❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model': 'YOLOv8n',
        'mode': 'continuous_detection'
    })

if __name__ == '__main__':
    print("🚀 Starting Flask server in production mode...")
    print("📡 Continuous detection enabled")
    print("🎯 Confidence threshold: 0.45 (priority) / 0.60 (others)")
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
