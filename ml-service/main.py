from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import List
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

app = FastAPI(title="StudentFund ML Service", version="1.0.0")

class Project(BaseModel):
    id: str
    title: str
    description: str = ""
    category: str = ""

class RecommendRequest(BaseModel):
    interests: List[str] = []
    projects: List[Project] = []

class RiskRequest(BaseModel):
    title: str
    description: str
    funding_goal: float = Field(gt=0)
    category: str = ""

@app.get("/health")
def health():
    return {"ok": True, "service": "ml-service"}

@app.post("/recommend")
def recommend(payload: RecommendRequest):
    if not payload.projects:
        return {"recommendations": []}
    project_texts = [f"{p.title} {p.category} {p.description}" for p in payload.projects]
    user_text = " ".join(payload.interests).strip()
    if not user_text:
        return {"recommendations": [{"id": p.id, "score": 0.0} for p in payload.projects[:6]]}
    vectorizer = TfidfVectorizer(stop_words="english")
    matrix = vectorizer.fit_transform([user_text] + project_texts)
    scores = cosine_similarity(matrix[0:1], matrix[1:]).flatten()
    ranked = sorted(zip(payload.projects, scores), key=lambda x: float(x[1]), reverse=True)
    return {"recommendations": [{"id": p.id, "score": round(float(score), 4)} for p, score in ranked[:10]]}

@app.post("/risk")
def risk(payload: RiskRequest):
    reasons = []
    score = 5
    text = payload.description.strip()
    if len(text) < 80:
        score += 25; reasons.append("Project description is very short.")
    if len(text) > 8000:
        score += 10; reasons.append("Description is unusually long.")
    if re.search(r"(guaranteed profit|send money immediately|100% return|urgent transfer)", text, re.I):
        score += 35; reasons.append("Potentially suspicious promotional wording detected.")
    if not payload.title.strip() or not payload.category.strip():
        score += 20; reasons.append("Missing title or category.")
    if payload.funding_goal > 1000000:
        score += 15; reasons.append("Funding goal is unusually high and may need manual review.")
    score = min(score, 100)
    level = "Low Risk" if score < 30 else "Medium Risk" if score < 65 else "High Risk"
    return {"riskScore": score, "riskLevel": level, "reasons": reasons or ["No basic risk indicators detected."], "modelVersion": "rule-assisted-baseline-1.0"}

@app.post("/analytics/summary")
def analytics_summary(payload: dict):
    contributions = payload.get("contributions", [])
    amounts = [float(x.get("amount", 0)) for x in contributions if x.get("status", "successful") == "successful"]
    return {"total_contributions": len(amounts), "total_raised": sum(amounts), "average_contribution": sum(amounts)/len(amounts) if amounts else 0}
