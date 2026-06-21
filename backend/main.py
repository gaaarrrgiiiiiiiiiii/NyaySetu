"""
ClaimPilot Backend — FastAPI Application Entry Point
"""

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from dotenv import load_dotenv

from db.database import init_db
from routers import upload, analyze, export, digilocker, tribunal
from demo.router import router as demo_router

load_dotenv()

# ──────────────────────────────────────────────────────────────────────────── #
# App
# ──────────────────────────────────────────────────────────────────────────── #
app = FastAPI(
    title="NyayaSetu API — AI Tribunal for Government Documents",
    description=(
        "NyayaSetu (न्यायसेतु) — Bridge to Justice. "
        "Upload a government document; three AI agents debate it in real-time and deliver a verdict. "
        "Powered by Gemini AI with mock DigiLocker integration."
    ),
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ──────────────────────────────────────────────────────────────────────────── #
# CORS
# ──────────────────────────────────────────────────────────────────────────── #
raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:3000,https://claimpilot.vercel.app",
)
origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ──────────────────────────────────────────────────────────────────────────── #
# Static files (uploaded documents served for debug; remove in prod)
# ──────────────────────────────────────────────────────────────────────────── #
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "./uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# ──────────────────────────────────────────────────────────────────────────── #
# Routers
# ──────────────────────────────────────────────────────────────────────────── #
app.include_router(upload.router, tags=["Upload"])
app.include_router(tribunal.router)           # NyayaSetu Tribunal (primary)
app.include_router(demo_router)               # Demo cases (hackathon)
app.include_router(analyze.router, tags=["Analysis"])  # Legacy — kept for compatibility
app.include_router(export.router, tags=["Export"])
app.include_router(digilocker.router)


# ──────────────────────────────────────────────────────────────────────────── #
# Startup
# ──────────────────────────────────────────────────────────────────────────── #
@app.on_event("startup")
def on_startup():
    """Initialize database on server start."""
    init_db()
    print("[NyayaSetu] Database initialized.")
    print(f"[NyayaSetu] CORS origins: {origins}")


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "NyayaSetu API is running — AI Tribunal for Government Documents.", "docs": "/docs"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
