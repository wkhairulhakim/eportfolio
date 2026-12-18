# CSA30203 Individual E-Portfolio — Wan Khairul Hakim bin Wan Kaswadi

A static, zero-build, GitHub Pages-ready E-Portfolio for **CSA30203 Special Topics in Computer Network Security** (Universiti Sultan Zainal Abidin — UniSZA), presenting an **Aspiring SOC Analyst** career investigation, interactive SOC alert triage simulator, 6-axis competency radar chart, gap evaluation, measurable pre-internship development plan, personal reflection, supporting evidence gallery, and properly cited industry references.

---

## Project Structure

```text
khairul-eportfolio/
├── index.html                        # Complete semantic HTML (Hero + Sections 01–10)
├── styles.css                        # "Obsidian Telemetry × Swiss Precision" design system
├── script.js                         # Theme toggle, SOC triage demo, radar, tabs, filters, lightbox
├── .gitignore                        # Excludes local helper notes & OS temp files
├── README.md                         # This guide
└── assets/
    ├── profile.jpeg                  # Portrait photo
    ├── dean-sem1.png                 # Anugerah Dekan — Semester I Sesi 2025/2026 (2 Dec 2026)
    ├── dean-sem2.png                 # Anugerah Dekan — Semester II Sesi 2025/2026 (2 Dec 2026)
    ├── networkpro-bootcamp.pdf       # Official NetworkPro Bootcamp PDF (21–23 Oct 2026)
    ├── networkpro-bootcamp.png       # Rendered preview thumbnail of NetworkPro certificate
    ├── roboshop-trainer-1.jpg        # Head of Trainer stage workshop photo (MDEC / STEM)
    ├── roboshop-trainer-2.jpg        # Hands-on robotics mentoring & troubleshooting photo
    └── job-ad-soc-my.png             # Hong Leong Bank Berhad — SOC Analyst LinkedIn listing
```

> **Privacy Reminder:** Before pushing publicly to GitHub Pages, consider blurring or masking your MyKad IC number on `assets/dean-sem1.png` and `assets/dean-sem2.png`.

---

## Interactive Features
- **Dark / Light Mode Toggle** synced with system preferences & `localStorage`
- **Print / Save PDF Button** in the top bar with dedicated `@media print` formatting
- **One-Click Copy Email** button with accessible floating toast notification
- **Interactive SOC Alert Triage Simulator** (Section 04) with 3 sample alerts, telemetry logs, MITRE ATT&CK tags & analyst verdicts
- **Interactive 6-Axis SVG Competency Radar Chart** (Section 06) comparing Dec 2026 capability vs. Tier-1 SOC benchmark
- **Accessible Career Exploration Tabs** & **Side-by-Side Comparison Matrix** (Section 03)
- **Filterable Skills Gap Table** & **Evidence Gallery** with native light-dismiss `<dialog>` Lightbox (plus **Open PDF ↗** link for NetworkPro Bootcamp)
- **Animated KPI Counters, Skill Bars, Spotlight Card Sheen, & Citation Jump Highlights** (all respecting `prefers-reduced-motion`)

---

## Preview Locally

```powershell
cd C:\Users\KhairulHakim\.gemini\antigravity\scratch\khairul-eportfolio
python -m http.server 8765
```

Open `http://127.0.0.1:8765` in your browser.

---

## Push to Your GitHub `eportfolio` Repository & Enable GitHub Pages

1. Ensure you have created a public GitHub repository named **`eportfolio`** (empty, without README/gitignore).
2. Connect the remote and push branch `main`:

```powershell
cd C:\Users\KhairulHakim\.gemini\antigravity\scratch\khairul-eportfolio
git remote add origin https://github.com/<your-github-username>/eportfolio.git
git push -u origin main
```

3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
5. Your live site will publish at:
   `https://<your-github-username>.github.io/eportfolio/`
