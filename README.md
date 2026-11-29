# 🛡️ ScamShield AI

### AI-Powered Scam, Phishing & Digital Fraud Detection

ScamShield AI is an AI-powered cybersecurity application designed to identify potentially fraudulent messages, phishing attempts, suspicious URLs, and digital scams.

It analyzes submitted content, assigns a risk score, classifies potential threats, explains detection indicators, and provides safety recommendations.

## 🎯 Problem Statement

**AI-PS01 – AI-Powered Scam, Phishing & Digital Fraud Detection**

Digital scams and phishing attacks are increasing rapidly. ScamShield AI aims to help users recognize suspicious digital content and make safer decisions online.

## ✨ Key Features

- SMS and text message analysis
- Email content analysis
- Suspicious URL analysis
- ML-based text classification
- Suspicious phrase and URL detection
- Risk scoring from 0 to 100
- Three-level risk classification:
  - Safe
  - Suspicious
  - Potentially Fraudulent
- Explainable detection results
- Safety recommendations
- Analysis history
- Dashboard statistics

## 🏗️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn, Joblib |
| Data Processing | NumPy, Pandas |
| URL Analysis | tldextract |
| Database | SQLite |
| Version Control | Git, GitHub |

## 🔄 System Architecture

1. User submits text, an SMS, email content, or a URL through the frontend.
2. React sends the request to the FastAPI backend.
3. The backend passes the content to the ML detection engine.
4. The detection engine evaluates message content, suspicious phrases, and URLs.
5. The engine returns a risk score, category, and detection reasons.
6. The backend stores the analysis in SQLite.
7. The frontend displays the results and safety recommendations.

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/api/analyze` | Analyze submitted content |
| GET | `/api/history` | Retrieve previous analyses |
| GET | `/api/stats` | Retrieve analysis statistics |

### Example Request

```json
{
  "content": "Your bank account is blocked. Share your OTP now.",
  "input_type": "sms"
}
```

Supported input types: `text`, `sms`, `email`, `url`, `phone`.

**Note:** Phone-number reputation analysis is not configured yet.

### Example Response

```json
{
  "id": 1,
  "category": "Potentially Fraudulent",
  "risk_score": 70,
  "reasons": [
    "High Risk message indicator: share your otp"
  ],
  "recommendation": "Do not click suspicious links or share OTPs, passwords, or banking details.",
  "created_at": "2026-11-29T07:10:53+00:00"
}
```

Example values are illustrative. Actual predictions depend on the submitted content and detection model.

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/vijay2k6-ai/Asend_RG_AI-077.git
cd Asend_RG_AI-077
```

### 2. Start the Backend

Open a terminal in the project directory:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend address:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

### 3. Start the Frontend

Open another terminal in the project root:

```powershell
npm install
npm run dev
```

Frontend address:

http://localhost:5173

The frontend uses the API configuration in the root `.env` file. Refer to `.env.example` for the required configuration.

## 🗄️ Database

ScamShield AI uses SQLite to store:

- Submitted content
- Input type
- Risk classification
- Risk score
- Detection reasons
- Recommendations
- Analysis timestamps

## 🤖 Machine Learning

The ML detection engine includes:

- A trained text classification model
- A fitted text vectorizer
- Suspicious phrase detection
- URL extraction and analysis
- Risk scoring and threat classification

The trained model and vectorizer are included in `backend/ml_model/models/`.

## ⚠️ Limitations

- Phone-number reputation checking is not configured.
- Model accuracy, precision, recall, and F1-score require formal evaluation on a labelled test dataset.
- A low risk score does not guarantee that content is safe.
- This application is an educational hackathon MVP and should not replace professional cybersecurity tools.

## 👥 Project Information

- **Project:** ScamShield AI
- **Hackathon:** RG HACKFEST 2026
- **Problem Statement:** AI-PS01
- **Purpose:** AI-powered digital fraud detection

## 📌 Development Status

- [x] React frontend
- [x] FastAPI backend
- [x] SQLite database integration
- [x] ML model integration
- [x] Text and SMS analysis
- [x] URL analysis
- [x] Analysis history and statistics
- [x] Frontend-backend API integration
- [x] Initial end-to-end testing
- [ ] Formal ML model evaluation
- [ ] Phone-number reputation integration

---

**ScamShield AI – Think Before You Click. Stay Safe Online.**
