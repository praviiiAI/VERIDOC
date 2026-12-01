"""
SQLite Audit History Database Manager
Stores and retrieves historical document verification logs with pre-seeded demo entries.
"""

import sqlite3
import json
import os
from datetime import datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), "veridoc_history.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """
    Initializes database schema and populates pre-seeded audit history records.
    """
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS scan_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT NOT NULL,
                doc_type TEXT NOT NULL,
                risk_score REAL NOT NULL,
                risk_level TEXT NOT NULL,
                checksum_passed INTEGER NOT NULL,
                forensic_score REAL NOT NULL,
                bounding_boxes_json TEXT,
                extracted_fields_json TEXT,
                created_at TEXT NOT NULL
            )
        """)
        
        # Check if table is empty to pre-seed
        cursor.execute("SELECT COUNT(*) FROM scan_history")
        count = cursor.fetchone()[0]
        
        if count == 0:
            now = datetime.now()
            preseeded = [
                (
                    "aadhaar_scan_clean_v1.png",
                    "Aadhaar Card",
                    11.4,
                    "LOW RISK",
                    1,
                    14.2,
                    json.dumps([]),
                    json.dumps([
                        {"name": "Full Name", "value": "Amitav Mukherjee", "confidence": 0.98},
                        {"name": "Document ID Number", "value": "4521 8920 1024", "confidence": 0.99},
                        {"name": "Date of Birth", "value": "11/02/1988", "confidence": 0.96}
                    ]),
                    (now - timedelta(minutes=45)).strftime("%Y-%m-%d %H:%M:%S")
                ),
                (
                    "pan_card_tampered_scan.jpg",
                    "PAN Card",
                    89.6,
                    "HIGH RISK",
                    0,
                    92.1,
                    json.dumps([{"x": 120, "y": 200, "w": 300, "h": 60, "label": "JPEG ELA Error Anomaly", "confidence": 0.96}]),
                    json.dumps([
                        {"name": "Full Name", "value": "Vikram Singh", "confidence": 0.88},
                        {"name": "Document ID Number", "value": "ABCDE9999Z", "confidence": 0.82},
                        {"name": "Date of Birth", "value": "04/09/1982", "confidence": 0.90}
                    ]),
                    (now - timedelta(hours=2, minutes=15)).strftime("%Y-%m-%d %H:%M:%S")
                ),
                (
                    "passport_india_clean.png",
                    "Passport",
                    7.8,
                    "LOW RISK",
                    1,
                    9.5,
                    json.dumps([]),
                    json.dumps([
                        {"name": "Full Name", "value": "Priya Sharma", "confidence": 0.99},
                        {"name": "Document ID Number", "value": "Z1234567", "confidence": 0.99},
                        {"name": "Date of Birth", "value": "28/11/1995", "confidence": 0.97}
                    ]),
                    (now - timedelta(hours=5)).strftime("%Y-%m-%d %H:%M:%S")
                ),
                (
                    "aadhaar_reissue_scan.png",
                    "Aadhaar Card",
                    14.2,
                    "LOW RISK",
                    1,
                    18.0,
                    json.dumps([]),
                    json.dumps([
                        {"name": "Full Name", "value": "Suresh Kumar", "confidence": 0.95},
                        {"name": "Document ID Number", "value": "8899 1122 3345", "confidence": 0.96},
                        {"name": "Date of Birth", "value": "01/01/1975", "confidence": 0.93}
                    ]),
                    (now - timedelta(days=1)).strftime("%Y-%m-%d %H:%M:%S")
                )
            ]
            
            cursor.executemany("""
                INSERT INTO scan_history 
                (filename, doc_type, risk_score, risk_level, checksum_passed, forensic_score, bounding_boxes_json, extracted_fields_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, preseeded)
            conn.commit()

def save_scan(filename: str, result: dict) -> dict:
    """
    Saves a newly analyzed document result to database history.
    """
    breakdown = result["breakdown"]
    checksum_passed = 1 if breakdown["checksum_validation"]["is_valid"] else 0
    created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO scan_history 
            (filename, doc_type, risk_score, risk_level, checksum_passed, forensic_score, bounding_boxes_json, extracted_fields_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            filename,
            result["doc_type"],
            result["overall_risk_score"],
            result["risk_level"],
            checksum_passed,
            breakdown["forensic_score"],
            json.dumps(result["bounding_boxes"]),
            json.dumps(result["extracted_fields"]),
            created_at
        ))
        conn.commit()
        record_id = cursor.lastrowid
        
    return {
        "id": record_id,
        "filename": filename,
        "created_at": created_at
    }

def get_scan_history(limit: int = 50) -> list:
    """
    Retrieves historical scan records ordered by created_at DESC.
    """
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, filename, doc_type, risk_score, risk_level, checksum_passed, forensic_score, bounding_boxes_json, extracted_fields_json, created_at
            FROM scan_history
            ORDER BY id DESC
            LIMIT ?
        """, (limit,))
        
        rows = cursor.fetchall()
        history = []
        for r in rows:
            history.append({
                "id": r["id"],
                "filename": r["filename"],
                "doc_type": r["doc_type"],
                "risk_score": r["risk_score"],
                "risk_level": r["risk_level"],
                "checksum_passed": bool(r["checksum_passed"]),
                "forensic_score": r["forensic_score"],
                "bounding_boxes": json.loads(r["bounding_boxes_json"] or "[]"),
                "extracted_fields": json.loads(r["extracted_fields_json"] or "[]"),
                "created_at": r["created_at"]
            })
        return history
