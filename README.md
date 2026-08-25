# JALNETRA — Automated Underwater Marine Debris & Anomaly Detection System
### Smart India Hackathon 2026 | Problem Statement ID: SIH26057
**Team:** Team Jalnetra

> **"Turning Side-Scan Sonar into actionable, auditable evidence."**

---

## 🌊 Overview

**JALNETRA** is a shore-side AI decision-support platform that ingests Side-Scan Sonar (SSS) survey data and converts ambiguous underwater acoustic returns into **ranked, auditable evidence packets for human reviewers**.

```
SONAR DATA → INGESTION → QUALITY CHECK → GEOMETRIC/RADIOMETRIC CORRECTION → 
CANDIDATE GENERATION → KNOWN + UNKNOWN DETECTION → AI EVIDENCE FUSION → 
CONFIDENCE & ABSTENTION → PRIORITY RANKING → HUMAN REVIEW → FIELD CONFIRMATION → 
AUDIT TRAIL → CONTINUAL LEARNING
```

---

## 🚀 Key Features

- **Decision-Support Architecture**: Built for naval and environmental shore-side command centers, keeping human operators firmly in the loop.
- **Procedural Sonar Imagery**: Generates and processes high-resolution side-scan sonar returns with customizable enhancement filters (Raw, Corrected, AI Overlay, Anomaly Heatmap).
- **Responsible AI Abstention**: Explicitly triggers `ABSTAIN` states when acoustic evidence is ambiguous rather than forcing erroneous classifications.
- **14-Engine Specialist Fusion**: Modular AI architecture detailing individual module contributions (E0 to E14) and Platt-calibrated confidence scores.
- **Cryptographic Audit Ledger**: Immutable SHA-256 provenance timeline recording every survey ingest, AI inference, and reviewer action.
- **Spatial Priority & Heatmap**: Multi-factor decision formula prioritizing high-impact dive and salvage missions.
- **Continual Learning Loop**: Strict data governance where only field-confirmed physical ground truth updates master retraining models.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS (Government/Defense Command Center Design System)
- **Visuals & Sonar**: HTML5 Canvas procedural rendering engine
- **Animations**: Framer Motion
- **Visualizations**: Recharts
- **Icons**: Lucide React

---

## 📦 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation & Run

```bash
# Clone the repository
git clone <YOUR_REPO_URL>
cd jalnetra

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 👥 Team & Hackathon Information

- **Hackathon**: Smart India Hackathon 2026
- **Problem Statement ID**: SIH26057
- **Problem Category**: AI / Marine Intelligence / Defense / Environmental Protection
- **Team**: Team Jalnetra
