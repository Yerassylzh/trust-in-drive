#!/usr/bin/env python3
"""
Startup script for the unified AI server
This script handles environment setup and starts the server
"""

import os
import sys
import subprocess
import platform

def check_models():
    """Check if model files exist"""
    print("🔍 Checking model files...")
    
    # Check for trained models
    dirtiness_trained = os.path.exists("./v1/dirtiness/runs/classify/train/weights/last.pt")
    integrity_trained = os.path.exists("./v1/integrity/runs/classify/train/weights/last.pt")
    
    if dirtiness_trained:
        print("✅ Dirtiness trained model found")
    else:
        print("⚠️  Dirtiness trained model not found")
    
    if integrity_trained:
        print("✅ Integrity trained model found")
    else:
        print("⚠️  Integrity trained model not found")
    
    return True

def start_server():
    """Start the unified server"""
    print("🚀 Starting unified AI server...")
    print("=" * 50)
    print("Server will be available at:")
    print("  • Main: http://localhost:5000")
    print("  • API: http://localhost:5000/api")
    print("  • Health: http://localhost:5000/api/health")
    print("=" * 50)
    print("Press Ctrl+C to stop the server")
    print("=" * 50)
    
    try:
        # Import and run the server
        from unified_server import app, load_models
        load_models()
        app.run(debug=True, host='0.0.0.0', port=5000)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Server error: {e}")
        return False
    
    return True

def main():
    """Main startup function"""
    print("🤖 Unified AI Model Server Startup")
    print("=" * 40)
    
    check_models()
    return start_server()

if __name__ == "__main__":
    success = main()
    if not success:
        sys.exit(1)
