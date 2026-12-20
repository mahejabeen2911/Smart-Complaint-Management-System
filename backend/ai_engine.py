"""
ai_engine.py - The AI brain of the system.

HOW IT WORKS (explain this in your viva):
-----------------------------------------
1. CATEGORY + PRIORITY via Groq LLM (primary):
   We send the complaint title + description to Groq's LLaMA-3 model.
   Groq gives us a structured JSON response with category and priority.
   This is fast (<1 second) because Groq runs on custom inference chips (LPUs).

2. CATEGORY PREDICTION via TF-IDF + Logistic Regression (fallback):
   If GROQ_API_KEY is not set, we fall back to our local ML model.
   TF-IDF converts text into numbers, Logistic Regression classifies it.

3. PRIORITY PREDICTION via keyword matching (fallback):
   Simple rule-based approach used when Groq is unavailable.

4. DUPLICATE DETECTION:
   We use TF-IDF + Cosine Similarity.
   If two complaints are more than 60% similar, we flag it as a possible duplicate.
"""

import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# ── Training Data ──────────────────────────────────────────────────────────────

TRAINING_DATA = [
    # Electrical
    ("fan is not working in room",                          "Electrical"),
    ("light bulb is fused in hostel",                       "Electrical"),
    ("power socket is sparking",                            "Electrical"),
    ("no electricity in block B",                           "Electrical"),
    ("short circuit in room 204",                           "Electrical"),
    ("switch board is broken",                              "Electrical"),
    ("AC is not cooling",                                   "Electrical"),
    ("fan kharab hai room mein",                            "Electrical"),
    ("bijli nahi aa rahi",                                  "Electrical"),

    # Plumbing
    ("water leakage in bathroom",                           "Plumbing"),
    ("tap is not working",                                  "Plumbing"),
    ("washroom drain is blocked",                           "Plumbing"),
    ("pipe burst in room 101",                              "Plumbing"),
    ("no water supply in hostel",                           "Plumbing"),
    ("toilet flush is broken",                              "Plumbing"),
    ("water tank is overflowing",                           "Plumbing"),
    ("paani nahi aa raha bathroom mein",                    "Plumbing"),

    # Wi-Fi/Internet
    ("wifi not working in hostel",                          "Wi-Fi/Internet"),
    ("internet is very slow",                               "Wi-Fi/Internet"),
    ("no internet connection in room",                      "Wi-Fi/Internet"),
    ("broadband down in block A",                           "Wi-Fi/Internet"),
    ("wifi password not working",                           "Wi-Fi/Internet"),
    ("router is not functioning",                           "Wi-Fi/Internet"),
    ("internet nahi chal raha",                             "Wi-Fi/Internet"),

    # Furniture
    ("chair is broken in classroom",                        "Furniture"),
    ("table is damaged in library",                         "Furniture"),
    ("bed is broken in hostel room",                        "Furniture"),
    ("bed is squeaking in hostel room",                     "Furniture"),
    ("squeaking bed needs repair",                          "Furniture"),
    ("bed makes a creaking noise",                          "Furniture"),
    ("cupboard door is not closing",                        "Furniture"),
    ("bench is cracked",                                    "Furniture"),
    ("almirah kharab hai",                                  "Furniture"),

    # Cleaning
    ("washroom is very dirty",                              "Cleaning"),
    ("garbage not collected since 3 days",                  "Cleaning"),
    ("corridor needs cleaning",                             "Cleaning"),
    ("dustbin is overflowing",                              "Cleaning"),
    ("cafeteria is unclean",                                "Cleaning"),
    ("bathroom mein safai nahi hui",                        "Cleaning"),

    # Other
    ("gate lock is broken",                                 "Other"),
    ("window glass is cracked",                             "Other"),
    ("notice board is damaged",                             "Other"),
    ("paint is peeling off walls",                          "Other"),
]

TEXTS  = [item[0] for item in TRAINING_DATA]
LABELS = [item[1] for item in TRAINING_DATA]

# ── Local ML Model (fallback) ───────────────────────────────────────────────────
# Trained once at startup. Used only when GROQ_API_KEY is not set.

vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=500)
X_train    = vectorizer.fit_transform(TEXTS)

classifier = LogisticRegression(max_iter=200, random_state=42)
classifier.fit(X_train, LABELS)

# ── Priority Keywords (fallback) ────────────────────────────────────────────────

PRIORITY_RULES = {
    "Urgent": [
        "fire", "flood", "gas leak", "electric shock", "emergency",
        "danger", "accident", "burst pipe", "short circuit", "sparking",
        "no water supply", "no water", "no electricity",
    ],
    "Needs Attention": [
        "not working", "broken", "damaged", "blocked", "overflow",
        "leak", "burst", "fused", "kharab", "slow", "issue", "problem",
        "dirty", "unclean", "repair", "replace", "fix", "not closing",
        "not opening",
    ],
    "Routine": [
        "paint", "notice", "minor", "small", "slight", "suggestion",
        "cosmetic",
    ],
}

VALID_CATEGORIES = {"Electrical", "Plumbing", "Wi-Fi/Internet", "Furniture", "Cleaning", "Other"}
VALID_PRIORITIES = {"Routine", "Needs Attention", "Urgent"}

# ── Groq Client (lazy init) ─────────────────────────────────────────────────────

_groq_client = None

def _get_groq_client():
    """Return a cached Groq client, or None if API key is not configured."""
    global _groq_client
    if _groq_client is not None:
        return _groq_client
    api_key = os.environ.get("GROQ_API_KEY", "")
    if not api_key:
        return None
    try:
        from groq import Groq
        _groq_client = Groq(api_key=api_key)
        return _groq_client
    except Exception:
        return None


# ── Groq-powered Analysis ───────────────────────────────────────────────────────

_GROQ_PROMPT = """\
You are a smart complaint management assistant for a college hostel/campus.
Analyze the complaint below and respond with ONLY valid JSON — no explanation, no markdown.

Complaint Title: {title}
Complaint Description: {description}

Rules:
- category must be exactly one of: Electrical, Plumbing, Wi-Fi/Internet, Furniture, Cleaning, Other
- A squeaking or creaking bed is Furniture, not Plumbing.
- priority must be exactly one of: Routine, Needs Attention, Urgent
 (Urgent = immediate safety risk or essential service outage; Needs Attention = repair
  or disruption that should be fixed soon; Routine = minor cosmetic issue or suggestion)

Respond with this exact JSON format:
{{"category": "...", "priority": "...", "reason": "one short sentence"}}
"""

def _analyze_with_groq(title: str, description: str) -> dict | None:
    """
    Call Groq LLaMA-3 to classify the complaint.
    Returns dict with category/priority/reason, or None on any failure.
    """
    client = _get_groq_client()
    if client is None:
        return None

    try:
        import json
        response = client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[
                {
                    "role": "user",
                    "content": _GROQ_PROMPT.format(title=title, description=description),
                }
            ],
            temperature=0.1,     # low temp = deterministic, consistent output
            max_tokens=120,
        )
        raw = response.choices[0].message.content.strip()
        result = json.loads(raw)

        # Validate — never trust LLM output blindly
        if result.get("category") not in VALID_CATEGORIES:
            result["category"] = "Other"
        if result.get("priority") not in VALID_PRIORITIES:
            result["priority"] = "Needs Attention"

        return result

    except Exception:
        return None   # fall back to local model silently


# ── Local ML Fallback ───────────────────────────────────────────────────────────

def predict_priority(text: str) -> str:
    """Check complaint text for keywords from highest to lowest priority."""
    text_lower = text.lower()
    for priority in ["Urgent", "Needs Attention", "Routine"]:
        for keyword in PRIORITY_RULES[priority]:
            if keyword in text_lower:
                return priority
    return "Needs Attention"


def predict_category(text: str) -> str:
    """Use the trained ML model to predict category."""
    X = vectorizer.transform([text])
    return classifier.predict(X)[0]


# ── Public API ──────────────────────────────────────────────────────────────────

def analyze_complaint(title: str, description: str) -> dict:
    """
    Main function called when a student raises a complaint.

    1. Tries Groq LLaMA-3 first (fast, smart, explains reasoning).
    2. Falls back to local TF-IDF + keyword model if Groq is unavailable.

    Returns: {"category": ..., "priority": ..., "reason": ...}
    """
    combined_text = f"{title} {description}"

    # Try Groq first
    groq_result = _analyze_with_groq(title, description)
    if groq_result:
        groq_result.setdefault("reason", "")
        return groq_result

    # Fallback to local ML
    return {
        "category": predict_category(combined_text),
        "priority": predict_priority(combined_text),
        "reason":   "",
    }


def find_duplicates(new_text: str, existing_texts: list, threshold: float = 0.60) -> list:
    """
    Check if the new complaint is similar to any existing complaint.

    HOW IT WORKS:
    - Reuse the already-trained TF-IDF vectorizer (no re-fitting on every call)
    - Calculate cosine similarity between new complaint and each existing one
    - If similarity > threshold (60%), it's a possible duplicate

    Returns a list of (index, similarity_score) for similar complaints.
    """
    if not existing_texts:
        return []

    # Reuse the trained vectorizer — transform only, no fit, no extra object
    old_vectors = vectorizer.transform(existing_texts)
    new_vector  = vectorizer.transform([new_text])

    similarities = cosine_similarity(new_vector, old_vectors).flatten()

    duplicates = []
    for idx, score in enumerate(similarities):
        if score >= threshold:
            duplicates.append({"index": int(idx), "similarity": round(float(score), 2)})

    return sorted(duplicates, key=lambda x: x["similarity"], reverse=True)
