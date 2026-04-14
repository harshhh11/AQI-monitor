# 🌫️ Real-Time AQI Monitoring System
> College PBL Mini Project | React + Flask + Firebase

---

## 📌 Project Overview

This project simulates a **Real-Time Air Quality Index (AQI) Monitoring System**.
Since we don't have physical sensors, the Flask backend **generates random AQI values**
and stores them in **Firebase Firestore**. The React frontend fetches this data and
displays it as a **live dashboard** with a chart, status labels, and auto-refresh.

---

## 🎯 Problem It Solves

Air pollution is a serious public health issue. Most people don't know the current
air quality in their surroundings. This system provides a **simple, visual dashboard**
that shows AQI in real-time — helping people make informed decisions about going outside.

---

## 🔄 System Flow

```
[Sensor Simulation]     [Flask Backend]      [Firebase]      [React Frontend]
  Random AQI Data  ──►  /add endpoint  ──►  Firestore  ──►  Dashboard UI
  (every click)         stores data          (cloud DB)      chart + status
                        
                        /aqi endpoint  ◄──  Firestore  ◄──  Auto-refresh
                        fetches last 20      reads data       every 5 sec
```

---

## 📁 Folder Structure

```
aqi-project/
├── backend/
│   ├── app.py                          ← Flask app (main)
│   ├── requirements.txt                ← Python dependencies
│   └── serviceAccountKey.json          ← Firebase key (YOU add this)
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                     ← Main dashboard component
│   │   ├── App.css                     ← All styles
│   │   └── main.jsx                    ← React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🧩 Tech Stack

| Technology | Role | Why Used |
|-----------|------|----------|
| **React.js** | Frontend UI | Component-based, fast, industry standard |
| **Recharts** | Graph/Chart | Easy-to-use charting for React |
| **Flask (Python)** | Backend API | Lightweight, simple, great for small projects |
| **Flask-CORS** | Cross-origin | Allows React to call Flask from different port |
| **Firebase Firestore** | Cloud Database | Free tier, real-time, no SQL setup needed |
| **Vite** | React build tool | Fast development server |

---

## ☁️ Firebase Setup (Do This First!)

### Step 1: Create Firebase Project
1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **"Add project"** → Name it `aqi-monitor` → Click Continue
3. Disable Google Analytics (optional) → Click **Create Project**

### Step 2: Enable Firestore
1. In your project, click **Firestore Database** in the left sidebar
2. Click **Create Database**
3. Choose **Start in test mode** (allows read/write without auth)
4. Select a location → Click **Enable**

### Step 3: Get Service Account Key
1. Click the ⚙️ gear icon → **Project Settings**
2. Go to the **Service Accounts** tab
3. Click **"Generate new private key"**
4. A `.json` file will download
5. **Rename it to `serviceAccountKey.json`**
6. **Place it inside the `/backend` folder**

---

## 🛠️ Setup & Run Instructions

### Prerequisites
- Python 3.8+
- Node.js 18+
- npm

---

### ⚙️ Backend Setup (Flask)

```bash
# 1. Navigate to backend folder
cd backend

# 2. (Recommended) Create a virtual environment
python -m venv venv

# On Windows:
venv\Scripts\activate

# On Mac/Linux:
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Make sure serviceAccountKey.json is in this folder

# 5. Run the Flask server
python app.py
```

✅ Flask runs at: `http://localhost:5000`

Test it: Open browser → `http://localhost:5000` → Should see: `{"message": "AQI Backend is running ✅"}`

---

### 💻 Frontend Setup (React)

```bash
# Open a NEW terminal window

# 1. Navigate to frontend folder
cd frontend

# 2. Install dependencies
npm install

# 3. Start the React dev server
npm run dev
```

✅ React runs at: `http://localhost:3000`

---

## 🧪 How to Use the App

1. Open `http://localhost:3000` in your browser
2. Click **"➕ Simulate Sensor Reading"** to generate and store a random AQI value
3. Watch the **dashboard update** with the new value
4. Click a few more times to build up data in the **chart**
5. The dashboard **auto-refreshes every 5 seconds** to simulate real-time monitoring
6. Check your **Firebase Console → Firestore** to see data being stored live!

---

## 📊 AQI Scale Reference

| AQI Range | Status | Meaning |
|-----------|--------|---------|
| 0 – 50 | ✅ Good | Air quality is satisfactory |
| 51 – 100 | 🟡 Moderate | Acceptable, some concern for sensitive people |
| 101 – 150 | 🟠 Unhealthy (Sensitive) | Sensitive groups may be affected |
| 151 – 200 | 🔴 Unhealthy | Everyone may experience effects |
| 201 – 300 | 🟣 Very Unhealthy | Health alert — serious effects |
| 301+ | ⚫ Hazardous | Emergency conditions |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/aqi` | Fetch last 20 AQI readings |
| POST | `/add` | Generate random AQI + store in Firebase |

---

## 🎓 For College Panel Presentation

**What to say:**
> "This project monitors air quality in real-time. The backend simulates sensor data using
> Python Flask, stores it in Firebase cloud database, and the React frontend displays it
> as a live dashboard with charts and status indicators. The system auto-refreshes every
> 5 seconds to simulate real IoT behavior."

**Key points to highlight:**
- Real-world problem: Air pollution monitoring
- Full-stack architecture: Frontend + Backend + Cloud DB
- REST API communication between React and Flask
- Cloud storage with Firebase Firestore
- Data visualization with Recharts
- Auto-refresh simulating real-time behavior

---

## ⚠️ Common Issues

| Problem | Solution |
|---------|----------|
| CORS error in browser | Make sure Flask-CORS is installed and `CORS(app)` is in app.py |
| Firebase auth error | Check `serviceAccountKey.json` is in `/backend` folder |
| Chart not showing | Click "Simulate Sensor Reading" at least 2–3 times first |
| Port already in use | Kill the process using that port or change it in the config |

---

*Built with ❤️ as a College PBL Project*
