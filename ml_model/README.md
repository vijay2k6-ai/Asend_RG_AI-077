# SmartShield – ML Detection Engine

## 1. Overview

SmartShield is an AI-powered scam, phishing and digital fraud detection system.

The ML detection engine combines:
- SMS/Email spam classification using TF-IDF and Logistic Regression.
- Suspicious phrase detection using risk-based rules.
- URL extraction and suspicious URL analysis.
- Combined risk scoring with an explainable result.

## 2. Project Structure

```text
ml_model/
├── analyze_message.py
├── phrase_detector.py
├── url_detector.py
├── preprocess.py
├── train_model.py
├── requirements.txt
└── models/
    ├── text_model.pkl
    └── vectorizer.pkl
```

## 3. Backend Integration

### Import

```python
from ml_model.analyze_message import analyze_message
```

### Function

```python
analyze_message(message)
```

**Parameter:**
- `message` – String containing an SMS or email message.

**Return type:** Python dictionary.

### Example

```python
result = analyze_message(
    "URGENT! Your account will be blocked. Share your OTP now."
)

print(result)
```

### Sample Response

```json
{
  "ml_prediction": "Ham",
  "ml_confidence": 75.68,
  "message_risk_score": 70,
  "url_risk_score": 0,
  "risk_score": 70,
  "category": "Potentially Fraudulent",
  "extracted_urls": [],
  "url_analysis": [],
  "reasons": [
    "High Risk message indicator: 'share your otp' (+45)",
    "Medium Risk message indicator: 'account will be blocked' (+20)",
    "Low Risk message indicator: 'urgent' (+5)"
  ],
  "detected_indicators": [
    {
      "risk_level": "High Risk",
      "phrase": "share your otp"
    },
    {
      "risk_level": "Medium Risk",
      "phrase": "account will be blocked"
    },
    {
      "risk_level": "Low Risk",
      "phrase": "urgent"
    }
  ]
}
```

### Response Fields

| Field | Description |
|---|---|
| `ml_prediction` | ML classifier prediction: Ham or Spam |
| `ml_confidence` | ML prediction confidence (%) |
| `message_risk_score` | Risk score from message analysis |
| `url_risk_score` | Risk score from URL analysis |
| `risk_score` | Combined risk score |
| `category` | Final risk category |
| `extracted_urls` | URLs extracted from the message |
| `url_analysis` | Individual URL analysis results |
| `reasons` | Explanations for risk scoring |
| `detected_indicators` | Detected suspicious phrases and risk levels |

**Important:** `ml_prediction` and `category` represent different outputs. The ML classifier may predict Ham while the combined detector classifies the message as Potentially Fraudulent based on suspicious phrases or URLs.

## 4. Model Information

**Algorithm:** Logistic Regression  
**Text Feature Extraction:** TF-IDF Vectorizer  
**N-gram Range:** (1, 2)  
**Maximum Iterations:** 1000

### Saved Model Files

- `models/text_model.pkl` – Trained Logistic Regression model.
- `models/vectorizer.pkl` – Fitted TF-IDF vectorizer.

Both files are automatically loaded by `analyze_message.py` using paths relative to the ML module.

## 5. Dataset and Preprocessing

**Dataset:** SMS Spam Collection

Labels:
- Ham = 0
- Spam = 1

Preprocessing steps:
1. Load the tab-separated SMS dataset.
2. Remove duplicate messages.
3. Remove empty rows.
4. Convert text labels into numerical labels.
5. Save the cleaned dataset as `dataset/cleaned_dataset.csv`.

Dataset distribution after preprocessing:

| Label | Count |
|---|---:|
| Ham | 4516 |
| Spam | 653 |
| Total | 5169 |

The dataset files are maintained separately in the repository's root `dataset/` directory and are not included in the ML module.

## 6. Model Training and Evaluation

Training configuration:
- Training data: 80%
- Testing data: 20%
- Random state: 42
- Classifier: Logistic Regression
- Feature extraction: TF-IDF
- Evaluation: Accuracy, Precision, Recall, F1-score and Confusion Matrix.

### Actual Evaluation Results

**Accuracy: 94.58%**

| Metric | Ham | Spam |
|---|---:|---:|
| Precision | 0.94 | 0.97 |
| Recall | 1.00 | 0.59 |
| F1-score | 0.97 | 0.73 |

### Confusion Matrix

```text
[[901   2]
 [ 54  77]]
```

The model identifies legitimate messages effectively, but spam recall is 59%. Therefore, phrase detection and URL analysis provide additional risk signals.

## 7. Running the Scripts

Run commands from the repository root.

Install dependencies:

```bash
pip install -r ml_model/requirements.txt
```

Preprocess the dataset:

```bash
python ml_model/preprocess.py
```

Train the model:

```bash
python ml_model/train_model.py
```

The dataset must be available in the root `dataset/` folder to rerun preprocessing or training.

## 8. Integration Notes

- Import `analyze_message` directly into the existing FastAPI backend.
- Pass the incoming SMS/email text as a string.
- Use the returned dictionary in the API response.
- Do not reload or retrain the model for every request.
- The ML model and vectorizer are loaded when the module is imported.
- Preserve the existing FastAPI backend and its integration structure.

**Main integration function:**

```python
analyze_message(message)
```