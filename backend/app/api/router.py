from fastapi import APIRouter
from app.api.endpoints import logs, metrics, analyze, comparator, auth, ws, settings, proxy

api_router = APIRouter()

@api_router.get("/health")
async def health_check():
    return {"status": "ok", "service": "LLM Monitoring Platform"}

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(ws.router, prefix="/ws", tags=["WebSockets"])
api_router.include_router(settings.router, prefix="/settings", tags=["Settings"])

api_router.include_router(proxy.router, prefix="/proxy", tags=["Proxy Pass-Through"])
api_router.include_router(logs.router, prefix="/log", tags=["Logging"])
api_router.include_router(metrics.router, prefix="/metrics", tags=["Metrics"])
api_router.include_router(analyze.router, prefix="/analyze", tags=["AI Analysis"])
api_router.include_router(comparator.router, prefix="/compare-models", tags=["Comparator"])
