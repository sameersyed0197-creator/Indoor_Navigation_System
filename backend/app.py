from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from PIL import Image
import base64
import io
from ultralytics import YOLO

app = Flask(__name__)
CORS(app)

# Load YOLOv8 model - using medium model (works reliably)
model = YOLO('yolov8m.pt')  # Medium model - reliable and accurate
model.fuse()  # Optimize for speed
print("✅ Model loaded successfully!")

# COCO class names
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

# Priority indoor objects (higher confidence threshold for others)
PRIORITY_OBJECTS = {
    'person', 'chair', 'couch', 'bed', 'dining table', 'toilet', 'tv', 'laptop',
    'cell phone', 'bottle', 'cup', 'book', 'clock', 'vase', 'potted plant',
    'backpack', 'handbag', 'suitcase', 'door', 'stairs'
}

# Objects to completely ignore (commonly misdetected)
BLOCKED_OBJECTS = {
    'microwave', 'oven', 'toaster', 'refrigerator', 'sink',  # Kitchen appliances
    'hair drier', 'toothbrush'  # Bathroom items often confused
}

# Minimum confidence thresholds
MIN_CONFIDENCE_PRIORITY = 0.35  # For priority objects
MIN_CONFIDENCE_OTHER = 0.55     # For other objects (stricter)

def get_navigation_instruction(detections, frame_width):
    if not detections:
        return "Path is clear. Move forward."
    
    # Prioritize objects by confidence and priority status
    priority_detections = [d for d in detections if d['name'] in PRIORITY_OBJECTS]
    
    # Use priority objects if available, otherwise use all
    relevant_detections = priority_detections if priority_detections else detections
    
    # Find closest object (largest bbox)
    closest = max(relevant_detections, key=lambda x: x['area'])
    x_center = closest['x_center']
    obj_name = closest['name']
    confidence = closest['confidence']
    
    # Only announce if confidence is reasonable
    if confidence < 0.4:
        return "Path is clear. Move forward."
    
    # Determine direction
    if x_center < frame_width * 0.4:
        return f"{obj_name} detected on your left. Turn right."
    elif x_center > frame_width * 0.6:
        return f"{obj_name} detected on your right. Turn left."
    else:
        return f"{obj_name} ahead. Stop."

@app.route('/detect', methods=['POST'])
def detect():
    try:
        # Get image from request
        data = request.json
        if not data or 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400
            
        image_data = data['image'].split(',')[1]
        image_bytes = base64.b64decode(image_data)
        
        # Convert to PIL Image
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        img_array = np.array(image)
        
        # Resize image for faster processing
        max_size = 640
        h, w = img_array.shape[:2]
        if max(h, w) > max_size:
            scale = max_size / max(h, w)
            new_w, new_h = int(w * scale), int(h * scale)
            img_array = cv2.resize(img_array, (new_w, new_h))
            image = Image.fromarray(img_array)
        
        # Run detection with optimized settings
        results = model(image, conf=0.25, iou=0.5, verbose=False, half=False)
        
        # Process detections
        detections = []
        h, w = img_array.shape[:2]
        
        for result in results:
            boxes = result.boxes
            if boxes is None or len(boxes) == 0:
                continue
                
            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                confidence = float(box.conf[0])
                x_center = (x1 + x2) / 2
                area = (x2 - x1) * (y2 - y1)
                class_id = int(box.cls[0])
                
                # Check if class_id is valid
                if class_id >= len(CLASS_NAMES):
                    continue
                    
                obj_name = CLASS_NAMES[class_id]
                
                # Skip blocked objects entirely
                if obj_name in BLOCKED_OBJECTS:
                    print(f"Blocked: {obj_name} (confidence: {confidence:.2f})")
                    continue
                
                # Apply confidence filtering based on object type
                min_conf = MIN_CONFIDENCE_PRIORITY if obj_name in PRIORITY_OBJECTS else MIN_CONFIDENCE_OTHER
                
                if confidence < min_conf:
                    continue  # Skip low confidence detections
                
                detections.append({
                    'x_center': float(x_center),
                    'area': float(area),
                    'label': class_id,
                    'name': obj_name,
                    'confidence': confidence
                })
                
                # Draw on image with label and confidence
                color = (0, 255, 0) if obj_name in PRIORITY_OBJECTS else (255, 165, 0)
                cv2.rectangle(img_array, (int(x1), int(y1)), (int(x2), int(y2)), color, 2)
                label = f"{obj_name} {confidence:.2f}"
                cv2.putText(img_array, label, (int(x1), int(y1)-10), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
        
        # Get navigation instruction
        instruction = get_navigation_instruction(detections, w)
        
        # Debug info
        print(f"Detected {len(detections)} objects: {[d['name'] for d in detections]}")
        
        # Convert back to base64
        _, buffer = cv2.imencode('.jpg', cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR))
        processed_image = base64.b64encode(buffer).decode('utf-8')
        
        return jsonify({
            'instruction': instruction,
            'detections': len(detections),
            'processed_image': f'data:image/jpeg;base64,{processed_image}'
        })
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
