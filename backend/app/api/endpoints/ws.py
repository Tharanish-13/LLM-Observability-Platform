import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.core.database import redis_client

router = APIRouter()

@router.websocket("/live-traffic")
async def websocket_live_traffic(websocket: WebSocket):
    await websocket.accept()
    if not redis_client:
        await websocket.send_json({"error": "Redis not connected"})
        await websocket.close()
        return

    try:
        while True:
            try:
                total_requests = await redis_client.get("metrics:total_requests") or "0"
                total_tokens = await redis_client.get("metrics:total_tokens") or "0"
                
                latencies_raw = await redis_client.lrange("metrics:latency", 0, 0)
                try:
                    latest_latency = int(json.loads(latencies_raw[0])["latency"]) if latencies_raw else 0
                except (json.JSONDecodeError, KeyError, TypeError, ValueError):
                    latest_latency = 0
                
                payload = {
                    "total_requests": int(total_requests),
                    "total_tokens": int(total_tokens),
                    "latest_latency_ms": latest_latency,
                }
                await websocket.send_json(payload)
            except Exception as loop_e:
                # If redis fails temporarily, don't crash the socket completely, just send zeroes
                await websocket.send_json({"total_requests": 0, "total_tokens": 0, "latest_latency_ms": 0})
                
            await asyncio.sleep(1) # Emit every second
    except WebSocketDisconnect:
        print("WebSocket client disconnected")
    except Exception as e:
        print(f"WebSocket Error: {e}")
