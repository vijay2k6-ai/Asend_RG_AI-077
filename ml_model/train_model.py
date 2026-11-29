from pathlib import Path
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent

# 1. Load cleaned dataset
data = pd.read_csv(PROJECT_DIR / "dataset" / "cleaned_dataset.csv")
X = data["message"]
y = data["label_number"]

# 2. Split data into training and testing
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

# 3. Convert text into numerical features
vectorizer = TfidfVectorizer(
    lowercase=True,
    stop_words="english",
    ngram_range=(1, 2)
)

X_train_tfidf = vectorizer.fit_transform(X_train)
X_test_tfidf = vectorizer.transform(X_test)

# 4. Create and train model
model = LogisticRegression(max_iter=1000)

model.fit(X_train_tfidf, y_train)

# 5. Make predictions
y_pred = model.predict(X_test_tfidf)

# 6. Evaluate model
print("\nMODEL TRAINING COMPLETED!")
print("\nAccuracy:", accuracy_score(y_test, y_pred))

print("\nClassification Report:")
print(classification_report(
    y_test,
    y_pred,
    target_names=["Ham", "Spam"]
))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, y_pred))

# 7. Save trained model and vectorizer
joblib.dump(model, BASE_DIR / "models" / "text_model.pkl")
joblib.dump(vectorizer, BASE_DIR / "models" / "vectorizer.pkl")

print("\nModel and vectorizer saved successfully!")
