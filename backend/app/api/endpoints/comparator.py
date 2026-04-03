from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from app.services.comparator import compare_models

router = APIRouter()

class CompareRequest(BaseModel):
    prompt: str
    models: List[str] = ["gpt-3.5-turbo", "gpt-4o-mini"]

@router.post("/")
async def compare(req: CompareRequest):
    return await compare_models(req.prompt, req.models)
