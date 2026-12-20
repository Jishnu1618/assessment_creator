# 🎓 EduAi - Premium Full-Stack AI Assignment & Question Paper Builder

EduAi is a state-of-the-art educational platform designed to empower teachers by instantly generating high-fidelity, highly customized, and multilingual question papers matching strict grading rubrics.

Featuring a beautiful, modern glassmorphic interface, EduAi leverages cutting-edge LLMs (Gemini 2.5 Flash), persistent data storage (MongoDB), real-time generation feedback (WebSockets), and an intelligent high-availability queuing bypass.

---

## ✨ Solution Uniqueness & Novelty (Beyond Basic Requirements)

While the assignment required a standard implementation of the Figma designs and a basic queuing system, this solution introduces several **production-grade engineering patterns** designed to show architectural maturity:

* **⚡ High-Availability Redis Bypass (Zero-Downtime Resilience)**: 
  Standard BullMQ integrations crash the backend process if the Redis cluster drops offline or credentials are missing. This solution features a custom-engineered **Dynamic Redis Bypass Pipeline**. If a connection failure (`ECONNREFUSED` or timeout) is detected, it automatically degrades gracefully, running task generation asynchronously inline to keep 100% of generation features operational.
* **🔑 Resilient LLM Multi-Model Fallback & Exponential Retry**:
  To protect against transient free-tier Gemini API spikes and `503 Service Unavailable` surge errors, the backend implements a resilient multi-model retry loop. It waits **1.5 seconds** and retries up to **3 times** before moving to alternative models (e.g. `gemini-2.0-flash`), eliminating silent generation failures.
* **🌗 Scoped Theme Control (Overriding Tailwind v4 Defaults)**:
  Tailwind v4 forces OS system theme checks (`prefers-color-scheme`) by default, hijacking user selection. We compiled a custom scoped variants system (`@variant dark (&:where(.dark, .dark *));`), allowing absolute UI selection in Settings that overrides local OS media preferences instantly without page reloads.
* **📅 Triple-Tiered Due Date Blocker**:
  Standard forms allow selecting past dates. We built three validation layers (native calendar bounds, dynamic typed event interceptors, and submit-time blockers) and automated premium teacher UX by auto pre-selecting tomorrow's date on initialization.
* **🛡️ Zero-Mock Data-Integrity Guard**:
  Rather than keeping silent mock fallbacks (like hardcoded chemistry question sheets) when an LLM call fails, our state store dynamically registers a `null` state, and an elegant **Output Empty State Guard** intercepts routing to prevent empty state render crashes.

---

## 📸 Interactive Visual Interface

### 🏠 1. EduAi Dashboard Overview
A clean, streamlined teacher home base featuring animated metric counters, status filter pills, real-time group and library badges, and dynamic assignment indicators.
![Dashboard Overview](./screenshots/home.png)

### 📋 2. Assignment Stepper & Live Blueprint
Interactive controls to configure question types and marks with live blueprint totals, upload PDF/image syllabuses, choose generation languages (English, Bengali, Hindi, or custom), and guard past due dates.
![Assignment Stepper Details](./screenshots/create.png)

### 📄 3. Print-Ready Question Paper & Answer Key
Customizable printable assessment papers featuring a segmented view toggle (`Complete Paper`, `Questions Only`, `Answer Key`), difficulty tags, one-click text copy, PDF export, and instant printing.
![Printable Question Paper](./screenshots/output.png)

---

## 🛠️ Recruiter Highlights & Solved Engineering Challenges

### 🚀 1. Resilient LLM Multi-Model Retry Wrapper
* **Challenge**: Free-tier Gemini models (such as `gemini-2.5-flash`) frequently experience high load, returning transient `503 Service Unavailable` surges. Pro models hit strict quota limits.
* **Engineering Solution**: Designed a robust asynchronous retry mechanism. If a call encounters a temporary `503` or rate spike, it waits **1.5 seconds** and retries up to **3 times** before gracefully falling back to alternate models (`gemini-2.0-flash`), dramatically boosting system reliability and uptime.

### 🌗 2. Strict Class-Based Theme Switching (Tailwind CSS v4)
* **Challenge**: Tailwind v4 defaults to OS system preference checks (`@media (prefers-color-scheme)`). This forces a dark layout even if the user clicks "Light" mode in the settings.
* **Engineering Solution**: Scoped and compiled dark styles strictly to parent HTML class triggers by injecting a custom variant directive:
  ```css
  @variant dark (&:where(.dark, .dark *));
  ```
  This overrides the browser system media limits and gives the user absolute control over their visual preference.

### 📅 3. Double-Layered Calendar Date Blocker
* **Challenge**: Users could select past due dates, leading to stale database records.
* **Engineering Solution**: Engineered three levels of calendar validation:
  1. Set native HTML5 `<input type="date" min={today}>` values to disable picking past dates in Chrome/Edge.
  2. Intercepted manual typed entries in `onChange` with responsive alert prompts.
  3. Added an absolute submission block and pre-selected **tomorrow's date** on load for a seamless UX.

### ⚡ 4. High-Availability Queue Bypass (Redis & BullMQ)
* **Challenge**: Standard background job workers (like BullMQ) depend heavily on active Redis servers, causing server crashes if Redis goes offline.
* **Engineering Solution**: Built an automated **Redis Bypassing Architecture**. If the backend detects that Redis is unavailable (throwing `ECONNREFUSED` or if credentials are left blank), it automatically shifts to process task generations inline using background async tasks. This achieves **100% feature availability** under any infrastructure state!

---

## 📐 System Architecture & Data Flow

![System Architecture & Data Flow](./screenshots/architecture.png)

1. **Client Submission**: Next.js 16 + Zustand sends `POST /api/assignments` (JSON or multipart syllabus PDF/image) to the Express API.
2. **Queue / Inline Bypass**: BullMQ enqueues the job in Redis when available (with optional 1h result cache), or seamlessly bypasses the queue to run inline async tasks when Redis is offline.
3. **RAG + 3-Agent Self-Reflection Loop**:
   * **Optional RAG (`Syllabus Analyst`, `10–25%`)**: Indexes and retrieves syllabus excerpts from ChromaDB (`gemini-embedding-001`, `topK=4`). Falls back cleanly to direct parsing / skipping RAG if ChromaDB is unavailable or no file is attached.
   * **Agent 1 — Drafting Agent (`35%`)**: Generates the initial structured question paper & answer key (`responseSchema`, `temp: 0.2`).
   * **Agent 2 — Critic Agent (`60%`)**: Audits guidelines, Bloom's Taxonomy difficulty tags, answer keys, and language compliance (`criticSchema`, `temp: 0.1`), scoring `0–100`.
   * **Agent 3 — Revision Agent (`85%`, conditional)**: Runs if `score < 85` to apply all Critic feedback; otherwise approved papers bypass revision straight to **KeyGen Output (`95% → 100%`)**.
   * **Multi-Model LLM Fallback (`callGeminiModel`)**: All agents call `gemini-2.5-flash` with **3× retry (1.5s backoff on `503`/demand spikes)**, fall back to `gemini-2.0-flash` (**3× retry**), and mark `status: "failed"` on exhaustion (zero silent mock data).
4. **Persistence & Streaming**: Completed papers are saved to MongoDB while `wsManager` streams live WebSocket progress ticks (`10%` → `100%`) back to the client for instant rendering and PDF export.

### 🛰️ Live WebSocket Progress Ticks
The server keeps the client informed of the heavy generation steps via secure, real-time WebSockets (`ws://` / `wss://`):
* `10%–25%`: Syllabus Analyst ingests & retrieves ChromaDB excerpts (or falls back cleanly).
* `35%`: Drafting Agent generates initial questions and answer key.
* `60%`: Critic Agent audits rubric adherence, Bloom's Taxonomy, and accuracy.
* `85%`: Revision Agent refines the paper based on Critic feedback *(skipped if score ≥ 85)*.
* `95%`: KeyGen Output finalizes grading keys and formulas.
* `100%`: Completed — ready for preview and PDF export.

---

## 📂 Project Directory Structure

```bash
eduai/
├── frontend/               # Next.js 15 Client Web Application
│   ├── src/
│   │   ├── app/            # App Router (pages: /, /create, /output, /settings)
│   │   ├── components/     # High-fidelity reusable UI elements
│   │   └── store/          # Zustand State Stores (Zustand, WS handling)
│   └── package.json
│
└── backend/                # Node.js Express REST & WebSocket Server
    ├── src/
    │   ├── routes/         # API Endpoint Routers
    │   ├── services/       # Resilient Gemini & PDF Services
    │   ├── queue/          # BullMQ & Redis queues
    │   └── server.ts       # HTTP & WebSockets Bootstrapper
    └── package.json
```

---

## ⚡ Quick Start & Local Setup

### ⚙️ Prerequisites
Ensure you have the following installed:
* **Node.js** (v18 or higher)
* **MongoDB** (Local instance or MongoDB Atlas cluster URI)
* **Gemini API Key** (Free from [Google AI Studio](https://aistudio.google.com/))
* *(Optional)* **Redis** (If you want to test BullMQ queues locally. The app will auto-bypass if not running.)

### 🚀 1. Clone & Configure Workspace
```bash
git clone https://github.com/YOUR_USERNAME/assessment_creater.git
cd assessment_creater
```

### 📦 2. Configure Backend Server
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_uri
GEMINI_API_KEY=your_gemini_api_key

# Optional (BullMQ)
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

Run the backend:
```bash
cd backend
npm install
npm run dev
```

### 🎨 3. Configure Frontend Client
Run the Next.js development client:
```bash
cd ../frontend
npm install
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser!

---

## 🌐 Production Cloud Deployment

EduAi is fully optimized for containerless cloud deployment using state-of-the-art serverless and cloud hosting engines:
* **Frontend Hosting**: Serverless static deployment on **Vercel** with full Next.js dynamic routing capabilities.
* **Backend API Engine**: Continuous Express.js REST & WebSockets execution on **Render** (Web Services tier).
* **High-Availability Task Queue**: Serverless, secure TLS BullMQ caching on **Upstash Redis**.
* **Database Cluster**: Fully managed, high-performance NoSQL collections on **MongoDB Atlas**.

For detailed, step-by-step cloud setup, environment variable configurations, SSL/TLS parameter binding, and troubleshooting guidelines, please refer to the dedicated:
👉 **[Cloud Deployment Guide (DEPLOYMENT.md)](./DEPLOYMENT.md)**



---

## 🤝 Contributing & Reviewers

Created with 🤍 as a full-stack assessment project. Designed to showcase modern web architecture, clean code standards, dynamic UI states, and robust LLM orchestration.

