For CodeQuest, I would optimize ClaimPilot around one principle:

> **Build one thing extremely well: "Upload a document → get a personalized action plan."**

Do not attempt:

* Government integrations
* Live form submission
* Account creation
* Complex workflows
* Multi-agent systems
* Mobile apps

Those can be shown as future roadmap.

Your MVP should feel complete while remaining achievable in 48 hours.

---

# 1. Product Vision

## One-Line Pitch

**ClaimPilot is an AI-powered document-to-action assistant that transforms complex forms, claims, and official documents into clear step-by-step action plans.**

---

# Core User Journey

```text
Upload Document

↓

AI Understands Document

↓

Extracts Information

↓

Checks Requirements

↓

Identifies Missing Items

↓

Generates Action Plan

↓

User Downloads Checklist
```

---

# Example Demo

User uploads:

```text
EPF Death Claim Form
```

Output:

```text
Document Type:
EPF Death Claim

Purpose:
Claim provident fund after death

Required Documents:
✓ Death Certificate
✓ Aadhaar
✓ Bank Passbook
✓ PAN

Missing:
✗ PAN

Estimated Processing Time:
15-20 Days

Next Steps:
1. Collect PAN
2. Attach bank passbook
3. Submit claim
```

This is your entire demo.

Nothing more.

---

# 2. Technical Architecture

```text
Frontend (Next.js)

↓

Backend API (FastAPI)

↓

OCR Service

↓

AI Extraction Layer

↓

Knowledge Base

↓

Action Plan Generator

↓

Response JSON

↓

Frontend Dashboard
```

---

# 3. Tech Stack

## Frontend

### Framework

Next.js 15

Why:

* Fast development
* Excellent UI
* Easy deployment

---

### UI Library

ShadCN

Why:

* Professional appearance
* Ready-made components

---

### Styling

Tailwind CSS

---

### State Management

Zustand

Simple and lightweight.

---

# Backend

### Framework

FastAPI

Why:

* Easy AI integration
* Fast development
* Great documentation

---

### Server

Uvicorn

---

# AI Layer

### OCR

Option 1 (Recommended)

Google Vision API

Pros:

* Extremely accurate
* Easy integration

Cons:

* Paid after limits

---

Option 2

PaddleOCR

Pros:

* Free

Cons:

* Slightly more setup

---

### LLM

Recommended:

[OpenAI GPT-4o-mini](https://platform.openai.com?utm_source=chatgpt.com)

Why:

* Cheap
* Reliable
* Great extraction

Alternative:

[Gemini 2.5 Flash](https://ai.google.dev?utm_source=chatgpt.com)

---

# Database

For Hackathon:

SQLite

Do NOT use PostgreSQL.

You don't need it.

---

# Deployment

Frontend:

[Vercel](https://vercel.com?utm_source=chatgpt.com)

Backend:

[Render](https://render.com?utm_source=chatgpt.com)

---

# 4. System Components

---

## Module 1

Document Upload

### Features

* Drag and drop
* PDF support
* Image support

Accepted:

```text
pdf
png
jpg
jpeg
```

---

## Module 2

OCR Engine

Purpose:

Convert document into text.

Example:

```text
EPF Form 10D

Applicant Name:
Rahul Kumar

Required Documents:
PAN
Aadhaar
```

---

## Module 3

Document Classification

Input:

OCR Text

Output:

```json
{
  "type": "EPF Claim Form"
}
```

Possible Types:

```text
EPF Claim
Insurance Claim
Scholarship Form
Medical Reimbursement
Government Scheme
Unknown
```

---

## Module 4

Information Extraction

Extract:

```json
{
  "document_type": "...",
  "purpose": "...",
  "required_documents": [],
  "deadline": "...",
  "authority": "...",
  "processing_time": "..."
}
```

---

## Module 5

Knowledge Base

This is critical.

Do NOT depend entirely on LLM.

Create:

```json
{
  "epf_claim": {
    "required_documents": [
      "aadhaar",
      "pan",
      "bank_passbook"
    ]
  }
}
```

Store locally.

---

## Module 6

Missing Document Checker

User uploads:

```text
Aadhaar
Bank Passbook
```

System checks:

```text
PAN Missing
```

---

## Module 7

Action Plan Generator

Generates:

```text
STEP 1

Upload PAN

STEP 2

Verify Aadhaar

STEP 3

Submit Claim
```

---

## Module 8

Checklist Generator

Produces:

```text
✓ Aadhaar

✓ Bank Passbook

✗ PAN
```

---

## Module 9

Export Report

Generate PDF.

User downloads.

---

# 5. AI Prompts

Create fixed prompts.

Never let GPT freestyle.

Example:

```text
You are a document analysis assistant.

Extract:

1. Document Type
2. Purpose
3. Required Documents
4. Authority
5. Deadline

Return JSON only.
```

---

# 6. Development Phases

---

# Phase 1

Day 1 Morning

Foundation

### Tasks

Frontend:

* Create upload page

Backend:

* Setup FastAPI

AI:

* Setup OCR

Deliverable:

```text
Upload → OCR Text
```

Working.

---

# Phase 2

Day 1 Afternoon

Classification

Tasks:

* Document type detection
* GPT extraction

Deliverable:

```text
Upload → Document Summary
```

---

# Phase 3

Day 1 Night

Knowledge Base

Build:

```text
EPF
Scholarship
Insurance
Medical Claim
```

Knowledge library.

Deliverable:

```text
Summary + Requirements
```

---

# Phase 4

Day 2 Morning

Action Generator

Build:

```text
Missing Documents

Checklist

Roadmap
```

Deliverable:

Complete workflow.

---

# Phase 5

Day 2 Afternoon

Dashboard

Display:

```text
Document Type

Required Docs

Missing Docs

Action Plan
```

Beautiful UI.

---

# Phase 6

Day 2 Night

Export

Generate:

PDF Report

---

# Phase 7

Day 3

Polish

Add:

* animations
* loading screens
* branding
* screenshots

---

# 7. Team Division

## Member 1

Frontend Lead

* Next.js
* Dashboard
* Components

---

## Member 2

Frontend Support

* Uploads
* PDF report UI
* UX

---

## Member 3

Backend Lead

* FastAPI
* APIs
* File handling

---

## Member 4

AI Engineer

* OCR
* GPT prompts
* Extraction

---

## Member 5

Product Lead

* Knowledge Base
* Demo
* Slides
* Deployment

---

# 8. Demo Script

### 0-20 sec

Problem

```text
People struggle to understand forms.
```

---

### 20-40 sec

Upload document.

---

### 40-60 sec

AI analyzes.

Loading animation.

---

### 60-80 sec

Results:

```text
Document Type

Requirements

Missing Documents

Roadmap
```

---

### 80-90 sec

Download action plan.

---

# 9. Future Roadmap (Do Not Build)

Mention only.

### V2

* Government APIs
* Form autofill
* Voice assistant
* Regional languages

### V3

* Submission automation
* Claim tracking
* Benefit recommendation engine

---

# Final MVP Scope

If I were the tech lead, the **exact hackathon scope** would be:

✅ Upload PDF/Image
✅ OCR extraction
✅ AI document understanding
✅ Requirement detection
✅ Missing document detection
✅ Personalized checklist
✅ Downloadable action plan PDF

Everything else stays on the roadmap.

That scope is realistic for 5 people, looks startup-grade, demonstrates AI meaningfully, and can be executed with high confidence before CodeQuest judging.
