# Leftover Food Rescue

A responsive, zero-dependency web application built with **HTML5, CSS3, and Vanilla JavaScript** demonstrating how technology reduces food waste through a **Tri-Actor Architecture (User, System, Admin)**.

## 3-Actor Model

1. **User (Donor & Receiver)**
   - **Donate Surplus Food**: Publish leftover meals with category, dietary tag, serving count, safe pickup window, pickup zone, and mandatory hygiene verification.
   - **Browse & Claim**: Search, filter by category/diet, sort by urgency, inspect freshness countdowns, and claim food with a generated 6-character pickup OTP (`RES-XXX`).
   - **My Activity & Impact**: Track posted donations, confirm pickups, and view personal CO₂e prevented.

2. **System (Autonomous Smart Rescue Engine)**
   - **Urgency & Freshness Scoring**: Continuously tracks remaining pickup windows (`Critical < 2h`, `Urgent < 6h`, `Fresh`).
   - **Smart NGO Matching**: Scores verified NGOs using proximity (45%), urgency (35%), and serving capacity fit (20%).
   - **Automated Safety Rules & Simulation**: Toggle auto-prioritization, smart NGO matching, and auto-expiry; advance the simulation clock (`+1h`), trigger auto-match cycles, simulate event surplus bursts, and inspect the live audit log.

3. **Admin (Safety Governance & Impact Analytics)**
   - **KPI & Visual Analytics**: Live telemetry for meals rescued, CO₂e prevented, category distribution, and rescue pipeline status.
   - **Food Safety Moderation**: Approve flagged listings, flag suspicious posts, or remove unsafe entries.
   - **NGO Verification & Reporting**: Verify/suspend partner NGOs, reset demo data, and export a real CSV report.

## How to Run

Open [index.html](file:///C:/Users/santhosh/.gemini/antigravity/scratch/leftover-food-rescue/index.html) directly in any modern browser, or serve the folder with any static HTTP server:

```powershell
python -m http.server 8080
```
