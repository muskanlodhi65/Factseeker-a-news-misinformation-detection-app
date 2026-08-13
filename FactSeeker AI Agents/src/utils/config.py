import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    # API Keys (All FREE!)
    HUGGINGFACE_TOKEN = os.getenv("HUGGINGFACE_TOKEN")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")  # For LLM claim verification
    NEWS_API_KEY = os.getenv("NEWS_API_KEY")
    REDDIT_CLIENT_ID = os.getenv("REDDIT_CLIENT_ID")
    REDDIT_CLIENT_SECRET = os.getenv("REDDIT_CLIENT_SECRET")
    TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")  # For Google Fact Check Tools API

    # Database
    MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
    DB_NAME = os.getenv("DB_NAME", "factseeker_db")

    # Models (Free!)
    EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
    HUGGINGFACE_MODEL = os.getenv("HUGGINGFACE_MODEL", "google/flan-t5-large")
    DETECTOR_MODEL = os.getenv("DETECTOR_MODEL", "Elron/bert-base-uncased-fake-news-detector")
    LOCAL_DETECTOR_MODEL = os.getenv("LOCAL_DETECTOR_MODEL", "mrm8488/bert-tiny-finetuned-fake-news-detection")

    @staticmethod
    def validate_keys():
        """Check for missing critical keys."""
        missing = []
        if not Config.GEMINI_API_KEY or "your_" in (Config.GEMINI_API_KEY or ""):
            missing.append("GEMINI_API_KEY (Get free at https://aistudio.google.com/app/apikey - 1500 req/day free)")
        if missing:
            print(f"[WARNING] Missing API Keys: {', '.join(missing)}")
            print("   The verifier will use rule-based fallback mode without these keys.")

# Auto-validate on import
Config.validate_keys()
