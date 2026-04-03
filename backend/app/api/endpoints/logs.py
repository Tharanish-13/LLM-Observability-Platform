from fastapi import APIRouter, HTTPException
from app.models.logs import LLMRequest, LLMResponse, LoggedRequest, LoggedResponse
from app.services.logger import process_and_log_request, process_and_log_response

router = APIRouter()

@router.post("/request", response_model=LoggedRequest)
async def log_request(request: LLMRequest):
    try:
        logged_req = await process_and_log_request(request)
        return logged_req
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/response", response_model=LoggedResponse)
async def log_response(response: LLMResponse):
    try:
        logged_res = await process_and_log_response(response)
        return logged_res
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history")
async def get_log_history(limit: int = 50):
    from app.core.database import db_manager
    from datetime import datetime
    if db_manager.db is None: return []
    try:
        logs = await db_manager.db["request_logs"].find().sort("timestamp", -1).limit(limit).to_list(length=limit)
        history = []
        for log in logs:
            req_id = log.get("request_id")
            resp = await db_manager.db["response_logs"].find_one({"request_id": req_id})
            
            history.append({
                "id": req_id,
                "time": log.get("timestamp").strftime("%I:%M %p") if isinstance(log.get("timestamp"), datetime) else str(log.get("timestamp")),
                "prompt": log.get("prompt"),
                "model": log.get("metadata", {}).get("model_version", "unknown"),
                "status": "flagged" if log.get("injection_flag") else "safe",
                "tokens": resp.get("tokens_used", 0) if resp else 0
            })
        return history
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
