from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from model import get_similarity

app = FastAPI(title="Text Similarity API")

# Allow React frontend to talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextInput(BaseModel):
    text1: str
    text2: str

@app.get("/")
def root():
    return {"message": "Text Similarity API is running!"}

@app.post("/similarity")
def similarity(data: TextInput):
    score = get_similarity(data.text1, data.text2)
    return {
        "text1": data.text1,
        "text2": data.text2,
        "similarity_score": score,
        "interpretation": interpret(score)
    }

def interpret(score: float) -> str:
    if score >= 0.85:
        return "Very High Similarity"
    elif score >= 0.65:
        return "High Similarity"
    elif score >= 0.40:
        return "Moderate Similarity"
    else:
        return "Low Similarity"