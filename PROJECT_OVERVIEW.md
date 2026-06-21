# ClaimPilot - Project Overview

## What is ClaimPilot?
ClaimPilot is an AI-powered document-to-action assistant designed to simplify complex Indian government and financial processes. Navigating bureaucracy can be confusing, especially when figuring out what forms to fill and what attachments are required. 

ClaimPilot aims to bridge this gap. By leveraging local OCR (Optical Character Recognition) and advanced AI (Google Gemini), the system automatically analyzes uploaded forms to determine exactly what the user is trying to accomplish, identifies missing supporting documents, and provides a clear, personalized, step-by-step action plan.

## Project Aims
- **Simplify Bureaucracy:** Turn confusing government/financial forms into simple, actionable steps.
- **Reduce Rejections:** Catch missing attachments (like Aadhaar, PAN, cancelled cheques) *before* the user submits the form.
- **Automate Guidance:** Provide instant, tailored advice that would otherwise require speaking to a clerk or agent.

## How it Works (The Flow)
From the user's perspective, the flow is incredibly simple: **The user uploads a document, and that's it!** The system handles all the heavy lifting behind the scenes.

Behind the scenes, the backend processes the document through several specialized API routes:

### 1. Document Upload (`POST /upload/`)
- Accepts PDF or Image files.
- Extracts text using **PaddleOCR** (with Google Vision as a fallback).
- Saves the file and the extracted raw text to a local SQLite database.
- Returns a unique `file_id`.

### 2. AI Analysis (`GET /analyze/{file_id}`)
- **Classification:** Sends the raw OCR text to the Gemini AI to determine the document type (e.g., EPF Claim, Insurance Claim).
- **Extraction:** Asks the AI to read the document to see what supporting documents the user actually attached or mentioned.
- **Gap Analysis:** Compares the *extracted* attachments against the system's *Knowledge Base* to find missing documents.
- **Action Planner:** Uses Gemini to generate a personalized, 1-6 step action plan detailing exactly what the user needs to do next, where to submit it, and what documents to gather.

### 3. PDF Export (`GET /export/{file_id}`)
- Generates a polished PDF report of the personalized action plan and missing documents so the user can print it or save it for reference.

## Knowledge Base Limitations
As a proof-of-concept, the system currently only has a **few knowledge bases added** in the `backend/knowledge/` folder (such as EPF Claims, Insurance Claims, and Scholarships). 

However, the architecture is highly scalable. Supporting a completely new type of government form is as simple as adding a new JSON file to the knowledge directory with the required documents and submission authority—no code changes required!
