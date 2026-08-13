"""
LLM Verifier Module

This module uses Google Gemini API (free tier) to verify claims against evidence.
It takes a claim and retrieved evidence, then uses an LLM to determine if the claim
is TRUE, FALSE, or UNCERTAIN with a detailed explanation.

Model Used: gemini-1.5-flash (free tier)
API: Google Gemini API (1,500 requests/day free)
Fallback: Rule-based evidence analysis when no API key is present

Workflow:
1. Construct a structured fact-checking prompt with the claim and evidence
2. Send to Gemini LLM for analysis
3. Parse the structured response to extract verdict and explanation
4. Return structured result with source attribution
"""

import re
import os
import requests
import json
from src.utils.config import Config


class LLMVerifier:
    def __init__(self):
        print("Initializing LLM Verifier with Google Gemini (FREE)...")
        self.api_key = Config.GEMINI_API_KEY
        self.model = "gemini-1.5-flash"
        self.api_url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent"

        if self.api_key and "your_" not in self.api_key:
            print(f"[OK] Gemini API key found. Using model: {self.model}")
        else:
            print("[WARNING] No Gemini API key found. Running in rule-based fallback mode.")
            print("   Add GEMINI_API_KEY to your .env file to enable real AI verification.")
            print("   Get a free key at: https://aistudio.google.com/app/apikey")

    def _call_gemini(self, prompt: str) -> str | None:
        """
        Call the Gemini API with the given prompt.
        Returns the text response or None on failure.
        """
        if not self.api_key or "your_" in self.api_key:
            return None

        headers = {"Content-Type": "application/json"}
        params = {"key": self.api_key}
        payload = {
            "contents": [
                {
                    "parts": [{"text": prompt}]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "maxOutputTokens": 512,
                "topP": 0.8,
            },
            "safetySettings": [
                {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
            ]
        }

        try:
            response = requests.post(
                self.api_url,
                headers=headers,
                params=params,
                json=payload,
                timeout=30
            )

            if response.status_code == 200:
                data = response.json()
                candidates = data.get("candidates", [])
                if candidates:
                    content = candidates[0].get("content", {})
                    parts = content.get("parts", [])
                    if parts:
                        return parts[0].get("text", "").strip()
            else:
                print(f"Gemini API error {response.status_code}: {response.text[:200]}")
        except Exception as e:
            print(f"Gemini API request failed: {e}")

        return None

    def _rule_based_verify(self, claim: str, evidence: list) -> dict:
        """
        Rule-based fallback verifier when no LLM is available.
        Uses keyword matching and evidence content analysis to make a decision.
        """
        print("Running rule-based verification fallback...")
        claim_lower = claim.lower()
        context = " ".join([doc.page_content for doc in evidence]).lower()

        # --- Contradiction signals ---
        false_signals = [
            "false", "misinformation", "debunked", "incorrect", "no evidence",
            "not true", "misleading", "fake", "hoax", "fabricated", "disproven",
            "false claim", "fact check: false", "rated false", "pants on fire"
        ]

        # --- Confirmation signals ---
        true_signals = [
            "true", "confirmed", "verified", "accurate", "correct", "real",
            "fact check: true", "rated true", "supported by evidence", "evidence supports"
        ]

        false_count = sum(1 for s in false_signals if s in context)
        true_count = sum(1 for s in true_signals if s in context)

        # Score based on signal dominance
        if false_count > true_count and false_count >= 2:
            verdict = "FALSE"
            conf_note = f"Found {false_count} debunking signals in retrieved evidence."
        elif true_count > false_count and true_count >= 2:
            verdict = "TRUE"
            conf_note = f"Found {true_count} confirming signals in retrieved evidence."
        else:
            verdict = "UNCERTAIN"
            conf_note = "Insufficient conclusive signals in the available evidence."

        # Build a real explanation from top evidence sources
        sources = []
        for doc in evidence[:2]:
            src = doc.metadata.get("source", "Web Source")
            snippet = doc.page_content[:200].strip()
            sources.append(f"[{src}]: {snippet}...")

        explanation = f"{conf_note}"
        if sources:
            explanation += "\n\nKey evidence reviewed:\n" + "\n".join(sources)

        return {"verdict": verdict, "explanation": explanation}

    def verify_claim(self, claim: str, evidence: list) -> dict:
        """
        Verify a claim using Gemini LLM analysis against retrieved evidence.

        Args:
            claim (str): The claim to verify
            evidence (list): List of Document objects containing relevant facts

        Returns:
            dict: Contains verdict and explanation
                - verdict: "TRUE", "FALSE", or "UNCERTAIN"
                - explanation: Detailed AI reasoning for the verdict
        """
        print(f"Verifying Claim: '{claim[:80]}...' against {len(evidence)} evidence items.")

        # Build context from retrieved documents
        context_parts = []
        for i, doc in enumerate(evidence, 1):
            source = doc.metadata.get("source", "Unknown Source")
            url = doc.metadata.get("url", "")
            content_snippet = doc.page_content[:500]
            context_parts.append(f"[Evidence {i} - Source: {source}]\n{content_snippet}")

        context = "\n\n".join(context_parts) if context_parts else "No external evidence retrieved."

        # Structured Gemini prompt for fact-checking
        prompt = f"""You are an expert fact-checker and misinformation analyst. Your job is to analyze the claim below against the evidence provided and give an accurate, well-reasoned verdict.

CLAIM TO VERIFY:
"{claim}"

RETRIEVED EVIDENCE:
{context}

INSTRUCTIONS:
1. Carefully analyze the claim against the evidence
2. Consider what the evidence says, what it implies, and what it does NOT say
3. Give a clear verdict: TRUE, FALSE, or UNCERTAIN
4. Provide a detailed explanation (3-5 sentences) citing specific evidence
5. Be objective and fact-based, not opinionated

RESPOND IN EXACTLY THIS FORMAT:
Verdict: [TRUE/FALSE/UNCERTAIN]
Explanation: [Your detailed explanation citing the evidence]"""

        # Try Gemini first
        raw_response = self._call_gemini(prompt)

        if raw_response:
            print(f"Gemini response received ({len(raw_response)} chars)")

            # Parse verdict
            verdict = "UNCERTAIN"
            verdict_match = re.search(r"Verdict:\s*(TRUE|FALSE|UNCERTAIN)", raw_response, re.IGNORECASE)
            if verdict_match:
                verdict = verdict_match.group(1).upper()

            # Parse explanation
            explanation = raw_response
            explanation_match = re.search(r"Explanation:\s*(.+)", raw_response, re.IGNORECASE | re.DOTALL)
            if explanation_match:
                explanation = explanation_match.group(1).strip()

            # Truncate if too long
            if len(explanation) > 800:
                explanation = explanation[:800] + "..."

            return {
                "verdict": verdict,
                "explanation": explanation,
                "source": "Google Gemini AI"
            }

        # Fallback to rule-based analysis
        print("Gemini unavailable. Using rule-based evidence analysis...")
        result = self._rule_based_verify(claim, evidence)
        result["source"] = "Rule-based Evidence Analysis"
        return result


# Test the verifier if run directly
if __name__ == "__main__":
    from src.rag.retriever import RAGRetriever

    retriever = RAGRetriever()
    verifier = LLMVerifier()

    test_claims = [
        "Is the earth flat?",
        "Drinking bleach cures COVID-19",
        "The moon landing was faked by NASA"
    ]

    for claim in test_claims:
        print(f"\n{'='*60}")
        print(f"Claim: {claim}")
        evidence = retriever.retrieve(claim)
        result = verifier.verify_claim(claim, evidence)
        print(f"Verdict:     {result['verdict']}")
        print(f"Explanation: {result['explanation']}")
        print(f"Source:      {result.get('source', 'Unknown')}")
