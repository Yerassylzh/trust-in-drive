# 🚗 AI Car Analysis System

A full-stack application that uses AI models to analyze car images for dirtiness and integrity levels. The system consists of a React frontend and a unified Flask backend that serves two YOLO classification models.

## 📋 Table of Contents

- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)

## ✨ Features

- **Dual AI Analysis**: Simultaneous dirtiness and integrity assessment
- **Weighted Scoring**: Custom formula (zero×100 + one×50 + two×0)
- **Real-time Processing**: Live progress tracking during analysis
- **Drag & Drop Interface**: Easy image upload with visual feedback
- **Responsive Design**: Works on desktop and mobile devices
- **Error Handling**: Comprehensive error management and user feedback

## 🔧 Prerequisites

Before setting up the project, ensure you have the following installed:

### Required Software

- **Python 3.8+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 16+** - [Download Node.js](https://nodejs.org/)
- **Git** - [Download Git](https://git-scm.com/)

### System Requirements

- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 2GB free space
- **OS**: Windows 10+, macOS 10.14+, or Linux

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd trust-in-drive
```

### Step 2: Backend Setup (AI Server)

1. **Navigate to the AI directory:**

   ```bash
   cd ai
   ```

2. **Create a virtual environment (recommended):**

   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install Python dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

4. **Verify model files exist:**
   ```
   ai/
   ├── v1/
   │   ├── dirtiness/
   │   │   ├── runs/classify/train/weights/last.pt  ← Trained model
   │   │   └── yolov8n-cls.pt                      ← Base model
   │   └── integrity/
   │       ├── runs/classify/train/weights/last.pt  ← Trained model
   │       └── yolov8n-cls.pt                      ← Base model
   ```

### Step 3: Frontend Setup

1. **Navigate to the frontend directory:**

   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

## 🏃‍♂️ Running the Application

### Start the Backend Server

**Terminal 1:**

```bash
cd ai
python start_server.py
```

**⚠️ Important:** Wait until you see the following messages before proceeding:

```
INFO:unified_server:Dirtiness model loaded successfully
INFO:unified_server:Integrity model loaded successfully
```

**Expected Output:**

```
🤖 Unified AI Model Server Startup
========================================
🔍 Checking model files...
✅ Dirtiness trained model found
✅ Integrity trained model found
🚀 Starting unified AI server...
==================================================
Server will be available at:
  • Main: http://localhost:5000
  • API: http://localhost:5000/api
  • Health: http://localhost:5000/api/health
==================================================
Press Ctrl+C to stop the server
==================================================
Starting Unified AI Model Server...
✅ Dirtiness model loaded successfully
✅ Integrity model loaded successfully
Server running at http://localhost:5000
```

### Start the Frontend

**Terminal 2:**

```bash
cd frontend
npm run dev
```

**Expected Output:**

```
  VITE v7.1.2  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

## 🌐 Accessing the Application

1. **Open your web browser**
2. **Navigate to:** `http://localhost:5173`
3. **Upload a car image** using drag & drop or file picker
4. **Click "Анализировать"** to start the analysis
5. **View results** with weighted scores and recommendations

## 📡 API Documentation

### Base URL

```
http://localhost:5000
```

### Endpoints

#### Health Check

```http
GET /api/health
```

**Response:**

```json
{
  "status": "healthy",
  "models_loaded": {
    "dirtiness": true,
    "integrity": true
  }
}
```

#### Dirtiness Analysis

```http
POST /api/dirtiness/predict
Content-Type: multipart/form-data

image: [image file]
```

**Response:**

```json
{
  "success": true,
  "model": "dirtiness",
  "score": 85.5,
  "probabilities": {
    "zero": 0.86,
    "one": 0.14,
    "two": 0.01
  }
}
```

#### Integrity Analysis

```http
POST /api/integrity/predict
Content-Type: multipart/form-data

image: [image file]
```

**Response:**

```json
{
  "success": true,
  "model": "integrity",
  "score": 92.3,
  "probabilities": {
    "zero": 0.92,
    "one": 0.08,
    "two": 0.0
  }
}
```

### Scoring Formula

The system uses a weighted scoring formula:

```
Score = prob[zero] × 100 + prob[one] × 50 + prob[two] × 0
```

- **Score Range**: 0-100
- **zero**: Best condition (100 points)
- **one**: Moderate condition (50 points)
- **two**: Poor condition (0 points)

## 📄 License

This project is licensed under the MIT License.

---

**Happy analyzing! 🚗✨**
