
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent

# Load dataset
data = pd.read_csv(
    PROJECT_DIR / "dataset" / "SMSSpamCollection",
    sep="\t",
    header=None,
    names=["label", "message"]
)

# Remove duplicate messages
data = data.drop_duplicates()

# Remove empty messages
data = data.dropna()

# Convert labels into numbers
data["label_number"] = data["label"].map({
    "ham": 0,
    "spam": 1
})

print("Preprocessing completed!")

print("\nCleaned dataset shape:", data.shape)

print("\nLabel distribution:")
print(data["label"].value_counts())

# Save cleaned dataset
data.to_csv(PROJECT_DIR / "dataset" / "cleaned_dataset.csv", index=False)

print("\nCleaned dataset saved successfully!")
