from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.analyzer import analyze_response_quality, heal_prompt

router = APIRouter()

class AnalyzeRequest(BaseModel):
    prompt: str
    response: str

class HealRequest(BaseModel):
    prompt: str
    feedback: str = ""

@router.post("/evaluate")
async def evaluate_response(req: AnalyzeRequest):
    return await analyze_response_quality(req.prompt, req.response)

@router.post("/heal")
async def optimize_prompt(req: HealRequest):
    return await heal_prompt(req.prompt, req.feedback)
