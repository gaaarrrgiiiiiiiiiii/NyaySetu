# ClaimPilot 🧭

> **Upload a document → get a personalized action plan.**

ClaimPilot is an AI-powered document assistant that transforms complex Indian government forms and claims into clear, step-by-step action plans. Built for CodeQuest.

---

## Quick Start

### Backend

```bash
cd backend

# Copy env file
cp .env.example .env
# Add your OPENAI_API_KEY to .env

# Create virtual environment
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies (note: paddlepaddle is optional, can remove if slow)
pip install -r requirements.txt

# Start server
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### Frontend

```bash
cd frontend

# Install dependencies (already done if bootstrapped)
npm install

# Start dev server
npm run dev
```

App available at: http://localhost:3000

---

## What It Does

1. **Upload** — Drag & drop a PDF or image of any official form
2. **OCR** — Extracts text using Google Vision API or PaddleOCR
3. **Classify** — GPT-4o-mini identifies the document type
4. **Extract** — Pulls key info: purpose, authority, required documents
5. **Gap Analysis** — Compares against curated knowledge base → finds missing docs
6. **Action Plan** — GPT-4o-mini generates personalized steps
7. **PDF Export** — Download a formatted report with checklist + plan

---

## Supported Document Types

| Type | Description |
|---|---|
| EPF / PF Claim | Provident fund withdrawal or death claim |
| Insurance Claim | Health, life, vehicle, property claims |
| Scholarship | Educational grants and scholarships |
| Medical Reimbursement | Hospital expense reimbursement |
| Government Scheme | Welfare schemes, subsidies |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, Tailwind CSS, Zustand |
| Backend | FastAPI, Uvicorn |
| OCR | Google Vision API / PaddleOCR |
| AI | OpenAI GPT-4o-mini |
| Database | SQLite |
| PDF | ReportLab |
| Deploy | Vercel + Render |

---

## Environment Variables

**Backend (`backend/.env`):**
```
OPENAI_API_KEY=sk-...
USE_GOOGLE_VISION=false
SQLITE_DB_PATH=./claimpilot.db
UPLOAD_DIR=./uploads
CORS_ORIGINS=http://localhost:3000
```

**Frontend (`frontend/.env.local`):**
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload` | Upload document file |
| POST | `/analyze/{session_id}` | Run full AI pipeline |
| GET | `/session/{session_id}` | Fetch cached result |
| GET | `/export/{session_id}` | Download PDF report |

---

## Project Structure

```
ClaimPilot/
├── backend/
│   ├── main.py                  # FastAPI app
│   ├── routers/                 # API endpoints
│   ├── services/                # Business logic + AI
│   ├── knowledge/               # Document type JSON files
│   ├── models/                  # Pydantic schemas
│   └── db/                      # SQLite helpers
└── frontend/
    ├── app/                     # Next.js App Router pages
    ├── components/              # UI components
    ├── store/                   # Zustand state
    └── lib/                     # API client + types
```

---

Built with ❤️ for CodeQuest 2026
