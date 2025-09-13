AI Exam Prep Assistant — README.md

AI-driven Exam Preparation Assistant
Personalized, adaptive study planning • question prediction • focus monitoring • distraction blocking • gamified motivation • insightful progress reports

Table of contents

Project Overview

Key Features

Architecture & Tech Stack

Data & Input Formats

Getting Started (Installation)

Usage & Example Workflows

Privacy, Security & Consent

Evaluation & Outcome Metrics

Configuration & Tuning

Testing & CI

Contributing

License & Contact

Project Overview

This repository contains the code, models, and utilities for an AI-driven exam preparation assistant. The assistant ingests syllabus, notes, question banks, and past papers; creates adaptive study schedules; predicts high-yield questions; monitors focus (with explicit user permission); blocks distracting apps/websites during sessions; and gamifies study to keep students motivated.

Primary goals:

Maximize syllabus coverage before exams

Increase focused study time

Improve test scores via targeted practice

Reduce stress through structured planning and feedback

Key Features

Document ingestion & NLP — parse syllabus, notes, past papers (PDF, DOCX, TXT), extract topics, estimate topic weightage and difficulty.

Personalized adaptive planner — auto-generate daily/weekly plans that adapt when sessions are missed or exam dates change.

Question prediction & prioritization — identify recurring and high-yield questions from past papers and question banks.

Focus monitoring — optional webcam-based attention detection (on-device), gentle reminders, session analytics.

Distraction blocking — optional app/website blocking during sessions (user-controlled whitelist/blacklist).

Gamification — streaks, points, levels, rewards, smart break suggestions.

Progress analytics — reports: syllabus coverage, focus time, best study hours, plan compliance, predictions vs. actual practice results.

Privacy-first design — data minimization, opt-in features, local processing for sensitive operations.

Architecture & Tech Stack

High-level components

Frontend: React (or React Native for mobile) — UI, interactive planner, gamification, webcam access (with permission)

Backend: Python (FastAPI) or Node.js (Express) — APIs, scheduling engine, ingestion pipeline

NLP & ML:

Document parsing: Apache Tika / pdfminer / python-docx

Topic extraction: spaCy / transformers (BERT variants)

Question prediction: fine-tuned transformer (e.g., T5/BART) + frequency/TF-IDF heuristics

Scheduling optimizer: Mixed-integer program or greedy heuristics (OR-Tools)

Attention detection: lightweight on-device models (MediaPipe, MobileNet variants) for eye/head pose

Storage: PostgreSQL / Firestore for user data; local encrypted storage for sensitive artifacts

Optional: Redis for job/queue scheduling; Celery/RQ for background tasks

Containerization: Docker + docker-compose

Authentication: OAuth2 / JWT

CI/CD: GitHub Actions

Data & Input Formats

Supported uploads:

Syllabus: PDF / DOCX / TXT (recommended: structured syllabus with section headings)

Notes: PDF / DOCX / Markdown / TXT

Question banks / Past papers: PDF / DOCX / TXT (separate file per year/subject recommended)

Student calendar / availability: JSON (or entered via UI)

Minimum required fields for automated planning:

{
  "exam_date": "YYYY-MM-DD",
  "daily_available_hours": 3,
  "subjects": ["Subject A", "Subject B"],
  "priority_topics": ["Topic 1", "Topic 2"] // optional
}

Getting Started (Installation)

Below are example instructions for a local dev environment using Docker and Python backend.

Requirements

Docker & docker-compose OR Python 3.10+, Node 18+

Git

Quick start (Docker)
git clone https://github.com/<your-org>/ai-exam-prep.git
cd ai-exam-prep
# build and run (backend + frontend)
docker-compose up --build
# open http://localhost:3000

Local dev (Python backend)
# backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# frontend
cd ../frontend
npm install
npm start

Usage & Example Workflows
1) Upload materials

Go to Dashboard → Upload Materials

Upload syllabus (PDF), notes (DOCX), and past papers (PDF)

System auto-extracts topics and shows estimated weightage

2) Configure exam & availability

Enter exam date, preferred study hours/day, blackout days, and subjects to prioritize

3) Generate plan

Click Generate Plan — receives a daily schedule with session durations and learning objectives

Scheduler respects deadlines, priorities, and breaks

4) Study session (Focus Mode)

Start a session → optionally enable webcam attention detection (requires permission)

Optional: turn on distraction blocker (blocks configured apps/sites)

Receive gentle reminders for attention lapses and micro-tasks

5) Practice & Prediction

Attempt suggested practice questions; system tracks accuracy and re-prioritizes topics

View predicted high-yield questions and practice sets

6) Reports & Rewards

Weekly summary: coverage percentage, focus time, compliance rate, score trends

Earn points for consecutive sessions and mastery badges

Privacy, Security & Consent

Explicit consent required for webcam/focus monitoring and app blocking.

Camera-based attention detection runs on-device by default; frames are not uploaded unless user explicitly allows cloud processing.

Stored user data is encrypted at rest; sensitive files can be stored locally.

User can export and delete all personal data via Settings → Data.

Provide clear privacy policy and granular toggles for every sensitive feature.

Evaluation & Outcome Metrics

Use these to measure product success:

Syllabus Coverage Rate = topics_completed / total_topics

Focus Time = total productive minutes per week

Plan Compliance = completed_sessions / scheduled_sessions

Academic Performance = change in practice_test_score (%)

User Engagement = sessions/week, avg_session_duration

User Sentiment = NPS / satisfaction surveys, perceived stress reduction

Include automated A/B tests for gamification variants and planner algorithms.

Configuration & Tuning

Scheduler knobs: min_session_len, max_daily_hours, priority_weight, revision_interval

Question predictor: recency_weight, frequency_threshold, similarity_threshold

Attention model: sensitivity, sampling_rate (frames/sec)

Provide a UI “Advanced Settings” for power users to tune these.

Testing & CI

Unit tests for NLP pipeline, scheduler, and API endpoints (pytest / jest)

Integration tests simulating uploads → plan generation → session completion

GitHub Actions sample workflow: lint, unit tests, build docker images, run integration smoke tests

Contributing

Fork the repo

Create a feature branch: git checkout -b feat/your-feature

Commit changes & push: git push origin feat/your-feature

Open a PR with a description and link to related issue

Please follow the repo coding standards (prettier/eslint for frontend, black/flake8 for Python).

Roadmap / Future enhancements

Offline-first mobile app with local ML models

Auto-summarization of long notes and spaced repetition flashcards

Multilingual OCR & translation for notes in local languages

Teacher/mentor dashboard for monitoring student cohorts

Integration with calendar apps (Google Calendar, Outlook)

License

This project is released under the MIT License. See LICENSE for details.

Contact

Maintainer: Balamurugan A
Email: balamurugana087@gmail.com

GitHub: https://github.com/balamurugana087

Example README badge placeholders (copy to top of file when you add CI/tests)
[![Build Status](https://img.shields.io/github/actions/workflow/status/<org>/<repo>/ci.yml)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)]()
