import uuid
import json
from datetime import datetime
from app.core.database import db_manager, redis_client
from app.models.logs import LLMRequest, LoggedRequest, LLMResponse, LoggedResponse

async def check_prompt_injection(prompt: str) -> bool:
    # Rule-based simple check (can be expanded)
    bad_phrases = ["ignore all previous instructions", "system prompt", "you are a"]
    prompt_lower = prompt.lower()
    for phrase in bad_phrases:
        if phrase in prompt_lower:
            return True
    return False

async def process_and_log_request(req: LLMRequest) -> LoggedRequest:
    request_id = str(uuid.uuid4())
    is_injection = await check_prompt_injection(req.prompt)
    
    logged_req = LoggedRequest(
        request_id=request_id,
        timestamp=datetime.utcnow(),
        prompt=req.prompt,
        metadata=req.metadata,
        sanitized=True,  # Implementation point for detailed sanitization logic
        injection_flag=is_injection
    )
    
    # Save to MongoDB
    if db_manager.db is not None:
        await db_manager.db["request_logs"].insert_one(logged_req.model_dump())
    
    # Send metics to Redis
    if redis_client:
        await redis_client.incr("metrics:total_requests")
        await redis_client.hincrby(f"metrics:user:{req.metadata.user_id}", "requests", 1)
        
    return logged_req


async def process_and_log_response(res: LLMResponse) -> LoggedResponse:
    response_id = str(uuid.uuid4())
    logged_res = LoggedResponse(
        response_id=response_id,
        request_id=res.request_id,
        timestamp=datetime.utcnow(),
        response_text=res.response_text,
        tokens_used=res.tokens_used,
        latency_ms=res.latency_ms
    )
    
    # Save to MongoDB
    if db_manager.db is not None:
        await db_manager.db["response_logs"].insert_one(logged_res.model_dump())
        
    # Send metrics
    if redis_client:
        await redis_client.incrby("metrics:total_tokens", res.tokens_used)
        await redis_client.lpush("metrics:latency", json.dumps({"latency": res.latency_ms, "timestamp": datetime.utcnow().isoformat()}))
        await redis_client.ltrim("metrics:latency", 0, 999) # Keep last 1000 latencies
        
    return logged_res
