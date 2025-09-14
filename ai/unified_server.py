from ultralytics import YOLO
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import tempfile
from werkzeug.utils import secure_filename
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Configuration
UPLOAD_FOLDER = tempfile.gettempdir()
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Global variables for models
dirtiness_model = None
integrity_model = None

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def load_models():
    """Load both AI models"""
    global dirtiness_model, integrity_model
    
    try:
        # Get the directory where this script is located
        script_dir = os.path.dirname(os.path.abspath(__file__))
        
        # Load dirtiness model
        dirtiness_model_path = os.path.join(script_dir, "v1", "dirtiness", "runs", "classify", "train", "weights", "last.pt")
        dirtiness_base_path = os.path.join(script_dir, "v1", "dirtiness", "yolov8n-cls.pt")
        
        if os.path.exists(dirtiness_model_path):
            dirtiness_model = YOLO(dirtiness_model_path)
            logger.info("Dirtiness model loaded successfully")
        else:
            logger.warning(f"Dirtiness model not found at {dirtiness_model_path}")
            # Fallback to base model if trained model not available
            if os.path.exists(dirtiness_base_path):
                dirtiness_model = YOLO(dirtiness_base_path)
                logger.info("Using base dirtiness model")
            else:
                logger.error(f"Base dirtiness model not found at {dirtiness_base_path}")
                dirtiness_model = None
        
        # Load integrity model
        integrity_model_path = os.path.join(script_dir, "v1", "integrity", "runs", "classify", "train", "weights", "last.pt")
        integrity_base_path = os.path.join(script_dir, "v1", "integrity", "yolov8n-cls.pt")
        
        if os.path.exists(integrity_model_path):
            integrity_model = YOLO(integrity_model_path)
            logger.info("Integrity model loaded successfully")
        else:
            logger.warning(f"Integrity model not found at {integrity_model_path}")
            # Fallback to base model if trained model not available
            if os.path.exists(integrity_base_path):
                integrity_model = YOLO(integrity_base_path)
                logger.info("Using base integrity model")
            else:
                logger.error(f"Base integrity model not found at {integrity_base_path}")
                integrity_model = None
            
    except Exception as e:
        logger.error(f"Error loading models: {str(e)}")
        raise e

def predict_with_model(model, filepath, model_name):
    """Generic prediction function for any model"""
    try:
        results = model(filepath)
        probs = results[0].probs
        
        # Get probabilities for each class (zero, one, two)
        prob_zero = float(probs.data[0])  # Class 0
        prob_one = float(probs.data[1])   # Class 1  
        prob_two = float(probs.data[2])   # Class 2
        
        # Calculate weighted score: zero*100 + one*50 + two*0
        weighted_score = prob_zero * 100 + prob_one * 50 + prob_two * 0
        
        response_data = {
            'success': True,
            'model': model_name,
            'score': round(weighted_score, 2),
            'probabilities': {
                'zero': prob_zero,
                'one': prob_one,
                'two': prob_two
            }
        }
        
        return response_data
        
    except Exception as e:
        logger.error(f"Prediction error for {model_name}: {str(e)}")
        raise e

def handle_prediction(model, model_name):
    """Handle image prediction for any model"""
    if model is None:
        return jsonify({'error': f'{model_name.title()} model not loaded'}), 500
    
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400
    
    file = request.files['image']
    if file.filename == '' or not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file type. Allowed: png, jpg, jpeg, gif, bmp'}), 400
    
    filename = secure_filename(file.filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    
    try:
        file.save(filepath)
        response_data = predict_with_model(model, filepath, model_name)
        return jsonify(response_data)
    except Exception as e:
        return jsonify({'error': f'{model_name.title()} prediction failed: {str(e)}'}), 500
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)

@app.route('/api/dirtiness/predict', methods=['POST'])
def predict_dirtiness():
    """Predict dirtiness level of uploaded image"""
    return handle_prediction(dirtiness_model, 'dirtiness')

@app.route('/api/integrity/predict', methods=['POST'])
def predict_integrity():
    """Predict integrity level of uploaded image"""
    return handle_prediction(integrity_model, 'integrity')

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'models_loaded': {
            'dirtiness': dirtiness_model is not None,
            'integrity': integrity_model is not None
        }
    })

@app.route('/api', methods=['GET'])
def api_info():
    """API information endpoint"""
    return jsonify({
        'message': 'Unified AI Model Server',
        'endpoints': {
            '/api/dirtiness/predict': 'POST - Upload image for dirtiness classification',
            '/api/integrity/predict': 'POST - Upload image for integrity classification',
            '/api/health': 'GET - Health check'
        }
    })

@app.route('/', methods=['GET'])
def index():
    """Root endpoint"""
    return jsonify({'message': 'Unified AI Model Server', 'status': 'running'})

if __name__ == '__main__':
    print("Starting Unified AI Model Server...")
    
    # Load models on startup
    try:
        load_models()
        print("✓ Models loaded successfully")
    except Exception as e:
        print(f"✗ Error loading models: {str(e)}")
        print("Server will start but predictions may fail")
    
    print("Server running at http://localhost:5000")
    print("API Documentation: http://localhost:5000/api")
    print("Health Check: http://localhost:5000/api/health")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
