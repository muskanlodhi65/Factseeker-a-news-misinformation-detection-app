from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import json
import time
import random

# Import our upgraded agents
from src.rag.detector import MisinformationDetector
from src.rag.retriever import RAGRetriever
from src.rag.llm_verifier import LLMVerifier
from src.utils.config import Config

app = FastAPI(title="FactSeeker AI Agent Bridge")

# Enable CORS for React Dev Server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Persistent JSON Database path
DB_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "alerts_db.json")

# Lazy initialize agents to speed up API startup
detector = None
retriever = None
verifier = None

def get_detector():
    global detector
    if detector is None:
        detector = MisinformationDetector()
    return detector

def get_retriever():
    global retriever
    if retriever is None:
        retriever = RAGRetriever()
    return retriever

def get_verifier():
    global verifier
    if verifier is None:
        verifier = LLMVerifier()
    return verifier

def load_alerts() -> list:
    if os.path.exists(DB_FILE):
        try:
            with open(DB_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"Error reading local DB: {e}")
            return []
    return []

def save_alerts(alerts: list):
    try:
        with open(DB_FILE, "w", encoding="utf-8") as f:
            json.dump(alerts, f, indent=4)
    except Exception as e:
        print(f"Error saving to local DB: {e}")

# Populate some initial alerts if the DB is empty
if not os.path.exists(DB_FILE) or len(load_alerts()) == 0:
    initial_alerts = [
        {
            "id": "1",
            "title": "High-Risk Medical Misinformation",
            "description": "Viral post claiming that drinking tea cures cancer 100% guaranteed in just three hours.",
            "severity": "high",
            "platform": "WhatsApp",
            "timestamp": "10 min ago",
            "status": "new",
            "confidence": 80,
            "verdict": "FALSE",
            "explanation": "No medical evidence supports that tea cures cancer. Standard treatments undergo rigorous clinical trials."
        },
        {
            "id": "2",
            "title": "Flat Earth Theory Flagged",
            "description": "Conspiracy claims asserting the moon landing was staged and the Earth is flat.",
            "severity": "medium",
            "platform": "Twitter/X",
            "timestamp": "1 hour ago",
            "status": "acknowledged",
            "confidence": 75,
            "verdict": "FALSE",
            "explanation": "Scientific evidence and satellite imagery confirm the Earth is round and Neil Armstrong walked on the Moon."
        }
    ]
    save_alerts(initial_alerts)

class ScanRequest(BaseModel):
    content: str
    platform: str = "Web UI"

class StatusUpdateRequest(BaseModel):
    status: str  # "new", "acknowledged", "resolved"

@app.get("/api/alerts")
def get_alerts():
    return load_alerts()

@app.get("/api/stats")
def get_stats():
    alerts = load_alerts()
    high_count = sum(1 for a in alerts if a.get("severity") == "high")
    med_count = sum(1 for a in alerts if a.get("severity") == "medium")
    new_count = sum(1 for a in alerts if a.get("status") == "new")
    resolved_count = sum(1 for a in alerts if a.get("status") == "resolved")
    
    # Calculate simulated scanned count (starts at 50 + len(alerts))
    scanned_count = 50 + len(alerts)
    
    # Simulated average confidence
    avg_conf = int(sum(a.get("confidence", 80) for a in alerts) / len(alerts)) if alerts else 92

    return {
        "totalScanned": scanned_count,
        "flagged": len(alerts),
        "highPriority": high_count,
        "mediumPriority": med_count,
        "newAlerts": new_count,
        "resolved": resolved_count,
        "avgConfidence": avg_conf
    }

@app.post("/api/scan")
def scan_claim(req: ScanRequest):
    content = req.content.strip()
    if not content:
        raise HTTPException(status_code=400, detail="Content cannot be empty.")
        
    print(f"\n--- FastAPI API Triggered: Scanning Claim ---")
    
    # 1. Run Detector
    det = get_detector()
    det_res = det.detect(content)
    score = det_res["confidence"]
    
    # 2. If not flagged, return early
    if not det_res["flagged"]:
        return {
            "flagged": False,
            "verdict": "Likely True",
            "confidence": int(score * 100),
            "explanation": "Our NLP classification models did not detect any strong indicators of misinformation or conspiracies in this statement."
        }
        
    # 3. If flagged, run Dynamic Retriever
    ret = get_retriever()
    evidence = ret.retrieve(content, k=2)
    
    # 4. Run LLM Verifier
    ver = get_verifier()
    ver_res = ver.verify_claim(content, evidence)
    
    # 5. Create new alert
    new_id = str(int(time.time() * 1000))
    severity = "high" if score > 0.78 else "medium"
    
    alert = {
        "id": new_id,
        "title": f"Flagged: {content[:35]}...",
        "description": content,
        "severity": severity,
        "platform": req.platform,
        "timestamp": "Just now",
        "status": "new",
        "confidence": int(score * 100),
        "verdict": ver_res["verdict"],
        "explanation": ver_res["explanation"]
    }
    
    # 6. Save in JSON DB
    alerts = load_alerts()
    alerts.insert(0, alert)
    save_alerts(alerts)
    
    return {
        "flagged": True,
        "alert": alert
    }

@app.post("/api/alerts/{alert_id}/status")
def update_alert_status(alert_id: str, req: StatusUpdateRequest):
    alerts = load_alerts()
    for alert in alerts:
        if alert.get("id") == alert_id:
            alert["status"] = req.status
            save_alerts(alerts)
            return alert
    raise HTTPException(status_code=404, detail="Alert not found")

@app.post("/api/alerts/clear")
def clear_alerts():
    save_alerts([])
    return {"message": "Alerts cleared"}
