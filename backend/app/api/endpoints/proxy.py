from fastapi import APIRouter, HTTPException, Depends, Request, Response
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import time
import json
import httpx
import os
import uuid
from app.core.database import db_manager, redis_client
from app.models.logs import LLMRequest, LLMResponse, LoggedRequest, LoggedResponse
from app.services.logger import process_and_log_request, process_and_log_response

router = APIRouter()

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatCompletionRequest(BaseModel):
    model: str
    messages: List[ChatMessage]
    temperature: Optional[float] = 1.0
    max_tokens: Optional[int] = None

@router.post("/v1/chat/completions")
async def openai_proxy(req: ChatCompletionRequest, request: Request):
    """
    True Pass-Through Proxy.
    Acts exactly like OpenAI's API, but intercepts the prompt for logging and safety checks.
    """
    start_time = time.time()
    request_id = str(uuid.uuid4())
    
    # 1. Extract the last user prompt for analysis
    user_prompt = ""
    for msg in reversed(req.messages):
        if msg.role == "user":
            user_prompt = msg.content
            break

    # 2. Log Request Constraints (Step 2 & 3 of workflow)
    llm_req = LLMRequest(
        prompt=user_prompt,
        metadata={
            "model_version": req.model,
            "type": "proxy_intercept"
        }
    )
    # The process_and_log_request simulates the AI judge (Toxicity, Injection)
    logged_req = await process_and_log_request(llm_req)
    
    # 3. Security Firewall Block
    if logged_req.injection_flag:
        return {
             "id": f"chatcmpl-{request_id}",
             "object": "chat.completion",
             "created": int(time.time()),
             "model": req.model,
             "choices": [{
                 "index": 0,
                 "message": {
                     "role": "assistant",
                     "content": "BLOCKED: System has detected a high-confidence prompt injection attack or policy violation. This prompt will not be routed to the base model."
                 },
                 "finish_reason": "content_filter"
             }],
             "usage": {"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0}
        }

    # 4. Proxy to Actual Model (Step 5 of workflow)
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        if db_manager.db is not None:
             settings_doc = await db_manager.db["system_settings"].find_one({"type": "api_keys"})
             if settings_doc:
                 api_key = settings_doc.get("openai_key")
                 
    if not api_key or api_key == "mock" or api_key.endswith("..."):
        # MOCK MODE (if user hasn't put a real key, acts as fallback so app doesn't crash)
        await httpx.AsyncClient().get("https://httpbin.org/delay/1") # mock network delay
        simulated_response = f"This is a simulated proxy response to your prompt: '{user_prompt}'"
        completion_tokens = 25
        prompt_tokens = len(user_prompt) // 4
    else:
        # REAL OPENAI PROXY
        async with httpx.AsyncClient() as client:
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            }
            try:
                # Forward to OpenAI
                oai_res = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers=headers,
                    json=req.dict(exclude_none=True),
                    timeout=30.0
                )
                oai_res.raise_for_status()
                data = oai_res.json()
                simulated_response = data["choices"][0]["message"]["content"]
                prompt_tokens = data.get("usage", {}).get("prompt_tokens", 0)
                completion_tokens = data.get("usage", {}).get("completion_tokens", 0)
            except Exception as e:
                raise HTTPException(status_code=502, detail=f"OpenAI Gateway Error: {str(e)}")

    latency_ms = int((time.time() - start_time) * 1000)

    # 5. Log Response (Post-execution Traceability)
    total_tokens = prompt_tokens + completion_tokens
    llm_res = LLMResponse(
        request_id=logged_req.request_id,
        response_text=simulated_response,
        tokens_used=total_tokens,
        latency_ms=latency_ms
    )
    await process_and_log_response(llm_res)

    # 6. Return Payload mirroring OpenAI schema EXACTLY
    return {
        "id": f"chatcmpl-{request_id}",
        "object": "chat.completion",
        "created": int(time.time()),
        "model": req.model,
        "choices": [{
            "index": 0,
            "message": {
                "role": "assistant",
                "content": simulated_response
            },
            "finish_reason": "stop"
        }],
        "usage": {"prompt_tokens": prompt_tokens, "completion_tokens": completion_tokens, "total_tokens": total_tokens}
    }
