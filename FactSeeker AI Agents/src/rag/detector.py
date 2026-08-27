"""
Misinformation Detector Module

This module contains the logic for detecting potential misinformation in text content.
It has been upgraded to a hybrid transformer-based NLP classification model:
1. Primary: HuggingFace Inference API with "Elron/bert-base-uncased-fake-news-detector" (Binary classifier)
2. Secondary Fallback: Local HuggingFace Transformers pipeline using "mrm8488/bert-tiny-finetuned-fake-news-detection" (~17MB model)
3. Tertiary Fallback: Enhanced heuristic-based scoring safety net

Detection Strategy:
1. Feed stripped input to the active pipeline
2. Map binary labels: LABEL_0 corresponds to FAKE (Misinformation), LABEL_1 corresponds to REAL
3. If probability/confidence score for FAKE is > 0.7, flag the content for verification
"""

import os
import random
from huggingface_hub import InferenceClient
from src.utils.config import Config

class MisinformationDetector:
    def __init__(self):
        print("Initializing Upgraded Misinformation Detector...")
        self.client = None
        self.local_pipeline = None
        self.model = Config.DETECTOR_MODEL
        self.local_model = Config.LOCAL_DETECTOR_MODEL
        
        # 1. Attempt Hugging Face Inference API client initialization
        if Config.HUGGINGFACE_TOKEN and "your_" not in Config.HUGGINGFACE_TOKEN:
            try:
                self.client = InferenceClient(token=Config.HUGGINGFACE_TOKEN)
                print(f"Connected to HuggingFace Inference API for Detection using {self.model}")
            except Exception as e:
                print(f"HuggingFace Inference API client connection failed: {e}")
        else:
            print("No HuggingFace token found or token is invalid. Skipping HF Inference client.")

        # 2. Pre-verify local fallback capability
        try:
            import transformers  # type: ignore
            print("Transformers library is available for local fallback.")
        except ImportError:
            print("Warning: transformers library not found.")
            
    def _init_local_pipeline(self):
        """Lazy load local pipeline to speed up initial startup if not needed."""
        if self.local_pipeline is not None:
            return
        
        try:
            from transformers import pipeline  # type: ignore
            print(f"Loading local fallback model '{self.local_model}' (~17MB)...")
            # Using text-classification pipeline
            self.local_pipeline = pipeline("text-classification", model=self.local_model)
            print("Local fallback pipeline loaded successfully.")
        except Exception as e:
            print(f"Failed to load local fallback pipeline: {e}")
            self.local_pipeline = False  # Mark as failed to avoid retrying

    def detect(self, text: str, image_embedding=None):
        """
        Classify content as potential misinformation or likely true.
        
        Args:
            text (str): The content to analyze
            image_embedding (optional): Vector embedding of associated image
            
        Returns:
            dict: Contains label, confidence score, and flagged status
                - label: "Potential Misinformation" or "Likely True"
                - confidence: float between 0 and 1
                - flagged: boolean indicating if content should be verified
                - method: string indicating which method was used
        """
        text_stripped = text.strip()
        if not text_stripped:
            return {
                "label": "Likely True",
                "confidence": 0.0,
                "flagged": False,
                "method": "empty_input"
            }
            
        print(f"Scanning Content: '{text_stripped[:60]}...'")
        
        # Try HF Inference API first
        if self.client:
            try:
                print(f"Running Remote Classification via HF API (model: {self.model})...")
                # Inference API classification
                response = self.client.text_classification(text_stripped, model=self.model)
                if response:
                    # Elron/bert-base-uncased-fake-news-detector: LABEL_0 is FAKE, LABEL_1 is REAL
                    label_scores = {item['label']: item['score'] for item in response}
                    fake_score = label_scores.get('LABEL_0', 0.0)
                    real_score = label_scores.get('LABEL_1', 0.0)
                    
                    # Double-check literal label overrides if model outputs FAKE/REAL directly
                    for label, score in label_scores.items():
                        if "FAKE" in label.upper() or "MISINFO" in label.upper():
                            fake_score = score
                        elif "REAL" in label.upper() or "TRUE" in label.upper():
                            real_score = score
                            
                    score = fake_score
                    flagged = score > 0.7
                    label = "Potential Misinformation" if flagged else "Likely True"
                    
                    return {
                        "label": label,
                        "confidence": float(score),
                        "flagged": flagged,
                        "method": "hf_inference_api"
                    }
            except Exception as e:
                print(f"HF Inference API classification failed: {e}. Falling back to local pipeline...")

        # Try Local pipeline fallback
        self._init_local_pipeline()
        if self.local_pipeline:
            try:
                print(f"Running Local Classification (model: {self.local_model})...")
                result = self.local_pipeline(text_stripped)[0]
                # mrm8488/bert-tiny-finetuned-fake-news-detection: LABEL_0 = FAKE, LABEL_1 = REAL
                label_name = result['label']
                conf = result['score']

                if label_name == 'LABEL_0' or "FAKE" in label_name.upper():
                    bert_fake_score = conf
                else:
                    bert_fake_score = 1.0 - conf

                # Compute heuristic score to supplement the small BERT model,
                # which often under-scores obvious conspiracy/health misinformation.
                suspicious_keywords = ["fake", "scam", "conspiracy", "secret", "staged", "hoax", "shocking"]
                health_claims      = ["cure", "cures", "treatment", "heal", "remedy", "prevent", "miracle"]
                extreme_claims     = ["all diseases", "100%", "guaranteed", "never fails", "absolutely"]
                text_lower = text_stripped.lower()
                heuristic_score = 0.1
                heuristic_score += min(0.20 * sum(1 for k in suspicious_keywords if k in text_lower), 0.50)
                heuristic_score += min(0.20 * sum(1 for h in health_claims      if h in text_lower), 0.40)
                heuristic_score += min(0.20 * sum(1 for e in extreme_claims     if e in text_lower), 0.35)
                if "!!!" in text_lower or "???" in text_lower:
                    heuristic_score += 0.10
                heuristic_score = min(heuristic_score, 0.95)

                # Blend: BERT carries 60%, heuristics 40%
                score = 0.60 * bert_fake_score + 0.40 * heuristic_score
                flagged = score > 0.62
                label = "Potential Misinformation" if flagged else "Likely True"
                print(f"  BERT fake_score={bert_fake_score:.2f}, heuristic={heuristic_score:.2f}, blended={score:.2f}, flagged={flagged}")

                return {
                    "label": label,
                    "confidence": float(score),
                    "flagged": flagged,
                    "method": "local_transformers+heuristics"
                }
            except Exception as e:
                print(f"Local classification pipeline execution failed: {e}. Falling back to heuristics...")

        # Enhanced Heuristic fallback (No model, no API available)
        print("Using Enhanced Heuristic Classifier (Safety Net)...")
        
        suspicious_keywords = ["fake", "scam", "conspiracy", "secret", "staged", "unbelievable", "shocking"]
        health_claims = ["cure", "cures", "treatment", "heal", "remedy", "prevent", "prevents", "miracle"]
        extreme_claims = ["all diseases", "all illness", "100%", "guaranteed", "never", "always", "absolutely"]
        
        text_lower = text_stripped.lower()
        score = 0.1
        
        # Count individual suspicious keyword matches for fine-grained detection
        suspicious_matches = sum(1 for k in suspicious_keywords if k in text_lower)
        health_matches = sum(1 for h in health_claims if h in text_lower)
        extreme_matches = sum(1 for e in extreme_claims if e in text_lower)
        
        matches = suspicious_matches + health_matches + extreme_matches
        
        if suspicious_matches > 0:
            score += min(0.25 * suspicious_matches, 0.5)
        if health_matches > 0:
            score += min(0.25 * health_matches, 0.4)
        if extreme_matches > 0:
            score += min(0.2 * extreme_matches, 0.3)
            
        if "!!!" in text_lower or "???" in text_lower:
            score += 0.1
            matches += 1
            
        score = min(score, 0.95)
        flagged = score > 0.65 or matches >= 2
        
        if flagged:
            score = max(score, 0.75)
        else:
            # Deterministic length-based micro-fluctuation added to existing score
            score = min(score + (len(text_stripped) % 10) / 100.0, 0.64)
            
        label = "Potential Misinformation" if flagged else "Likely True"
        
        return {
            "label": label,
            "confidence": round(score, 2),
            "flagged": flagged,
            "method": "enhanced_heuristics"
        }

# Test the detector if run directly
if __name__ == "__main__":
    detector = MisinformationDetector()
    
    print("\n--- Test Claims ---")
    test_cases = [
        "Secret government conspiracy staged a fake moon landing to hide aliens!",
        "The World Health Organization confirmed that vaccines undergo strict safety testing before approval.",
        "Breaking: Miracle cure clears all cancer 100% guaranteed in just three hours!",
        "The weather forecast indicates mild rain in Paris this evening."
    ]
    
    for case in test_cases:
        result = detector.detect(case)
        print(f"\nInput: \"{case}\"")
        print(f"Result: {result['label']} (Confidence: {result['confidence']:.2f}, Flagged: {result['flagged']}, Method: {result['method']})")

