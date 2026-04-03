from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime

class RequestMetadata(BaseModel):
    user_id: str
    session_id: str
    model_version: str
    tags: Optional[List[str]] = []

class LLMRequest(BaseModel):
    prompt: str
    metadata: RequestMetadata
    parameters: Optional[Dict[str, Any]] = None

class LLMResponse(BaseModel):
    request_id: str
    response_text: str
    tokens_used: int
    latency_ms: int
    confidence_score: Optional[float] = None
    toxicity_score: Optional[float] = None
    hallucination_flag: Optional[bool] = False

class LoggedRequest(BaseModel):
    request_id: str
    timestamp: datetime
    prompt: str
    metadata: RequestMetadata
    sanitized: bool
    injection_flag: bool

class LoggedResponse(BaseModel):
    response_id: str
    request_id: str
    timestamp: datetime
    response_text: str
    tokens_used: int
    latency_ms: int
