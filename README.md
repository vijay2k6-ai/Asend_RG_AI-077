# SmartShield AI – Scam, Phishing & Digital Fraud Detection

SmartShield AI is an AI-powered application designed to identify potentially fraudulent digital communications, including SMS scams, phishing emails and suspicious URLs.

The project aims to help users recognize digital threats by analyzing submitted content and providing a risk score, classification, explanations and recommended actions.

## 1. Technology Stack

### Frontend
- React 18
- Vite 6
- JavaScript
- Lucide React
- Tesseract.js (OCR)
- PDF.js

### Backend
- Python
- FastAPI
- Uvicorn
- Pydantic
- SQLite

### Machine Learning
- Python
- Scikit-learn
- Pandas and NumPy
- TF-IDF Vectorizer
- Logistic Regression
- Joblib

*The ML dependencies and model files will be finalized after integration of the ML development branch.*

## 2. Main Features

- SMS scam detection
- Email phishing detection
- Suspicious URL analysis
- Phone number input interface
- Risk score and classification
- Explanations and safety recommendations
- Analysis history and statistics
- OCR-based text extraction support

**Current limitation:** Live phone-number reputation checking is not configured. Phone analysis should not be treated as an active reputation lookup service.

## 3. Project Structure

```text
RG Hackathon/
│
├── backend/
│   ├── main.py
│   ├── ai_integration.py
│   ├── database.py
│   ├── requirements.txt
│   └── .env.example
│
├── src/
│   ├── components/
│   ├── data/
│   ├── services/
│   └── utils/
│
├── public/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── start.ps1
└── README.md
```

## 4. Prerequisites

Install the following before running the project:

- Python 3.10 or newer
- Node.js and npm
- Git

## 5. Clone the Repository

```powershell
git clone -b integration https://github.com/vijay2k6-ai/Asend_RG_AI-077.git
cd Asend_RG_AI-077
```

## 6. Frontend Setup

From the project root:

```powershell
npm install
```

Create the local environment file:

```powershell
Copy-Item .env.example .env
```

The root `.env` should contain:

```dotenv
VITE_API_BASE_URL=http://localhost:8000
VITE_ANALYZE_ENDPOINT=/api/analyze
```

## 7. Backend Setup

Open a separate PowerShell terminal:

```powershell
cd backend

python -m venv .venv

.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Create the backend environment file:

```powershell
Copy-Item .env.example .env
```

Start the backend:

```powershell
uvicorn main:app --reload --port 8000
```

Backend API:

http://localhost:8000

Interactive API documentation:

http://localhost:8000/docs

## 8. Start the Frontend

In another PowerShell terminal, return to the project root:

```powershell
npm run dev
```

Frontend:

http://localhost:5173

## 9. Start Both Applications

After completing the frontend and backend setup, the provided PowerShell startup script can be used:

```powershell
.\start.ps1
```

It launches the frontend and backend in separate PowerShell windows.

## 10. Backend API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/api/analyze` | Analyze submitted content |
| GET | `/api/history` | Retrieve analysis history |
| GET | `/api/stats` | Retrieve analysis statistics |

### Analysis Request Example

```json
{
  "content": "Your account has been blocked. Verify immediately.",
  "input_type": "sms"
}
```

Supported input categories:

- `sms`
- `email`
- `url`
- `phone`
- `text` (legacy compatibility)

## 11. Environment Configuration

Do not upload actual `.env` files, credentials, API keys or private configuration to GitHub.

Use the provided `.env.example` files as templates.

## 12. Development Branches

- `main` – Main project branch
- `Backend` – Backend development
- `frontend` – Frontend development
- `feature_ml_model` – Machine learning development
- `integration` – Combined project development and testing

The integration branch is the shared branch for the combined application.

## 13. Project Status

SmartShield AI is under active development.

The frontend and FastAPI backend are being integrated, and the machine learning detection engine is being connected through the backend integration layer.

Detection accuracy and model evaluation metrics will be documented after testing on labelled datasets.

---

**SmartShield AI – Making Digital Communication Safer.**