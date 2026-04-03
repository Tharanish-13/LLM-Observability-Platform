import asyncio
from openai import AsyncOpenAI
from app.core.config import settings

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY) if settings.OPENAI_API_KEY else None

async def _fetch_model_response(model: str, prompt: str):
    if not client:
        return {"model": model, "response": "API Key missing", "latency": 0}
    
    import time
    start = time.time()
    try:
        completion = await client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}]
        )
        latency = int((time.time() - start) * 1000)
        return {"model": model, "response": completion.choices[0].message.content, "latency": latency}
    except Exception as e:
        return {"model": model, "response": str(e), "latency": 0}
        
async def compare_models(prompt: str, models: list[str]) -> list[dict]:
    # Parallel execution
    tasks = [_fetch_model_response(m, prompt) for m in models]
    results = await asyncio.gather(*tasks)
    return results
