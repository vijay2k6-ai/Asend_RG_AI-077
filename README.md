# 🛡️ ScamShield AI

### AI-Powered Scam, Phishing & Digital Fraud Detection

ScamShield AI is an AI-powered cybersecurity project designed to identify potentially fraudulent messages, phishing attempts, suspicious URLs, and digital scams.

The system analyzes submitted content, assigns a risk score, classifies potential threats, explains the reasons behind its assessment, and provides safety recommendations.

## 🎯 Problem Statement

**AI-PS01 – AI-Powered Scam, Phishing & Digital Fraud Detection**

Digital scams and phishing attacks are increasing rapidly. ScamShield AI aims to help users identify suspicious digital content and make safer decisions online.

## ✨ Key Features

- Text and message analysis
- Email content analysis
- URL risk analysis
- Three-level risk classification:
  - Safe
  - Suspicious
  - Potentially Fraudulent
- Risk scoring from 0 to 100
- Explainable detection results
- Safety recommendations
- Analysis history
- Dashboard statistics

## 🏗️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Python + FastAPI |
| AI/ML | Python |
| Database | SQLite |
| Version Control | Git + GitHub |

## 🔄 System Architecture

1. User submits text, email content, or a URL.
2. React frontend sends the request to the FastAPI backend.
3. Backend passes the content to the detection module.
4. Detection module evaluates the content and returns a risk classification.
5. Backend stores the analysis result in SQLite.
6. Frontend displays the result, explanation, and recommendation.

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
  "content": "Your bank account will be blocked. Verify KYC immediately!",
  "input_type": "text"
}
```

Supported input types: `text`, `email`, `url`.

### Example Response

```json
{
  "id": 1,
  "category": "Potentially Fraudulent",
  "risk_score": 80,
  "reasons": [
    "Urgent or threatening language detected"
  ],
  "recommendation": "Do not click suspicious links. Verify through the official website.",
  "created_at": "2026-11-28T14:14:58+00:00"
}
```

*Example data is illustrative and does not represent a guaranteed AI prediction.*

## 🚀 Running the Backend

### Prerequisites

- Python 3.10+
- Git

### 1. Clone the repository

```bash
git clone https://github.com/vijay2k6-ai/Asend_RG_AI-077.git
cd Asend_RG_AI-077
```

### 2. Navigate to backend

```bash
cd backend
```

### 3. Create a virtual environment

```bash
python -m venv .venv
```

### 4. Activate it (Windows PowerShell)

```powershell
.\.venv\Scripts\Activate.ps1
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Start the backend server

```bash
uvicorn main:app --reload --port 8000
```

### 7. Open API documentation

Visit:

http://localhost:8000/docs

FastAPI Swagger UI allows interactive testing of the available endpoints.

## 🗄️ Database

ScamShield AI uses SQLite to store analysis records, including:

- Submitted content
- Input type
- Risk classification
- Risk score
- Detection reasons
- Recommendation
- Timestamp

## 📊 Development Status

- [x] Initial FastAPI backend
- [x] Health-check endpoint
- [x] Content analysis endpoint
- [x] SQLite database integration
- [x] Analysis history endpoint
- [x] Statistics endpoint
- [x] Initial API testing
- [ ] Final AI/ML detector integration
- [ ] Frontend-backend integration
- [ ] End-to-end testing
- [ ] Model evaluation and performance reporting

**Development note:** The currently tested backend uses temporary development fallback rules. These are not a substitute for the final trained AI detection model.

## 👥 Project Information

- **Project:** ScamShield AI
- **Hackathon:** RG HACKFEST 2026
- **Problem Statement:** AI-PS01
- **Purpose:** Educational and hackathon MVP

## 🔐 Security Notes

- Never commit API keys, passwords, or private credentials.
- Local databases and virtual environments should not be committed.
- Suspicious URLs should be analyzed safely.
- AI performance metrics should only be reported after actual model evaluation.

## 📄 License

Developed for educational and hackathon purposes.