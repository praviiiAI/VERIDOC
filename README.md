# VeriDoc · Unified Single-URL Application

VeriDoc combines the **React Frontend** and **FastAPI AI Backend** into a single URL.

## 🚀 Unified Access URL

| Service | Unified URL | Description |
| :--- | :--- | :--- |
| **Combined App (UI + Backend)** | **[http://localhost:8000](http://localhost:8000)** | Full VeriDoc application interface & analysis pipeline |
| **API Documentation** | **[http://localhost:8000/docs](http://localhost:8000/docs)** | Interactive Swagger UI API documentation |
| **System Health Check** | **[http://localhost:8000/api/health](http://localhost:8000/api/health)** | Real-time health status endpoint |

---

## 🏃 Quick Start (One Command)

### Option 1: Double-click or run `start.bat`
```cmd
start.bat
```
This automatically verifies the frontend build, starts the backend, and opens **http://localhost:8000** in your browser.

### Option 2: Run via Terminal
```powershell
# 1. Build the frontend (one-time or after UI changes)
cd frontend
npm run build
cd ..

# 2. Start the unified server
cd backend
.\venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

---

## 🛠️ How It Works
1. **Frontend**: Built into static production assets (`frontend/dist`).
2. **Backend**: FastAPI mounts `dist/` at the root `/` and serves all assets and single-page application routes while hosting all `/api/...` screening endpoints simultaneously on the same port (`8000`).
3. **No CORS / Separate Ports Needed**: The frontend and backend share the identical origin (`http://localhost:8000`).
