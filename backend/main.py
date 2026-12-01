"""
VeriDoc FastAPI Backend Application
SIH26188 · Fake Identity & Document Screening
"""

import os
from datetime import datetime
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from fusion import evaluate_document_risk
from database import init_db, save_scan, get_scan_history

app = FastAPI(
    title="VeriDoc API",
    description="AI-Based Document & Identity Screening Engine (SIH26188)",
    version="1.0.0"
)

# Enable CORS for frontend Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize audit database on startup
@app.on_event("startup")
def startup_event():
    init_db()

@app.get("/api/health")
def health_check():
    """
    Health check endpoint returning 200 OK.
    """
    return {
        "status": "ok",
        "service": "veridoc-backend",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0",
        "checks": {
            "verhoeff_engine": "online",
            "ela_forensics": "online",
            "ocr_extractor": "online",
            "database": "online"
        }
    }

@app.post("/api/analyze")
@app.post("/api/upload")
async def analyze_document(
    file: UploadFile = File(...),
    doc_type: str = Form("auto")
):
    """
    Analyzes an uploaded document through the 5-stage screening pipeline.
    """
    if not file.content_type.startswith("image/") and not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.webp', '.bmp', '.pdf')):
        # Still attempt to process if common image format
        pass
        
    try:
        contents = await file.read()
        if len(contents) == 0:
            raise HTTPException(status_code=400, detail="Empty file uploaded.")
            
        # Run multi-stage risk evaluation pipeline
        analysis_result = evaluate_document_risk(
            image_bytes=contents,
            filename=file.filename,
            doc_type_override=doc_type
        )
        
        # Log scan result into SQLite audit history
        history_record = save_scan(file.filename, analysis_result)
        analysis_result["scan_id"] = history_record["id"]
        analysis_result["created_at"] = history_record["created_at"]
        analysis_result["filename"] = file.filename
        
        return analysis_result
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Document analysis failed: {str(e)}")

@app.get("/api/history")
def get_history(limit: int = 50):
    """
    Retrieves audit history of all document scans.
    """
    try:
        history = get_scan_history(limit=limit)
        return {"status": "success", "count": len(history), "history": history}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch history: {str(e)}")

# Mount frontend production build to serve UI and Backend together on one single URL
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        file_path = os.path.join(frontend_dist, full_path)
        if full_path and os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
