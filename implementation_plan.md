# Platform Expansion Plan: NyayaSetu v2.0

Turning the hackathon MVP into a full-fledged, transparent platform requires expanding our architecture from a simple monolith into a well-defined microservice workflow, adding Auth, and building a "Transparency Center."

Here is the proposed architecture, microservices breakdown, and end-to-end workflow.

---

## 1. Authentication & User Management
To make it a "full website," we need persistence across sessions.
- **Implementation:** NextAuth.js (or Clerk) integrated into the Next.js frontend.
- **Auth Methods:** Mock "Aadhaar / DigiLocker Login" (for hackathon purposes) + standard Email/Password.
- **Impact:** Citizens get a personal dashboard (`/dashboard`) where they can view past claims, track current status, and see their discovered estate assets.

## 2. Transparency & Audit Logging
Since we are using autonomous agents (Advocate, Auditor, Judge), we must avoid the "AI Black Box" problem.
- **Implementation:** 
  - Add a new `audit_logs` table in SQLite (`db/database.py`).
  - Every time an agent runs, it logs its input prompt, output reasoning, confidence score, and timestamp to the DB.
- **Frontend Impact:** A new **Transparency Center** (`/claim/[id]/audit`) for every claim. Users can click to see the exact legal arguments the Advocate used and the exact rules the Auditor flagged. 

## 3. Microservices Architecture
We will break the system down into specialized, scalable services:

1. **Frontend App (Next.js)**
   - Handles UI, Auth, and Client-Side PII Redaction (WASM).
2. **Gateway API (FastAPI - Main)**
   - Routes requests, handles database CRUD (claims, users), and manages file uploads.
3. **Tribunal Orchestrator Service (Python)**
   - The core AI engine. Manages the parallel execution of the Advocate, Auditor, and Judge agents using Gemini.
4. **Knowledge / RAG Service (Python + Vector DB)**
   - Holds embedded legal documents (Indian Inheritance Law, EPFO circulars). The Tribunal Service queries this microservice for legal context before making decisions.
5. **Discovery & Privacy Service (Node.js)**
   - Simulates the DigiLocker/Account Aggregator asset discovery graph.

---

## 4. End-to-End User Workflow

1. **Login & Privacy Gate:** Citizen logs in via Mock DigiLocker. 
2. **Upload & Redaction:** Citizen uploads a claim document (e.g., EPF Death Claim). The **Client-Side WASM Engine** masks Aadhaar and PAN numbers in the browser.
3. **Submission:** Clean document hits the **Gateway API**, which saves it to the DB and triggers the Tribunal.
4. **Context Gathering:** Tribunal Service asks the **Knowledge Service** for relevant EPFO rules based on the document type.
5. **AI Debate:** Advocate and Auditor run in parallel, followed by the Judge. 
6. **Audit Logging:** The exact reasoning of all three agents is immutably written to the `audit_logs` table.
7. **Verdict & Remediation:** Citizen receives the verdict on the frontend. If "NEEDS CORRECTION," they get a step-by-step fix-it plan.
8. **Transparency Check:** Citizen clicks "View Tribunal Logs" to see the full, transparent audit trail of *why* the AI made its decision.

> [!IMPORTANT]
> **Hackathon Feasibility Note:** Building 5 separate microservice repos right now is overkill for a local demo. Instead, we can build a **"Logical Microservice" architecture** within our current repo — separating the code into distinct modules (Auth, Audit, RAG, Tribunal) that *could* be split into microservices later, but run together for easy local testing today.

## Open Questions for You

1. **Auth Provider:** Would you prefer to use a real auth provider like NextAuth/Clerk, or just build a slick "Mock DigiLocker Login" screen that sets a local session (often better for live hackathon demos so judges don't have to create real accounts)?
2. **Transparency Center:** Should we build the Audit Log database + UI view as the very next step? This directly answers the "transparency" requirement.

Please review this expanded architecture. If approved, I will start by implementing the **Mock Auth Dashboard** and the **Audit Logging** system!
